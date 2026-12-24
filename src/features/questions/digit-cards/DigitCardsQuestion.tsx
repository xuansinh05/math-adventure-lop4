import { DndContext, PointerSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { useMemo, useState } from 'react';
import { cx } from '../../../components/ui';
import type { QuestionWidgetProps } from '../types';

function Card({
  id,
  digit,
  used,
  disabled,
  onPick,
}: {
  id: string;
  digit: string;
  used: boolean;
  disabled?: boolean;
  onPick: () => void;
}) {
  const drag = useDraggable({ id: `card:${id}`, disabled: disabled || used });
  const setRefs = (node: HTMLDivElement | null) => {
    drag.setNodeRef(node);
  };
  return (
    <div ref={setRefs} {...drag.listeners} {...drag.attributes}>
      <button
        type="button"
        data-card-id={id}
        data-digit={digit}
        disabled={disabled || used}
        onClick={onPick}
        className={cx(
          'flex size-14 items-center justify-center rounded-lg border-[3px] font-display text-3xl font-extrabold shadow-card',
          used ? 'border-border bg-surface-sunken text-ink-muted opacity-50' : 'border-wood-light bg-linear-to-b from-reward-soft to-reward text-ink',
        )}
      >
        {digit}
      </button>
    </div>
  );
}

function Slot({ index, digit, disabled, onClear }: { index: number; digit: string; disabled?: boolean; onClear: () => void }) {
  const drop = useDroppable({ id: `slot:${index}`, disabled });
  const setRefs = (node: HTMLDivElement | null) => {
    drop.setNodeRef(node);
  };
  return (
    <div ref={setRefs}>
      <button
        type="button"
        data-slot={index}
        disabled={disabled}
        onClick={onClear}
        aria-label={digit ? `Ô ${index + 1}: ${digit}. Chạm để bỏ` : `Ô ${index + 1} trống`}
        className="flex size-14 items-center justify-center rounded-lg border-[3px] border-wood bg-surface-raised font-display text-3xl font-extrabold"
      >
        {digit}
      </button>
    </div>
  );
}

function usedIds(cards: Array<{ id: string; digit: string }>, slots: string[]): Set<string> {
  const need = new Map<string, number>();
  slots.forEach((d) => {
    if (d) need.set(d, (need.get(d) ?? 0) + 1);
  });
  const used = new Set<string>();
  const seen = new Map<string, number>();
  cards.forEach((card) => {
    const already = seen.get(card.digit) ?? 0;
    if (already < (need.get(card.digit) ?? 0)) {
      used.add(card.id);
      seen.set(card.digit, already + 1);
    }
  });
  return used;
}

export function DigitCardsQuestion({ question, value, disabled, onChange }: QuestionWidgetProps<'digit_cards'>) {
  const initial = value?.type === 'digit_cards' ? value.value : '';
  const [slots, setSlots] = useState<string[]>(() =>
    Array.from({ length: question.slots }, (_, i) => initial[i] ?? ''),
  );
  const used = useMemo(() => usedIds(question.cards, slots), [question.cards, slots]);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  function commit(next: string[]) {
    setSlots(next);
    onChange({ type: 'digit_cards', value: next.join('') });
  }

  function placeAt(index: number, digit: string) {
    if (slots[index]) return;
    const next = [...slots];
    next[index] = digit;
    commit(next);
  }

  function placeNext(digit: string) {
    const empty = slots.findIndex((d) => !d);
    if (empty >= 0) placeAt(empty, digit);
  }

  function onDragEnd(event: DragEndEvent) {
    const from = String(event.active.id);
    const to = event.over ? String(event.over.id) : '';
    if (!from.startsWith('card:') || !to.startsWith('slot:')) return;
    const card = question.cards.find((c) => c.id === from.slice(5));
    const index = Number(to.slice(5));
    if (!card || used.has(card.id) || Number.isNaN(index)) return;
    placeAt(index, card.digit);
  }

  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd}>
      <p className="mb-2 text-base text-ink-muted">Chạm thẻ để điền vào ô trống, hoặc kéo thẻ vào ô. Chạm ô để bỏ chữ số.</p>
      <div className="mb-4 flex flex-wrap justify-center gap-2 rounded-xl border-4 border-wood bg-wood-light/40 p-3">
        {slots.map((digit, index) => (
          <Slot
            key={index}
            index={index}
            digit={digit}
            disabled={disabled}
            onClear={() => {
              if (!digit) return;
              const next = [...slots];
              next[index] = '';
              commit(next);
            }}
          />
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {question.cards.map((card) => (
          <Card key={card.id} id={card.id} digit={card.digit} used={used.has(card.id)} disabled={disabled} onPick={() => placeNext(card.digit)} />
        ))}
      </div>
    </DndContext>
  );
}
