import type { HTMLAttributes } from 'react';
import { cx } from './cx';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'article' | 'li';
  tone?: 'default' | 'reward' | 'explore' | 'magic';
}

const toneClass: Record<NonNullable<CardProps['tone']>, string> = {
  default: 'bg-surface-raised border-border',
  reward: 'bg-reward-soft border-reward',
  explore: 'bg-explore-soft border-explore',
  magic: 'bg-magic border-magic-strong',
};

export function Card({ as: Tag = 'div', tone = 'default', className, ...rest }: CardProps) {
  return (
    <Tag
      className={cx('rounded-xl border-2 p-5 text-ink shadow-card', toneClass[tone], className)}
      {...rest}
    />
  );
}

export function CardTitle({ className, ...rest }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cx('font-display text-xl font-bold', className)} {...rest} />;
}
