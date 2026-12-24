import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { cx } from './cx';
import { ToastContext, type ToastInput, type ToastTone } from './toast-context';

interface ToastItem extends ToastInput {
  id: number;
}

const toneClass: Record<ToastTone, string> = {
  info: 'bg-primary text-on-primary',
  success: 'bg-explore text-on-explore',
  error: 'bg-danger text-on-danger',
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const show = useCallback(
    ({ message, tone = 'info', durationMs = 4000 }: ToastInput) => {
      const id = nextId.current++;
      setItems((current) => [...current, { id, message, tone, durationMs }]);
      window.setTimeout(() => dismiss(id), durationMs);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-50 min-[769px]:bottom-6 flex flex-col items-center gap-2 px-4"
      >
        {items.map((item) => (
          <div
            key={item.id}
            role={item.tone === 'error' ? 'alert' : 'status'}
            className={cx(
              'pointer-events-auto flex min-h-12 w-full max-w-md items-center justify-between gap-3 rounded-lg px-4 py-2 text-base font-semibold shadow-raised',
              toneClass[item.tone ?? 'info'],
            )}
          >
            <span>{item.message}</span>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              aria-label="Đóng thông báo"
              className="min-h-11 min-w-11 rounded-md text-xl leading-none hover:bg-black/10"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
