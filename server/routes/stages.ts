import { Hono } from 'hono';
import { z } from 'zod';
import type { StageDetailResponse, StartAttemptResponse } from '../../shared/api';
import { emptyProgress } from '../../shared/rules/progress';
import { passThreshold } from '../../shared/rules/scoring';
import { isStageId } from '../../shared/stages';
import { fail, parseBody, requireStudent, type AppContext, type AppEnv } from '../context';
import { lockedStageMessage, loadStudentProgress } from '../progress-view';
import { toAnsweredQuestion, toAttemptQuestion } from '../question-view';
import type { AttemptRecord } from '../repo/types';

const StartSchema = z.object({ restart: z.boolean().optional() }).strict();

async function resolveStage(c: AppContext) {
  const id = Number(c.req.param('id'));
  if (!isStageId(id)) return { response: fail(c, 404, 'Không tìm thấy chặng này trên bản đồ.', 'NOT_FOUND') };
  const { repo } = c.get('deps');
  const { progress, stages } = await loadStudentProgress(repo, c.get('student').id);
  const summary = stages.find((s) => s.id === id);
  if (!summary) return { response: fail(c, 404, 'Không tìm thấy chặng này trên bản đồ.', 'NOT_FOUND') };
  if (summary.status === 'locked') return { response: fail(c, 403, lockedStageMessage(id), 'STAGE_LOCKED') };
  return { id, summary, progress: progress.get(id) ?? emptyProgress(id) };
}

export async function buildAttemptPayload(c: AppContext, attempt: AttemptRecord, resumed: boolean) {
  const { repo } = c.get('deps');
  const [questions, answers] = await Promise.all([repo.getQuestions(attempt.questionIds), repo.listAnswers(attempt.id)]);
  const byId = new Map(questions.map((q) => [q.id, q]));
  const ordered = attempt.questionIds.flatMap((id) => {
    const q = byId.get(id);
    return q ? [q] : [];
  });
  const body: StartAttemptResponse = {
    attempt: {
      id: attempt.id,
      stageId: attempt.stageId,
      startedAt: attempt.startedAt.toISOString(),
      totalCount: attempt.totalCount,
      passThreshold: passThreshold(attempt.totalCount),
    },
    questions: ordered.map((q) => toAttemptQuestion(q, attempt.id)),
    answers: answers.flatMap((a) => {
      const q = byId.get(a.questionId);
      return q ? [toAnsweredQuestion(a, q)] : [];
    }),
    resumed,
    score: answers.reduce((sum, a) => sum + a.points, 0),
  };
  return body;
}

export function createStageRoutes() {
  const app = new Hono<AppEnv>();
  app.use('*', requireStudent);

  app.get('/:id', async (c) => {
    const stage = await resolveStage(c);
    if ('response' in stage) return stage.response;
    const { repo } = c.get('deps');
    const open = await repo.findInProgressAttempt(c.get('student').id, stage.id);
    const answered = open ? (await repo.listAnswers(open.id)).length : 0;
    const body: StageDetailResponse = {
      stage: stage.summary,
      best: {
        score: stage.progress.bestScore,
        correct: stage.progress.bestCorrect,
        stars: stage.progress.bestStars,
        timeSec: stage.progress.bestTimeSec,
      },
      inProgress: open
        ? {
            attemptId: open.id,
            answeredCount: answered,
            totalCount: open.totalCount,
            startedAt: open.startedAt.toISOString(),
          }
        : null,
    };
    c.header('Cache-Control', 'no-store');
    return c.json(body);
  });

  app.post('/:id/attempts', async (c) => {
    const body = await parseBody(c, StartSchema);
    if ('response' in body) return body.response;
    const stage = await resolveStage(c);
    if ('response' in stage) return stage.response;
    if (!stage.summary.available) {
      return fail(c, 409, 'Chặng này đang được chuẩn bị, em quay lại sau nhé!', 'STAGE_UNAVAILABLE');
    }
    const { repo, now } = c.get('deps');
    const studentId = c.get('student').id;
    const open = await repo.findInProgressAttempt(studentId, stage.id);
    if (open && !body.data.restart) return c.json(await buildAttemptPayload(c, open, true));
    if (open) await repo.abandonAttempt(open.id);

    const questions = await repo.listVisibleQuestions(stage.id);
    const attempt = await repo.createAttempt({
      studentId,
      stageId: stage.id,
      questionIds: questions.map((q) => q.id),
      startedAt: now(),
    });
    return c.json(await buildAttemptPayload(c, attempt, false), 201);
  });

  return app;
}
