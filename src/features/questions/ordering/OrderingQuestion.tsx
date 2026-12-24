import { DndContext, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { FigureView } from '../../../figures/FigureView';
import type { QuestionWidgetProps } from '../types';

function SortRow({
  id,
  text,
  figure,
  index,
  total,
  disabled,
  onMove,
}: {
  id: string;
  text: string;
  figure?: { kind: string; props: Record<string, unknown>; alt?: string };
  index: number;
  total: number;
  disabled?: boolean;
  onMove: (dir: -1 | 1) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id, disabled });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className="flex items-center gap-2 rounded-xl border-2 border-border-strong bg-surface-raised p-2 shadow-card"
    >
      <button type="button" className="min-h-11 flex-1 px-2 text-left font-display text-lg font-bold" data-order-id={id} disabled={disabled} {...attributes} {...listeners}>
        {figure && <FigureView figure={figure} compact />}
        {index + 1}. {text}
      </button>
      <div className="flex flex-col">
        <button type="button" aria-label={`Đưa ${text} lên`} data-move-up={id} disabled={disabled || index === 0} onClick={() => onMove(-1)} className="flex size-11 items-center justify-center rounded-md hover:bg-primary-soft disabled:opacity-40">
          <ChevronUp aria-hidden="true" />
        </button>
        <button type="button" aria-label={`Đưa ${text} xuống`} data-move-down={id} disabled={disabled || index === total - 1} onClick={() => onMove(1)} className="flex size-11 items-center justify-center rounded-md hover:bg-primary-soft disabled:opacity-40">
          <ChevronDown aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}

export function OrderingQuestion({ question, value, disabled, onChange }: QuestionWidgetProps<'ordering'>) {
  const order = value?.type === 'ordering' ? value.order : question.items.map((item) => item.id);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  function commit(next: string[]) {
    onChange({ type: 'ordering', order: next });
  }

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const from = order.indexOf(String(active.id));
    const to = order.indexOf(String(over.id));
    if (from < 0 || to < 0) return;
    commit(arrayMove(order, from, to));
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      {question.orderLabel && <p className="mb-2 font-display text-lg font-bold text-ink">{question.orderLabel}</p>}
      <p className="mb-2 text-base text-ink-muted">Kéo thẻ hoặc dùng nút lên/xuống để sắp xếp.</p>
      <SortableContext items={order} strategy={verticalListSortingStrategy}>
        <ol className="flex flex-col gap-2">
          {order.map((id, index) => {
            const item = question.items.find((entry) => entry.id === id);
            if (!item) return null;
            return (
              <SortRow
                key={id}
                id={id}
                text={item.text}
                figure={item.figure}
                index={index}
                total={order.length}
                disabled={disabled}
                onMove={(dir) => {
                  const next = index + dir;
                  if (next < 0 || next >= order.length) return;
                  commit(arrayMove(order, index, next));
                }}
              />
            );
          })}
        </ol>
      </SortableContext>
    </DndContext>
  );
}
