import { BookOpen, CircleHelp, House, Map, Trophy, type LucideIcon } from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  /** Nhãn ngắn cho thanh dưới đáy trên điện thoại. */
  shortLabel: string;
  icon: LucideIcon;
  /** Lớp màu nền của vòng tròn biểu tượng. */
  tone: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/trang-chu', label: 'Trang chủ', shortLabel: 'Trang chủ', icon: House, tone: 'bg-primary' },
  { to: '/ban-do', label: 'Bản đồ hành trình', shortLabel: 'Bản đồ', icon: Map, tone: 'bg-explore' },
  { to: '/on-luyen', label: 'Ôn luyện kiến thức', shortLabel: 'Ôn luyện', icon: BookOpen, tone: 'bg-magic-ink' },
  { to: '/thanh-tich', label: 'Bảng thành tích', shortLabel: 'Thành tích', icon: Trophy, tone: 'bg-reward-strong' },
  { to: '/huong-dan', label: 'Hướng dẫn sử dụng', shortLabel: 'Hướng dẫn', icon: CircleHelp, tone: 'bg-challenge' },
];
