import { Check } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { Button } from '../../components/ui';

interface NewPinStepProps {
  fullName: string;
  pin: string;
  onConfirm: () => Promise<void>;
}

export function NewPinStep({ fullName, pin, onConfirm }: NewPinStepProps) {
  const [pending, setPending] = useState(false);

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <p className="text-lg text-ink">
        Chào mừng <strong className="font-extrabold">{fullName}</strong>! Đây là <strong>Mã thám hiểm</strong> của
        em:
      </p>
      <p className="sr-only">Mã thám hiểm của em là {pin.split('').join(' ')}</p>
      <div aria-hidden="true" className="flex gap-2 sm:gap-3">
        {pin.split('').map((digit, i) => (
          <motion.span
            key={i}
            initial={{ y: 16, opacity: 0, rotate: -6 }}
            animate={{ y: 0, opacity: 1, rotate: 0 }}
            transition={{ delay: 0.1 + i * 0.12, type: 'spring', stiffness: 320, damping: 18 }}
            className="flex h-20 w-16 items-center justify-center rounded-lg border-4 border-reward-strong bg-reward-soft font-display text-5xl font-extrabold text-ink shadow-button sm:h-24 sm:w-[4.5rem] sm:text-6xl"
          >
            {digit}
          </motion.span>
        ))}
      </div>
      <p className="rounded-lg bg-primary-soft px-4 py-3 text-base font-semibold text-ink">
        Em hãy chép mã này vào vở nhé! Lần sau, em nhập họ tên, lớp và mã này để tiếp tục hành trình trên bất kỳ máy
        nào.
      </p>
      <Button
        variant="explore"
        size="lg"
        loading={pending}
        icon={<Check className="size-6" strokeWidth={3} aria-hidden="true" />}
        onClick={async () => {
          setPending(true);
          try {
            await onConfirm();
          } finally {
            setPending(false);
          }
        }}
        className="w-full rounded-pill"
      >
        Em đã ghi nhớ
      </Button>
    </div>
  );
}
