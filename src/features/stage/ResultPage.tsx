import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import type { FinishAttemptResponse } from '../../../shared/api';
import { getBadge } from '../../../shared/rules/badges';
import { getStage } from '../../../shared/stages';
import { Button } from '../../components/ui';
import { StarRow } from '../map/StarRow';
import { ME_QUERY_KEY } from '../auth/use-student-auth';
import { RESULT_STORAGE_PREFIX } from './use-attempt';

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m} phút ${s} giây`;
}

function readResult(stageId: number): FinishAttemptResponse | null {
  const raw = sessionStorage.getItem(`${RESULT_STORAGE_PREFIX}${stageId}`);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as FinishAttemptResponse;
  } catch {
    return null;
  }
}

export function ResultPage() {
  const stageId = Number(useParams().id);
  const stage = getStage(stageId);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [result] = useState(() => readResult(stageId));

  useEffect(() => {
    if (!result) {
      navigate(`/chang/${stageId}`, { replace: true });
      return;
    }
    void queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
  }, [result, stageId, navigate, queryClient]);

  if (!stage || !result) {
    return (
      <p role="status" className="p-8 text-center text-lg font-semibold">
        Đang mở kết quả…
      </p>
    );
  }

  const missing = Math.max(0, result.passThreshold - result.correct);
  const nextId = result.unlockedStageId ?? (result.passed && stageId < 11 ? stageId + 1 : null);
  const reviewHint = stageId === 2 ? 'Góc và đơn vị đo góc' : 'Ôn tập và bổ sung';

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 p-4 pb-28 text-center sm:p-6 min-[769px]:pb-8">
      <img
        src={result.passed ? '/assets/characters/celebrate.webp' : '/assets/characters/encourage.webp'}
        alt=""
        width={220}
        height={220}
        className="h-44 w-44 object-contain sm:h-52 sm:w-52"
      />
      <h1 className="font-display text-3xl font-extrabold text-ink">{result.passed ? 'Chúc mừng nhà thám hiểm!' : 'Cố lên, em làm được mà!'}</h1>
      <p className="text-lg text-ink">
        {result.passed
          ? `Em đã hoàn thành ${stage.displayName}.`
          : `Em còn thiếu ${missing} câu đúng để mở khóa chặng tiếp theo. Cần ${result.passThreshold} câu đúng.`}
      </p>
      {!result.passed && result.stars > 0 && (
        <p className="rounded-lg bg-reward-soft px-3 py-2 font-semibold text-ink">Cần {result.passThreshold} câu đúng để mở khóa chặng tiếp theo.</p>
      )}

      <StarRow stars={result.stars} size="size-8" className="justify-center" />
      <p className="sr-only">{result.stars} sao</p>

      <dl className="grid w-full grid-cols-2 gap-3 text-left">
        <div className="rounded-xl border-2 border-border bg-surface-raised p-3">
          <dt className="text-sm font-semibold text-ink-muted">Số câu đúng</dt>
          <dd className="font-display text-2xl font-extrabold">
            {result.correct}/{result.total}
          </dd>
        </div>
        <div className="rounded-xl border-2 border-border bg-surface-raised p-3">
          <dt className="text-sm font-semibold text-ink-muted">Điểm lượt này</dt>
          <dd className="font-display text-2xl font-extrabold">{result.score}</dd>
        </div>
        <div className="rounded-xl border-2 border-border bg-surface-raised p-3">
          <dt className="text-sm font-semibold text-ink-muted">Tỷ lệ đúng</dt>
          <dd className="font-display text-2xl font-extrabold">{result.accuracy}%</dd>
        </div>
        <div className="rounded-xl border-2 border-border bg-surface-raised p-3">
          <dt className="text-sm font-semibold text-ink-muted">Thời gian</dt>
          <dd className="font-display text-xl font-extrabold">{formatDuration(result.durationSec)}</dd>
        </div>
      </dl>

      {result.isNewRecord && (
        <p className="rounded-pill bg-reward px-4 py-2 font-display text-lg font-extrabold text-on-reward">Kỷ lục mới! +{result.xpGained} XP</p>
      )}
      {result.unlockedStageId && (
        <p className="font-display text-lg font-bold text-explore-strong">Chặng {result.unlockedStageId} đã được mở khóa!</p>
      )}
      {result.newBadges.length > 0 && (
        <ul className="w-full rounded-xl border-2 border-reward bg-reward-soft p-3 text-left">
          {result.newBadges.map((id) => (
            <li key={id} className="font-semibold">
              Huy hiệu mới: {getBadge(id)?.title ?? id}
            </li>
          ))}
        </ul>
      )}
      <p className="text-base text-ink-muted">
        Thành tích tốt nhất: {result.best.correct}/{result.total} câu · {result.best.score} điểm
      </p>
      {!result.passed && (
        <p className="text-lg text-ink">
          Em xem lại chủ đề{' '}
          <Link to="/on-luyen" className="font-bold text-primary-strong underline">
            {reviewHint}
          </Link>{' '}
          trong Ôn luyện nhé.
        </p>
      )}

      <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
        <Button variant="adventure" size="lg" className="rounded-pill" onClick={() => navigate(`/chang/${stageId}/lam-bai?lam-lai=1`)}>
          Làm lại
        </Button>
        <Button variant="secondary" size="lg" onClick={() => navigate('/ban-do')}>
          Về bản đồ
        </Button>
        {nextId && (
          <Button variant="explore" size="lg" onClick={() => navigate(`/chang/${nextId}`)}>
            Chặng tiếp
          </Button>
        )}
      </div>
    </div>
  );
}
