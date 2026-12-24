import { Swords } from 'lucide-react';
import { useParams } from 'react-router';
import { PagePlaceholder } from '../../app/PagePlaceholder';

/** Tạm thời: màn hình làm bài (D8) sẽ thay trang này, gọi POST /api/stages/:id/attempts. */
export function QuizPlaceholderPage() {
  const { id } = useParams();
  return (
    <PagePlaceholder
      title={`THỬ THÁCH CHẶNG ${id ?? ''}`}
      icon={Swords}
      tone="bg-challenge"
      description="Màn hình làm bài đang được hoàn thiện. Em quay lại sau ít phút nhé!"
    />
  );
}
