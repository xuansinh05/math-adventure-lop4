import { GraduationCap, Play, User } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { normalizeClass, normalizeName } from '../../../shared/normalize';
import { Button, TextField } from '../../components/ui';
import { ApiError } from '../../lib/api';
import type { IdentityInput } from './use-student-auth';

interface IdentifyFormProps {
  values: IdentityInput;
  onChange: (values: IdentityInput) => void;
  onSubmit: (values: IdentityInput) => Promise<void>;
}

interface FieldErrors {
  fullName?: string;
  className?: string;
  form?: string;
}

function validate(values: IdentityInput): FieldErrors {
  const name = normalizeName(values.fullName);
  const klass = normalizeClass(values.className);
  return {
    fullName: name.ok ? undefined : name.error,
    className: klass.ok ? undefined : klass.error,
  };
}

export function IdentifyForm({ values, onChange, onSubmit }: IdentifyFormProps) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (found.fullName || found.className) {
      document.getElementById(found.fullName ? 'welcome-name' : 'welcome-class')?.focus();
      return;
    }
    setPending(true);
    try {
      await onSubmit(values);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const code = error instanceof ApiError ? error.code : undefined;
      if (code === 'INVALID_NAME') setErrors({ fullName: message });
      else if (code === 'INVALID_CLASS') setErrors({ className: message });
      else setErrors({ form: message });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <TextField
        id="welcome-name"
        label="Họ và tên"
        icon={<User className="size-5" strokeWidth={2.5} />}
        placeholder="Ví dụ: Nguyễn Minh Anh"
        autoComplete="name"
        autoCapitalize="words"
        maxLength={60}
        value={values.fullName}
        error={errors.fullName}
        onChange={(e) => onChange({ ...values, fullName: e.target.value })}
      />
      <TextField
        id="welcome-class"
        label="Lớp"
        icon={<GraduationCap className="size-5" strokeWidth={2.5} />}
        placeholder="Ví dụ: 4/14"
        autoComplete="off"
        maxLength={20}
        value={values.className}
        error={errors.className}
        onChange={(e) => onChange({ ...values, className: e.target.value })}
      />
      {errors.form && (
        <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-base font-semibold text-danger">
          {errors.form}
        </p>
      )}
      <Button
        type="submit"
        variant="adventure"
        size="lg"
        loading={pending}
        loadingLabel="Đang chuẩn bị hành trình…"
        icon={<Play className="size-6 fill-current" aria-hidden="true" />}
        className="mt-1 w-full rounded-pill px-4 text-[clamp(1.1rem,4.6vw,1.375rem)] whitespace-nowrap"
      >
        BẮT ĐẦU HÀNH TRÌNH
      </Button>
    </form>
  );
}
