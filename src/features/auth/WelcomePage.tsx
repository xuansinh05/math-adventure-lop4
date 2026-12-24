import { useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { GameLogo } from './GameLogo';
import { IdentifyForm } from './IdentifyForm';
import { NewPinStep } from './NewPinStep';
import { PinStep } from './PinStep';
import { ME_QUERY_KEY, useIdentify, useLogin, useMe, useRegister, type IdentityInput } from './use-student-auth';

type Step =
  | { kind: 'identify' }
  | { kind: 'pin'; fullName: string; className: string }
  | { kind: 'new-pin'; fullName: string; pin: string };

const STEP_TITLE: Record<Step['kind'], string> = {
  identify: 'CHÀO MỪNG NHÀ THÁM HIỂM NHÍ!',
  pin: 'MỪNG EM QUAY LẠI!',
  'new-pin': 'MÃ THÁM HIỂM CỦA EM',
};

export function WelcomePage() {
  const me = useMe();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const identify = useIdentify();
  const register = useRegister();
  const login = useLogin();
  const [values, setValues] = useState<IdentityInput>({ fullName: '', className: '' });
  const [step, setStep] = useState<Step>({ kind: 'identify' });

  if (me.data && step.kind === 'identify') return <Navigate to="/ban-do" replace />;

  async function createProfile(input: IdentityInput) {
    const created = await register.mutateAsync(input);
    setStep({ kind: 'new-pin', fullName: created.student.fullName, pin: created.pin });
  }

  async function handleIdentify(input: IdentityInput) {
    const result = await identify.mutateAsync(input);
    if (result.status === 'new') await createProfile(input);
    else setStep({ kind: 'pin', fullName: result.fullName, className: result.className });
  }

  async function enterMap() {
    await queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
    navigate('/ban-do', { replace: true });
  }

  return (
    <div className="relative min-h-dvh overflow-hidden bg-primary-soft">
      <picture>
        <source media="(max-width: 768px)" srcSet="/assets/welcome/bg-sm.webp" />
        <img
          src="/assets/welcome/bg.webp"
          alt=""
          fetchPriority="high"
          className="absolute inset-0 size-full object-cover object-[22%_center]"
        />
      </picture>
      <div aria-hidden="true" className="absolute inset-0 bg-ink/15 min-[769px]:bg-transparent" />

      <main className="relative z-10 flex min-h-dvh flex-col items-center justify-center gap-3 px-3 pt-6 pb-16 min-[769px]:items-end min-[769px]:pr-[5%] xl:pr-[9%]">
        <div className="flex w-full max-w-[31rem] flex-col items-center gap-3">
          <motion.div initial={{ y: -24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5 }}>
            <GameLogo />
          </motion.div>

          <motion.section
            aria-labelledby="welcome-title"
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="w-full rounded-xl border-4 border-wood-light bg-parchment/95 p-5 shadow-raised ring-2 ring-parchment sm:p-7"
          >
            <h2
              id="welcome-title"
              className="text-center font-display text-[clamp(1.35rem,5vw,1.9rem)] leading-tight font-extrabold text-balance text-challenge-strong"
            >
              {STEP_TITLE[step.kind]}
            </h2>
            {step.kind === 'identify' && (
              <p className="mt-1 mb-4 text-center text-base text-ink-muted sm:text-lg">
                Cùng khám phá 11 vùng đất Toán học, giải thử thách và sưu tầm huy hiệu nhé!
              </p>
            )}
            <AnimatePresence mode="wait">
              <motion.div
                key={step.kind}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.2 }}
                className={step.kind === 'identify' ? '' : 'mt-4'}
              >
                {step.kind === 'identify' && (
                  <IdentifyForm values={values} onChange={setValues} onSubmit={handleIdentify} />
                )}
                {step.kind === 'pin' && (
                  <PinStep
                    fullName={step.fullName}
                    className={step.className}
                    onLogin={async (pin) => {
                      await login.mutateAsync({ ...values, pin });
                      navigate('/ban-do', { replace: true });
                    }}
                    onNewProfile={() => createProfile(values)}
                    onBack={() => setStep({ kind: 'identify' })}
                  />
                )}
                {step.kind === 'new-pin' && <NewPinStep fullName={step.fullName} pin={step.pin} onConfirm={enterMap} />}
              </motion.div>
            </AnimatePresence>
          </motion.section>
        </div>
      </main>

      <Link
        to="/giao-vien"
        className="absolute right-3 bottom-3 z-10 inline-flex min-h-11 items-center rounded-pill bg-surface/85 px-4 text-base font-semibold text-ink-muted shadow-card hover:bg-surface hover:text-ink"
      >
        Dành cho giáo viên
      </Link>
    </div>
  );
}
