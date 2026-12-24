import { Trophy } from 'lucide-react';
import { getBadge } from '../../../shared/rules/badges';
import { PagePlaceholder } from '../../app/PagePlaceholder';
import { useMe } from '../auth/use-student-auth';

export function AchievementsPage() {
  const { data: me } = useMe();
  if (!me) return null;

  return (
    <PagePlaceholder
      title="BẢNG THÀNH TÍCH"
      icon={Trophy}
      tone="bg-reward-strong"
      description={`Em đã có ${me.xp.toLocaleString('vi-VN')} XP, ${me.stars} sao và hoàn thành ${me.completedCount}/11 chặng. Phòng Kho báu sắp mở cửa!`}
    >
      {me.badges.length > 0 && (
        <ul aria-label="Huy hiệu đã đạt" className="flex flex-wrap justify-center gap-2">
          {me.badges.map((badge) => (
            <li key={badge.id} className="rounded-pill border-2 border-reward-strong bg-reward-soft px-4 py-1 font-bold text-ink">
              {getBadge(badge.id)?.title ?? badge.id}
            </li>
          ))}
        </ul>
      )}
    </PagePlaceholder>
  );
}
