import { CircleCheck, Clock, Flag, ListChecks, Medal, Target } from 'lucide-react';
import type { StageDetailResponse } from '../../../shared/api';
import type { StageInfo } from '../../../shared/stages';
import { StarRow } from '../map/StarRow';

function formatTime(sec: number | null): string {
  if (sec === null) return '—';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m} phút ${s} giây` : `${s} giây`;
}

export function StageFacts({ stage, detail }: { stage: StageInfo; detail: StageDetailResponse }) {
  const { stage: summary, best } = detail;
  const completed = summary.status === 'completed';
  const nextText = stage.id < 11 ? `mở khóa Chặng ${stage.id + 1}` : 'trở thành Nhà vô địch Toán học';

  return (
    <div className="flex flex-col gap-4">
      <section aria-labelledby="mission-title" className="rounded-xl border-2 border-wood-light bg-parchment p-4 shadow-card">
        <h2 id="mission-title" className="flex items-center gap-2 font-display text-xl font-bold text-wood-ink">
          <Target className="size-6 text-challenge" aria-hidden="true" /> Nhiệm vụ
        </h2>
        <p className="mt-1 text-lg text-ink">
          Trả lời đúng ít nhất{' '}
          <strong>
            {summary.passThreshold}/{summary.questionCount} câu
          </strong>{' '}
          để {nextText} và nhận danh hiệu <strong>{stage.badgeTitle}</strong>.
        </p>
        <p className="mt-2 inline-flex items-center gap-2 rounded-pill bg-primary-soft px-3 py-1 font-semibold text-primary-strong">
          <ListChecks className="size-5" aria-hidden="true" /> {summary.questionCount} câu hỏi
        </p>
      </section>

      <dl className="grid grid-cols-2 gap-3">
        <div className="rounded-lg border-2 border-border bg-surface-raised p-3">
          <dt className="flex items-center gap-1.5 text-base font-semibold text-ink-muted">
            {completed ? (
              <CircleCheck className="size-5 text-explore" aria-hidden="true" />
            ) : (
              <Flag className="size-5 text-challenge" aria-hidden="true" />
            )}
            Trạng thái
          </dt>
          <dd className="font-display text-lg font-bold text-ink">
            {completed ? 'Đã hoàn thành' : summary.attemptCount > 0 ? 'Chưa đạt' : 'Đang mở'}
          </dd>
        </div>
        <div className="rounded-lg border-2 border-border bg-surface-raised p-3">
          <dt className="text-base font-semibold text-ink-muted">Sao đạt được</dt>
          <dd className="flex items-center gap-2">
            <StarRow stars={best.stars} size="size-6" />
            <span className="font-display text-lg font-bold text-ink">{best.stars}/3</span>
          </dd>
        </div>
        <div className="rounded-lg border-2 border-border bg-surface-raised p-3">
          <dt className="flex items-center gap-1.5 text-base font-semibold text-ink-muted">
            <Medal className="size-5 text-reward-strong" aria-hidden="true" /> Thành tích tốt nhất
          </dt>
          <dd className="font-display text-lg font-bold text-ink">
            {summary.attemptCount > 0 ? `${best.correct}/${summary.questionCount} câu · ${best.score} điểm` : 'Chưa có'}
          </dd>
        </div>
        <div className="rounded-lg border-2 border-border bg-surface-raised p-3">
          <dt className="flex items-center gap-1.5 text-base font-semibold text-ink-muted">
            <Clock className="size-5 text-primary" aria-hidden="true" /> Thời gian tốt nhất
          </dt>
          <dd className="font-display text-lg font-bold text-ink">{formatTime(best.timeSec)}</dd>
        </div>
      </dl>
      {summary.status === 'open' && best.stars > 0 && (
        <p className="rounded-lg bg-challenge-soft px-4 py-2 font-semibold text-challenge-strong">
          Em đã có {best.stars} sao. Cần {summary.passThreshold} câu đúng trong một lượt để hoàn thành chặng này!
        </p>
      )}
    </div>
  );
}
