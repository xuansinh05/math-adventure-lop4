import { DndContext, PointerSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { useState, type ReactNode } from 'react';
import { FigureView } from '../../../figures/FigureView';
import { cx } from '../../../components/ui';
import type { QuestionWidgetProps } from '../types';

function ItemChip({
  id,
  text,
  figure,
  selected,
  disabled,
  onSelect,
}: {
  id: string;
  text: string;
  figure?: { kind: string; props: Record<string, unknown>; alt?: string };
  selected: boolean;
  disabled?: boolean;
  onSelect: () => void;
}) {
  const drag = useDraggable({ id: `item:${id}`, disabled });
  const setRefs = (node: HTMLDivElement | null) => {
    drag.setNodeRef(node);
  };
  return (
    <div ref={setRefs} className="inline-flex" {...drag.listeners} {...drag.attributes}>
      <button
        type="button"
        data-item-id={id}
        disabled={disabled}
        onClick={onSelect}
        aria-pressed={selected}
        className={cx(
          'min-h-11 rounded-lg border-2 px-3 py-2 font-display text-lg font-bold shadow-card',
          selected ? 'border-primary bg-primary-soft' : 'border-border-strong bg-surface-raised',
        )}
      >
        {figure && <FigureView figure={figure} compact />}
        {text}
      </button>
    </div>
  );
}

function GroupBin({
  id,
  label,
  children,
  disabled,
  onDropSelect,
}: {
  id: string;
  label: string;
  children: ReactNode;
  disabled?: boolean;
  onDropSelect: () => void;
}) {
  const drop = useDroppable({ id: `group:${id}`, disabled });
  const setRefs = (node: HTMLDivElement | null) => {
    drop.setNodeRef(node);
  };
  return (
    <div ref={setRefs}>
      <button
        type="button"
        data-group-id={id}
        disabled={disabled}
        onClick={onDropSelect}
        className="min-h-28 w-full rounded-xl border-[3px] border-dashed border-wood-light bg-parchment p-3 text-left"
      >
        <p className="mb-2 font-display text-lg font-bold text-ink">{label}</p>
        <div className="flex flex-wrap gap-2">{children}</div>
      </button>
    </div>
  );
}

export function ClassifyQuestion({ question, value, disabled, onChange }: QuestionWidgetProps<'classify'>) {
  const assignment = value?.type === 'classify' ? value.assignment : {};
  const [picked, setPicked] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
  const unassigned = question.items.filter((item) => !assignment[item.id]);

  function assign(itemId: string, groupId: string) {
    onChange({ type: 'classify', assignment: { ...assignment, [itemId]: groupId } });
    setPicked(null);
  }

  function onDragEnd(event: DragEndEvent) {
    const from = String(event.active.id);
    const to = event.over ? String(event.over.id) : '';
    if (from.startsWith('item:') && to.startsWith('group:')) assign(from.slice(5), to.slice(6));
  }

  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd}>
      <p className="mb-2 text-base text-ink-muted">Chạm một thẻ rồi chạm nhóm, hoặc kéo thẻ vào nhóm.</p>
      <div className="mb-3 flex flex-wrap gap-2">
        {unassigned.map((item) => (
          <ItemChip
            key={item.id}
            id={item.id}
            text={item.text}
            figure={item.figure}
            selected={picked === item.id}
            disabled={disabled}
            onSelect={() => setPicked(item.id)}
          />
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {question.groups.map((group) => (
          <GroupBin
            key={group.id}
            id={group.id}
            label={group.label}
            disabled={disabled}
            onDropSelect={() => {
              if (picked) assign(picked, group.id);
            }}
          >
            {question.items
              .filter((item) => assignment[item.id] === group.id)
              .map((item) => (
                <ItemChip
                  key={item.id}
                  id={item.id}
                  text={item.text}
                  figure={item.figure}
                  selected={picked === item.id}
                  disabled={disabled}
                  onSelect={() => setPicked(item.id)}
                />
              ))}
          </GroupBin>
        ))}
      </div>
    </DndContext>
  );
}
