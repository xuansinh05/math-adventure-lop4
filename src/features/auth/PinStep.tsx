import { ArrowLeft, KeyRound } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Button, TextField } from '../../components/ui';
import { errorMessage } from '../../lib/api';

interface PinStepProps {
  fullName: string;
  className: string;
  onLogin: (pin: string) => Promise<void>;
  onNewProfile: () => Promise<void>;
  onBack: () => void;
}

export function PinStep({ fullName, className, onLogin, onNewProfile, onBack }: PinStepProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState<'login' | 'new' | null>(null);

  async function run(kind: 'login' | 'new', action: () => Promise<void>) {
    setPending(kind);
    setError(undefined);
    try {
      await action();
    } catch (e) {
      setError(errorMessage(e));
      setPending(null);
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!/^\d{4}$/.test(pin)) {
      setError('Mã thám hiểm gồm đúng 4 chữ số.');
      return;
    }
    void run('login', () => onLogin(pin));
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <p className="text-center text-lg text-ink">
        Chào <strong className="font-extrabold">{fullName}</strong> (lớp {className})! Em hãy nhập{' '}
        <strong>Mã thám hiểm</strong> 4 số của mình nhé.
      </p>
      <TextField
        id="welcome-pin"
        label="Mã thám hiểm"
        icon={<KeyRound className="size-5" strokeWidth={2.5} />}
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="one-time-code"
        maxLength={4}
        placeholder="• • • •"
        autoFocus
        value={pin}
        error={error}
        onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
        className="[&_input]:text-center [&_input]:font-display [&_input]:text-3xl [&_input]:tracking-[0.5em]"
      />
      <Button type="submit" variant="adventure" size="lg" loading={pending === 'login'} className="w-full rounded-pill">
        VÀO HÀNH TRÌNH
      </Button>
      <Button
        variant="secondary"
        loading={pending === 'new'}
        disabled={pending === 'login'}
        onClick={() => void run('new', onNewProfile)}
        className="w-full"
      >
        Em là bạn mới, chưa có mã
      </Button>
      <button
        type="button"
        onClick={onBack}
        className="mx-auto inline-flex min-h-11 items-center gap-1 rounded-md px-3 text-base font-semibold text-primary-strong underline-offset-4 hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Sửa họ tên hoặc lớp
      </button>
    </form>
  );
}
