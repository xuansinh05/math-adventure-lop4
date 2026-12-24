import { ArrowLeft, Lock } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { getStage } from '../../../shared/stages';
import { Button, Spinner } from '../../components/ui';
import { ApiError } from '../../lib/api';
import { useMe } from '../auth/use-student-auth';
import { StageActions } from './StageActions';
import { StageFacts } from './StageFacts';
import { useStageDetail } from './use-stage';

const LAND_IMAGES = new Set([1, 2, 3]);

function BackToMap() {
  return (
    <Link
      to="/ban-do"
      className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 font-display text-lg font-bold text-primary-strong hover:bg-primary-soft"
    >
      <ArrowLeft className="size-5" aria-hidden="true" /> Bản đồ hành trình
    </Link>
  );
}

interface StageBlockedProps {
  stageId: number;
  message: string;
  locked: boolean;
  onRetry?: () => void;
}

function StageBlocked({ stageId, message, locked, onRetry }: StageBlockedProps) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 p-6 text-center">
      {locked && <Lock className="size-14 text-ink-muted" aria-hidden="true" />}
      <h1 className="font-display text-2xl font-bold text-ink">
        {locked ? `Chặng ${stageId} chưa mở khóa` : 'Chưa tải được chặng'}
      </h1>
      <p role="alert" className="text-lg text-ink-muted">
        {message}
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        {onRetry && <Button onClick={onRetry}>Thử lại</Button>}
        <BackToMap />
      </div>
    </div>
  );
}

export function StageIntroPage() {
  const stageId = Number(useParams().id);
  const stage = getStage(stageId);
  const { data: me } = useMe();
  const lockedOnMap = me?.stages.find((s) => s.id === stageId)?.status === 'locked';
  const detail = useStageDetail(stageId, Boolean(stage) && !lockedOnMap);
  const [imageFailed, setImageFailed] = useState(false);

  if (!stage || (detail.error instanceof ApiError && detail.error.status === 404)) {
    return (
      <div className="mx-auto max-w-xl p-6 text-center">
        <h1 className="font-display text-2xl font-bold">Không tìm thấy chặng này</h1>
        <BackToMap />
      </div>
    );
  }

  if (lockedOnMap) {
    const message = `Em cần hoàn thành Chặng ${stage.id - 1} để mở khóa chặng này nhé.`;
    return <StageBlocked stageId={stage.id} message={message} locked />;
  }

  if (detail.isPending) {
    return (
      <div role="status" className="flex items-center justify-center gap-3 p-12 text-lg font-semibold">
        <Spinner className="text-primary" /> Đang mở cổng vùng đất…
      </div>
    );
  }

  if (detail.isError) {
    const locked = detail.error instanceof ApiError && detail.error.code === 'STAGE_LOCKED';
    return (
      <StageBlocked
        stageId={stage.id}
        message={detail.error.message}
        locked={locked}
        onRetry={locked ? undefined : () => void detail.refetch()}
      />
    );
  }

  const showImage = LAND_IMAGES.has(stage.id) && !imageFailed;

  return (
    <div className="mx-auto max-w-6xl p-3 sm:p-5">
      <BackToMap />
      <div className="mt-2 grid items-start gap-5 lg:grid-cols-[1.05fr_1fr] lg:gap-8">
        <motion.figure
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35 }}
          className="relative aspect-[4/3] overflow-hidden rounded-xl border-4 border-wood-light shadow-raised"
          style={{ backgroundColor: `var(${stage.accentToken})` }}
        >
          {showImage ? (
            <img
              src={`/assets/lands/land-${String(stage.id).padStart(2, '0')}.webp`}
              alt={`Vùng đất ${stage.displayName}`}
              className="size-full object-cover"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <span aria-hidden="true" className="flex size-full items-center justify-center font-display text-[8rem] font-extrabold text-on-primary/80">
              {stage.id}
            </span>
          )}
          <figcaption className="absolute top-3 left-3 rounded-pill bg-ink/80 px-4 py-1 font-display text-lg font-bold text-on-primary">
            Chặng {stage.id}/11
          </figcaption>
        </motion.figure>

        <section aria-labelledby="stage-title" className="flex flex-col gap-4">
          <div className="bg-wood-board mx-auto w-full max-w-[34rem] px-[12%] pt-[5%] pb-[5.5%] text-center drop-shadow-md">
            <p className="font-display text-base font-bold text-wood-ink">CHẶNG {stage.id}</p>
            <h1 id="stage-title" className="font-display text-[clamp(1.4rem,4.5vw,2rem)] leading-tight font-extrabold text-wood-ink text-shadow-soft">
              {stage.name}
            </h1>
          </div>
          <p className="text-lg text-ink">{stage.intro}</p>
          <StageFacts stage={stage} detail={detail.data} />
          <StageActions detail={detail.data} />
        </section>
      </div>
    </div>
  );
}
