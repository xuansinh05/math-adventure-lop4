import { Hono } from 'hono';
import { z } from 'zod';
import { QuestionResponseSchema } from '../../content/schema';
import type { FinishAttemptResponse, SubmitAnswerResponse } from '../../shared/api';
import { newBadges } from '../../shared/rules/badges';
import { applyRun, emptyProgress, isNewRecord, stageStatus } from '../../shared/rules/progress';
import { accuracyPercent, isPassed, passThreshold, starsFor, totalXp } from '../../shared/rules/scoring';
import { fail, parseBody, requireStudent, type AppContext, type AppEnv } from '../context';

const SubmitSchema = z.object({ questionId: z.string().min(1).max(40), response: QuestionResponseSchema });
const AttemptIdSchema = z.uuid();
const MAX_STAGE = 11;

async function loadOwnAttempt(c: AppContext) {
  const id = c.req.param('id') ?? '';
  const notFound = { response: fail(c, 404, 'Không tìm thấy lượt làm bài này.', 'NOT_FOUND') };
  if (!AttemptIdSchema.safeParse(id).success) return notFound;
  const attempt = await c.get('deps').repo.getAttempt(id);
  if (!attempt || attempt.studentId !== c.get('student').id) return notFound;
  if (attempt.status !== 'in_progress') {
    return { response: fail(c, 409, 'Lượt làm bài này đã kết thúc rồi.', 'ATTEMPT_CLOSED') };
  }
  return { attempt };
}

export function createAttemptRoutes() {
  const app = new Hono<AppEnv>();
  app.use('*', requireStudent);

  app.post('/:id/answers', async (c) => {
    const body = await parseBody(c, SubmitSchema);
    if ('response' in body) return body.response;
    const loaded = await loadOwnAttempt(c);
    if ('response' in loaded) return loaded.response;
    const { attempt } = loaded;
    const { questionId, response } = body.data;
    if (!attempt.questionIds.includes(questionId)) {
      return fail(c, 400, 'Câu hỏi này không thuộc lượt làm bài của em.', 'QUESTION_NOT_IN_ATTEMPT');
    }
    const { repo, grade, now } = c.get('deps');
    const [[question], before] = await Promise.all([repo.getQuestions([questionId]), repo.listAnswers(attempt.id)]);
    if (!question) return fail(c, 404, 'Không tìm thấy câu hỏi này.', 'NOT_FOUND');
    if (before.some((a) => a.questionId === questionId)) {
      return fail(c, 409, 'Em đã nộp câu này rồi, không sửa được nữa nhé.', 'ALREADY_ANSWERED');
    }
    if (response.type !== question.type) {
      return fail(c, 400, 'Câu trả lời chưa đúng dạng của câu hỏi.', 'WRONG_RESPONSE_TYPE');
    }

    const isCorrect = grade(question, response);
    const points = isCorrect ? question.points : 0;
    const inserted = await repo.insertAnswer({
      attemptId: attempt.id,
      questionId,
      response,
      isCorrect,
      points,
      answeredAt: now(),
    });
    if (!inserted) return fail(c, 409, 'Em đã nộp câu này rồi, không sửa được nữa nhé.', 'ALREADY_ANSWERED');

    const answers = [...before.filter((a) => a.questionId !== questionId), { points }];
    const result: SubmitAnswerResponse = {
      isCorrect,
      correctAnswer: question.answer,
      explanation: question.explanation,
      pointsEarned: points,
      answeredCount: answers.length,
      totalCount: attempt.totalCount,
      score: answers.reduce((sum, a) => sum + a.points, 0),
    };
    return c.json(result);
  });

  app.post('/:id/finish', async (c) => {
    const loaded = await loadOwnAttempt(c);
    if ('response' in loaded) return loaded.response;
    const { attempt } = loaded;
    const { repo, now } = c.get('deps');
    const studentId = c.get('student').id;

    const answers = (await repo.listAnswers(attempt.id)).filter((a) => attempt.questionIds.includes(a.questionId));
    const missing = attempt.totalCount - answers.length;
    if (missing > 0) return fail(c, 409, `Em còn ${missing} câu chưa trả lời.`, 'INCOMPLETE');

    const finishedAt = now();
    const total = attempt.totalCount;
    const correct = answers.filter((a) => a.isCorrect).length;
    const score = answers.reduce((sum, a) => sum + a.points, 0);
    const stars = starsFor(correct, total);
    const passed = isPassed(correct, total);
    const durationSec = Math.max(0, Math.floor((finishedAt.getTime() - attempt.startedAt.getTime()) / 1000));

    const failedBefore = await repo.countFailedAttempts(studentId, attempt.stageId);
    const closed = await repo.finishAttempt(attempt.id, { finishedAt, correctCount: correct, score, stars, passed });
    if (!closed) return fail(c, 409, 'Lượt làm bài này đã kết thúc rồi.', 'ATTEMPT_CLOSED');

    const before = new Map((await repo.listProgress(studentId)).map((p) => [p.stageId, p]));
    const previous = before.get(attempt.stageId) ?? emptyProgress(attempt.stageId);
    const run = { score, correct, stars, timeSec: durationSec, passed };
    const updated = applyRun(previous, run);
    await repo.saveProgress(studentId, updated);
    const after = new Map(before).set(updated.stageId, updated);

    const nextId = attempt.stageId + 1;
    let unlockedStageId: number | null = null;
    if (passed && nextId <= MAX_STAGE && stageStatus(nextId, before) === 'locked') {
      unlockedStageId = nextId;
      const next = { ...(before.get(nextId) ?? emptyProgress(nextId)), unlocked: true };
      await repo.saveProgress(studentId, next, 'auto');
      after.set(nextId, next);
    }

    const earned = new Set((await repo.listBadges(studentId)).map((b) => b.badgeId));
    const badges = newBadges(
      {
        stages: [...after.values()],
        run: { stageId: attempt.stageId, correct, total, passed },
        failedBeforeOnStage: failedBefore,
      },
      earned,
    );
    if (badges.length > 0) await repo.addBadges(studentId, badges, finishedAt);

    const oldXp = totalXp([...before.values()]);
    const newXp = totalXp([...after.values()]);
    const result: FinishAttemptResponse = {
      attemptId: attempt.id,
      stageId: attempt.stageId,
      correct,
      wrong: total - correct,
      total,
      accuracy: accuracyPercent(correct, total),
      durationSec,
      score,
      xpGained: newXp - oldXp,
      totalXp: newXp,
      stars,
      passed,
      passThreshold: passThreshold(total),
      isNewRecord: isNewRecord(previous, run),
      best: { score: updated.bestScore, correct: updated.bestCorrect, stars: updated.bestStars, timeSec: updated.bestTimeSec },
      unlockedStageId,
      newBadges: badges,
    };
    return c.json(result);
  });

  return app;
}
