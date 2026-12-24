import { useQuery } from '@tanstack/react-query';
import { LogOut } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import type { AnsweredQuestion, StartAttemptResponse, SubmitAnswerResponse } from '../../../shared/api';
import { getStage } from '../../../shared/stages';
import type { PublicQuestion, QuestionResponse } from '../../../shared/types';
import { Button, Dialog, ProgressBar, Spinner } from '../../components/ui';
import { FigureView } from '../../figures/FigureView';
import { ApiError } from '../../lib/api';
import { isResponseComplete } from '../questions/completeness';
import { QuestionBody } from '../questions/QuestionBody';
import { FeedbackPanel } from './FeedbackPanel';
import { RESULT_STORAGE_PREFIX, finishAttempt, startAttempt, submitAnswer } from './use-attempt';

function firstUnanswered(questions: PublicQuestion[], answers: AnsweredQuestion[]): number {
  const done = new Set(answers.map((a) => a.questionId));
  const index = questions.findIndex((q) => !done.has(q.id));
  return index < 0 ? questions.length : index;
}

function initialDraft(question: PublicQuestion | undefined): QuestionResponse | null {
  if (question?.type === 'ordering') return { type: 'ordering', order: question.items.map((item) => item.id) };
  return null;
}

function QuizSession({ stageId, data }: { stageId: number; data: StartAttemptResponse }) {
  const stage = getStage(stageId);
  const navigate = useNavigate();
  const startIndex = firstUnanswered(data.questions, data.answers);
  const [index, setIndex] = useState(startIndex);
  const [draft, setDraft] = useState<QuestionResponse | null>(() => initialDraft(data.questions[startIndex]));
  const [feedback, setFeedback] = useState<SubmitAnswerResponse | null>(null);
  const [score, setScore] = useState(data.score);
  const [answeredCount, setAnsweredCount] = useState(data.answers.length);
  const [exitOpen, setExitOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [finishing, setFinishing] = useState(startIndex >= data.questions.length);
  const [error, setError] = useState<string | null>(null);

  const question = data.questions[index];
  const total = data.attempt.totalCount;
  const canSubmit = question ? isResponseComplete(question, draft) : false;
  const promptContext = useMemo(() => question?.prompt.context?.split('\n') ?? [], [question]);

  useEffect(() => {
    if (startIndex < data.questions.length) return;
    let cancelled = false;
    void finishAttempt(data.attempt.id)
      .then((result) => {
        if (cancelled) return;
        sessionStorage.setItem(`${RESULT_STORAGE_PREFIX}${stageId}`, JSON.stringify(result));
        navigate(`/chang/${stageId}/ket-qua`, { replace: true });
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Chưa kết thúc được lượt làm bài.');
      });
    return () => {
      cancelled = true;
    };
  }, [startIndex, data.attempt.id, data.questions.length, navigate, stageId]);

  async function handleSubmit() {
    if (!question || !draft || !canSubmit) return;
    setSubmitting(true);
    setError(null);
    try {
      const result = await submitAnswer(data.attempt.id, question.id, draft);
      setFeedback(result);
      setScore(result.score);
      setAnsweredCount(result.answeredCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Chưa nộp được câu này.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleNext() {
    if (index + 1 < data.questions.length) {
      const next = data.questions[index + 1];
      setIndex(index + 1);
      setDraft(initialDraft(next));
      setFeedback(null);
      return;
    }
    setFinishing(true);
    try {
      const result = await finishAttempt(data.attempt.id);
      sessionStorage.setItem(`${RESULT_STORAGE_PREFIX}${stageId}`, JSON.stringify(result));
      navigate(`/chang/${stageId}/ket-qua`);
    } catch (err) {
      setFinishing(false);
      setError(err instanceof Error ? err.message : 'Chưa kết thúc được lượt làm bài.');
    }
  }

  if (!stage) return <p className="p-6 text-center text-lg">Không tìm thấy chặng này.</p>;

  if (!question || finishing) {
    return (
      <div role="status" className="flex flex-col items-center justify-center gap-3 p-12 text-lg font-semibold">
        <Spinner className="text-primary" /> Đang tính kết quả…
        {error && (
          <p role="alert" className="text-danger">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4 p-3 pb-28 sm:p-5 min-[769px]:pb-8" data-question-id={question.id} data-question-type={question.type}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-display text-sm font-bold text-ink-muted">CHẶNG {stage.id}</p>
          <h1 className="font-display text-xl font-extrabold text-ink sm:text-2xl">{stage.name}</h1>
        </div>
        <Button variant="ghost" size="sm" icon={<LogOut className="size-4" aria-hidden="true" />} onClick={() => setExitOpen(true)}>
          Thoát
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 font-display text-lg font-bold">
        <span>
          Câu {index + 1}/{total}
        </span>
        <span className="rounded-pill bg-reward-soft px-3 py-1 text-ink">{score} điểm</span>
      </div>
      <ProgressBar value={answeredCount} max={total} label="Tiến độ làm bài" valueText={`${answeredCount}/${total}`} />

      <section className="bg-parchment-scroll px-[8%] py-[7%]">
        <p className="text-center font-display text-xl font-extrabold text-ink sm:text-2xl">{question.prompt.text}</p>
        {promptContext.length > 0 && (
          <div className="mt-3 space-y-1 text-lg text-ink">
            {promptContext.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        )}
        {question.figure && <FigureView figure={question.figure} />}
      </section>

      <QuestionBody
        key={question.id}
        question={question}
        value={draft}
        disabled={Boolean(feedback) || submitting}
        feedback={feedback}
        onChange={setDraft}
      />

      {error && (
        <p role="alert" className="font-semibold text-danger">
          {error}
        </p>
      )}

      {feedback && (
        <FeedbackPanel
          question={question}
          isCorrect={feedback.isCorrect}
          pointsEarned={feedback.pointsEarned}
          correctAnswer={feedback.correctAnswer}
          explanation={feedback.explanation}
        />
      )}

      <div className="bg-surface/95 py-2">
        {feedback ? (
          <Button variant="adventure" size="lg" className="w-full rounded-pill" onClick={() => void handleNext()}>
            {index + 1 < total ? 'Câu tiếp' : 'Xem kết quả'}
          </Button>
        ) : (
          <Button variant="adventure" size="lg" className="w-full rounded-pill" disabled={!canSubmit} loading={submitting} onClick={() => void handleSubmit()}>
            Trả lời
          </Button>
        )}
      </div>

      <Dialog
        open={exitOpen}
        onClose={() => setExitOpen(false)}
        title="Thoát giữa chừng?"
        description="Tiến độ đã được lưu. Em có thể làm tiếp sau."
        actions={
          <>
            <Button variant="ghost" onClick={() => setExitOpen(false)}>
              Ở lại làm tiếp
            </Button>
            <Button variant="adventure" onClick={() => navigate(`/chang/${stageId}`)}>
              Thoát
            </Button>
          </>
        }
      />
    </div>
  );
}

export function QuizPage() {
  const stageId = Number(useParams().id);
  const stage = getStage(stageId);
  const [params, setParams] = useSearchParams();
  const restart = params.get('lam-lai') === '1';
  const navigate = useNavigate();

  const attemptQuery = useQuery({
    queryKey: ['attempt', stageId, restart],
    queryFn: () => startAttempt(stageId, restart),
    staleTime: Infinity,
    retry: false,
  });

  useEffect(() => {
    if (!restart) return;
    const next = new URLSearchParams(params);
    next.delete('lam-lai');
    setParams(next, { replace: true });
  }, [restart, params, setParams]);

  if (!stage) {
    return <p className="p-6 text-center text-lg">Không tìm thấy chặng này.</p>;
  }

  if (attemptQuery.isPending) {
    return (
      <div role="status" className="flex items-center justify-center gap-3 p-12 text-lg font-semibold">
        <Spinner className="text-primary" /> Đang mở thử thách…
      </div>
    );
  }

  if (attemptQuery.isError) {
    const locked = attemptQuery.error instanceof ApiError && attemptQuery.error.code === 'STAGE_LOCKED';
    return (
      <div className="mx-auto max-w-xl p-6 text-center">
        <p role="alert" className="text-lg">
          {attemptQuery.error.message}
        </p>
        <Button className="mt-4" onClick={() => navigate(locked ? '/ban-do' : `/chang/${stageId}`)}>
          {locked ? 'Về bản đồ' : 'Quay lại chặng'}
        </Button>
      </div>
    );
  }

  return <QuizSession key={attemptQuery.data.attempt.id} stageId={stageId} data={attemptQuery.data} />;
}
