import { cx } from '../../components/ui';

export function GameLogo({ className }: { className?: string }) {
  return (
    <div className={cx('flex flex-col items-center', className)}>
      <h1 className="text-center font-display font-extrabold leading-[0.85] tracking-wide">
        <span className="text-logo block text-[clamp(3rem,10vw,5rem)]">MATH</span>
        <span className="text-logo block text-[clamp(2.4rem,8.4vw,4.25rem)]">ADVENTURE</span>
        <span className="sr-only"> – Hành trình chinh phục Toán học lớp 4</span>
      </h1>
      <div
        aria-hidden="true"
        className="bg-wood-board -mt-1 w-[min(25rem,92vw)] px-[13%] pt-[4.5%] pb-[5%] text-center drop-shadow-md"
      >
        <p className="font-display text-[clamp(1rem,3.6vw,1.35rem)] leading-tight font-extrabold text-wood-ink text-shadow-soft">
          HÀNH TRÌNH CHINH PHỤC
          <br />
          TOÁN HỌC LỚP 4
        </p>
      </div>
    </div>
  );
}
