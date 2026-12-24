import { CircleHelp } from 'lucide-react';
import { PagePlaceholder } from '../../app/PagePlaceholder';

const STEPS = [
  'Nhập họ tên và lớp, ghi nhớ Mã thám hiểm 4 số.',
  'Mở Bản đồ hành trình và chọn chặng đang phát sáng.',
  'Trả lời 30 câu hỏi, bấm Kiểm tra sau mỗi câu.',
  'Đúng từ 20 câu trở lên để mở khóa chặng tiếp theo.',
  'Sưu tầm sao, XP và huy hiệu trong Bảng thành tích.',
];

export function GuidePage() {
  return (
    <PagePlaceholder
      title="HƯỚNG DẪN SỬ DỤNG"
      icon={CircleHelp}
      tone="bg-challenge"
      description="Hướng dẫn chi tiết kèm hình ảnh sắp ra mắt. Trong lúc chờ, đây là các bước chính:"
    >
      <ol className="flex w-full max-w-xl list-none flex-col gap-2 text-left">
        {STEPS.map((step, i) => (
          <li key={step} className="flex items-start gap-3 rounded-lg bg-surface-raised p-3 text-lg text-ink shadow-card">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-primary font-display font-bold text-on-primary">
              {i + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
    </PagePlaceholder>
  );
}
