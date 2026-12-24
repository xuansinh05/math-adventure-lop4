import { Check, Lock } from 'lucide-react';
import { motion } from 'motion/react';
import type { StageSummary } from '../../../shared/api';
import type { AvatarKind } from '../../../shared/normalize';
import type { StageInfo } from '../../../shared/stages';
import { cx } from '../../components/ui';
import { needsMoreCorrect, stageAriaLabel } from './stage-labels';
import { StarRow } from './StarRow';

interface StageMarkerProps {
  stage: StageInfo;
  summary: StageSummary;
  isCurrent: boolean;
  avatar: AvatarKind;
  onSelect: (stage: StageInfo, summary: StageSummary) => void;
}

export function StageMarker({ stage, summary, isCurrent, avatar, onSelect }: StageMarkerProps) {
  const locked = summary.status === 'locked';
  const comingSoon = !summary.available && summary.status !== 'completed';

  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/4"
      style={{ left: `${stage.mapPosition.x}%`, top: `${stage.mapPosition.y}%`, zIndex: isCurrent ? 20 : 10 }}
    >
      {isCurrent && (
        <motion.img
          src={`/assets/characters/avatar-${avatar}.webp`}
          alt=""
          width={56}
          height={56}
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-14 left-0 size-14 rounded-pill border-[3px] border-on-primary bg-reward-soft shadow-raised"
        />
      )}
      <button
        type="button"
        aria-label={stageAriaLabel(stage, summary)}
        onClick={() => onSelect(stage, summary)}
        className={cx(
          'group relative flex items-center rounded-lg transition-transform duration-150 hover:-translate-y-1 active:translate-y-0',
          'focus-visible:outline-offset-4',
        )}
      >
        <span className="relative z-10 -mr-3 shrink-0">
          {isCurrent && (
            <motion.span
              aria-hidden="true"
              className="absolute -inset-2 rounded-pill bg-reward"
              animate={{ opacity: [0.35, 0.8, 0.35], scale: [0.95, 1.12, 0.95] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}
          <span
            aria-hidden="true"
            className={cx(
              'relative flex size-11 items-center justify-center rounded-pill border-[3px] border-on-primary font-display text-xl font-extrabold text-on-primary shadow-raised lg:size-12',
              locked && 'grayscale-[0.7]',
            )}
            style={{ backgroundColor: locked ? 'var(--color-ink-muted)' : `var(${stage.accentToken})` }}
          >
            {stage.id}
          </span>
          {(locked || summary.status === 'completed') && (
            <span
              aria-hidden="true"
              className={cx(
                'absolute -right-1 -bottom-1 flex size-6 items-center justify-center rounded-pill border-2 border-on-primary',
                locked ? 'bg-ink text-on-primary' : 'bg-explore text-on-explore',
              )}
            >
              {locked ? <Lock className="size-3.5" strokeWidth={3} /> : <Check className="size-4" strokeWidth={3.5} />}
            </span>
          )}
        </span>

        <span
          aria-hidden="true"
          className={cx(
            'flex flex-col items-start rounded-lg border-2 py-1 pr-2.5 pl-4 text-left shadow-raised',
            locked ? 'border-border-strong bg-surface-sunken' : 'border-wood bg-parchment',
            isCurrent && 'border-reward-strong ring-2 ring-reward',
          )}
        >
          <span
            className={cx(
              'max-w-[7rem] font-display text-sm leading-tight font-bold text-wood-ink xl:max-w-[7.5rem] xl:text-[0.9375rem]',
              locked && 'max-[768px]:hidden',
            )}
          >
            {stage.displayName}
          </span>
          {comingSoon ? (
            <span className="mt-0.5 inline-flex items-center gap-1 rounded-pill bg-ink px-2 text-[0.8125rem] font-bold whitespace-nowrap text-on-primary">
              <Lock className="size-3" strokeWidth={3} /> Sắp mở
            </span>
          ) : (
            <StarRow stars={summary.stars} className="mt-0.5" />
          )}
          {needsMoreCorrect(summary) && (
            <span className="text-[0.8125rem] leading-tight font-bold text-challenge-strong">
              Cần {summary.passThreshold} câu đúng
            </span>
          )}
        </span>
      </button>
    </div>
  );
}
