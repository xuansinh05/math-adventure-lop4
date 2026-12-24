import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import type { StageSummary } from '../../../shared/api';
import { STAGES, type StageInfo } from '../../../shared/stages';
import { useToast } from '../../components/ui';
import { useMe } from '../auth/use-student-auth';
import { ProgressPanel } from './ProgressPanel';
import { blockedMessage } from './stage-labels';
import { StageMarker } from './StageMarker';

export function MapPage() {
  const { data: me } = useMe();
  const navigate = useNavigate();
  const toast = useToast();
  const scrollRef = useRef<HTMLDivElement>(null);
  const currentId = me?.currentStageId ?? null;

  useEffect(() => {
    const el = scrollRef.current;
    const stage = STAGES.find((s) => s.id === currentId);
    if (!el || !stage || el.scrollWidth <= el.clientWidth) return;
    el.scrollLeft = (stage.mapPosition.x / 100) * el.scrollWidth - el.clientWidth / 2;
  }, [currentId]);

  if (!me) return null;

  function handleSelect(stage: StageInfo, summary: StageSummary) {
    const message = blockedMessage(summary);
    if (message) toast.show({ message, tone: 'info' });
    else navigate(`/chang/${stage.id}`);
  }

  return (
    <div className="flex flex-col gap-3 p-3 sm:p-4 min-[769px]:p-5">
      <h1 className="sr-only">Bản đồ hành trình</h1>
      <div className="relative mx-auto w-full max-w-[calc((100dvh-7.5rem)*16/9)] min-w-0">
        <ProgressPanel
          completed={me.completedCount}
          total={STAGES.length}
          className="mb-3 min-[769px]:absolute min-[769px]:right-4 min-[769px]:bottom-4 min-[769px]:z-30 min-[769px]:mb-0"
        />
        <div
          ref={scrollRef}
          tabIndex={-1}
          className="overflow-x-auto overflow-y-hidden rounded-xl border-4 border-wood-light bg-primary-soft shadow-raised"
        >
          <div className="relative aspect-video w-full min-w-[56rem]">
            <picture>
              <source media="(max-width: 768px)" srcSet="/assets/map/world-sm.webp" />
              <img
                src="/assets/map/world.webp"
                alt="Bản đồ 11 vùng đất Toán học"
                fetchPriority="high"
                className="absolute inset-0 size-full object-cover"
              />
            </picture>
            <ol aria-label="Các chặng của hành trình" className="absolute inset-0">
              {STAGES.map((stage) => {
                const summary = me.stages.find((s) => s.id === stage.id);
                if (!summary) return null;
                return (
                  <li key={stage.id}>
                    <StageMarker
                      stage={stage}
                      summary={summary}
                      isCurrent={stage.id === currentId}
                      avatar={me.student.avatar}
                      onSelect={handleSelect}
                    />
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
