import { DndContext, PointerSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { useState } from 'react';
import { FigureView } from '../../../figures/FigureView';
import { cx } from '../../../components/ui';
import type { QuestionWidgetProps } from '../types';

function PairChip({
  id,
  text,
  figure,
  selected,
  paired,
  disabled,
  side,
  onSelect,
}: {
  id: string;
  text: string;
  figure?: { kind: string; props: Record<string, unknown>; alt?: string };
  selected: boolean;
  paired: boolean;
  disabled?: boolean;
  side: 'left' | 'right';
  onSelect: () => void;
}) {
  const drag = useDraggable({ id: `${side}:${id}`, disabled });
  const drop = useDroppable({ id: `${side}:${id}`, disabled });
  const setRefs = (node: HTMLButtonElement | null) => {
    drag.setNodeRef(node);
    drop.setNodeRef(node);
  };

  return (
    <button
      type="button"
      ref={setRefs}
      data-left-id={side === 'left' ? id : undefined}
      data-right-id={side === 'right' ? id : undefined}
      disabled={disabled}
      onClick={onSelect}
      className={cx(
        'min-h-12 w-full rounded-lg border-2 px-3 py-2 text-left font-semibold shadow-card',
        selected ? 'border-primary bg-primary-soft' : 'border-border-strong bg-surface-raised',
        paired && 'border-explore bg-explore-soft',
      )}
      {...drag.listeners}
      {...drag.attributes}
      aria-pressed={selected}
    >
      {figure && <FigureView figure={figure} compact />}
      {text}
    </button>
  );
}

export function MatchingQuestion({ question, value, disabled, onChange }: QuestionWidgetProps<'matching'>) {
  const pairs = value?.type === 'matching' ? value.pairs : [];
  const [pickedLeft, setPickedLeft] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
  const pairedLeft = new Set(pairs.map((p) => p.leftId));
  const pairedRight = new Set(pairs.map((p) => p.rightId));

  function connect(leftId: string, rightId: string) {
    const next = pairs.filter((p) => p.leftId !== leftId && p.rightId !== rightId);
    onChange({ type: 'matching', pairs: [...next, { leftId, rightId }] });
    setPickedLeft(null);
  }

  function onDragEnd(event: DragEndEvent) {
    const from = String(event.active.id);
    const to = event.over ? String(event.over.id) : '';
    if (from.startsWith('left:') && to.startsWith('right:')) connect(from.slice(5), to.slice(6));
    if (from.startsWith('right:') && to.startsWith('left:')) connect(to.slice(5), from.slice(6));
  }

  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd}>
      <p className="mb-2 text-base text-ink-muted">Chạm một ô bên trái rồi chạm ô bên phải, hoặc kéo để nối.</p>
      <div className="grid grid-cols-2 gap-3">
        <ul className="flex flex-col gap-2">
          {question.left.map((item) => (
            <li key={item.id}>
              <PairChip
                id={item.id}
                text={item.text}
                figure={item.figure}
                side="left"
                selected={pickedLeft === item.id}
                paired={pairedLeft.has(item.id)}
                disabled={disabled}
                onSelect={() => setPickedLeft(item.id)}
              />
            </li>
          ))}
        </ul>
        <ul className="flex flex-col gap-2">
          {question.right.map((item) => (
            <li key={item.id}>
              <PairChip
                id={item.id}
                text={item.text}
                figure={item.figure}
                side="right"
                selected={false}
                paired={pairedRight.has(item.id)}
                disabled={disabled}
                onSelect={() => {
                  if (pickedLeft) connect(pickedLeft, item.id);
                }}
              />
            </li>
          ))}
        </ul>
      </div>
      {pairs.length > 0 && (
        <ul className="mt-3 text-base text-ink" aria-live="polite">
          {pairs.map((pair) => (
            <li key={pair.leftId}>
              {question.left.find((i) => i.id === pair.leftId)?.text} → {question.right.find((i) => i.id === pair.rightId)?.text}
            </li>
          ))}
        </ul>
      )}
    </DndContext>
  );
}
