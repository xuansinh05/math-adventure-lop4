import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

interface PagePlaceholderProps {
  title: string;
  icon: LucideIcon;
  tone: string;
  description: string;
  children?: ReactNode;
}

/** Trang tạm cho các mục sẽ hoàn thiện sau, vẫn giữ đúng phong cách. */
export function PagePlaceholder({ title, icon: Icon, tone, description, children }: PagePlaceholderProps) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5 p-4 sm:p-6">
      <div className="bg-wood-board mx-auto w-full max-w-[32rem] px-[12%] pt-[5%] pb-[5.5%] text-center drop-shadow-md">
        <h1 className="font-display text-[clamp(1.4rem,4.5vw,2rem)] leading-tight font-extrabold text-wood-ink text-shadow-soft">
          {title}
        </h1>
      </div>
      <section className="flex flex-col items-center gap-4 rounded-xl border-4 border-wood-light bg-parchment p-6 text-center shadow-raised">
        <span
          aria-hidden="true"
          className={`flex size-20 items-center justify-center rounded-pill border-4 border-on-primary text-on-primary shadow-raised ${tone}`}
        >
          <Icon className="size-10" strokeWidth={2.25} />
        </span>
        <p className="max-w-xl text-lg text-ink">{description}</p>
        {children}
        <Link
          to="/ban-do"
          className="inline-flex min-h-12 items-center rounded-pill bg-explore px-6 font-display text-lg font-bold text-on-explore shadow-button hover:bg-explore-strong"
        >
          Về Bản đồ hành trình
        </Link>
      </section>
    </div>
  );
}
