export type StageId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

export const STAGE_IDS: readonly StageId[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

export interface StageInfo {
  id: StageId;
  slug: string;
  /** Tên chặng, giữ nguyên theo mục XIV.1 của requirement/prompt.md. */
  name: string;
  /** Tên viết thường để hiển thị trên bản đồ và các nhãn nhỏ. */
  displayName: string;
  /** Biến CSS màu nhấn, khai báo trong src/styles/tokens.css. */
  accentToken: `--color-stage-${StageId}`;
  /** Danh hiệu nhận được khi hoàn thành chặng. */
  badgeTitle: string;
  intro: string;
  /** Tâm công trình chính của vùng đất trên map/world.webp, tính theo % chiều rộng/chiều cao (docs/brand/assets.md). */
  mapPosition: { x: number; y: number };
  /** Chặng đã có nội dung câu hỏi để chơi trong bản demo. */
  available: boolean;
}

export const STAGES: readonly StageInfo[] = [
  {
    id: 1,
    slug: 'vung-dat-so-tu-nhien',
    name: 'VÙNG ĐẤT SỐ TỰ NHIÊN',
    displayName: 'Vùng đất Số tự nhiên',
    accentToken: '--color-stage-1',
    badgeTitle: 'NHÀ KHÁM PHÁ VÙNG ĐẤT SỐ TỰ NHIÊN',
    intro: 'Chào mừng em đến thung lũng xanh và lâu đài số học! Hãy cùng làm quen với các số tự nhiên nhé.',
    mapPosition: { x: 13, y: 68 },
    available: true,
  },
  {
    id: 2,
    slug: 'goc-ky-dieu',
    name: 'GÓC KỲ DIỆU',
    displayName: 'Góc kỳ diệu',
    accentToken: '--color-stage-2',
    badgeTitle: 'NHÀ THÁM HIỂM GÓC HỌC',
    intro: 'Thành phố của những tia sáng đang chờ em. Hãy nhận biết và đo các góc thật chính xác!',
    mapPosition: { x: 52, y: 69 },
    available: true,
  },
  {
    id: 3,
    slug: 'nhung-con-so-khong-lo',
    name: 'NHỮNG CON SỐ KHỔNG LỒ',
    displayName: 'Những con số khổng lồ',
    accentToken: '--color-stage-3',
    badgeTitle: 'NHÀ CHINH PHỤC NHỮNG CON SỐ KHỔNG LỒ',
    intro: 'Trước mặt em là đế chế của những con số hàng triệu. Đọc, viết và so sánh số lớn thôi nào!',
    mapPosition: { x: 82, y: 68 },
    available: true,
  },
  {
    id: 4,
    slug: 'xu-so-do-luong',
    name: 'XỨ SỞ ĐO LƯỜNG',
    displayName: 'Xứ sở đo lường',
    accentToken: '--color-stage-4',
    badgeTitle: 'NHÀ CHINH PHỤC ĐẠI LƯỢNG',
    intro: 'Thước kẻ, cân và đồng hồ khổng lồ đang chờ em. Hãy đổi đơn vị đo thật khéo nhé!',
    mapPosition: { x: 88, y: 42 },
    available: false,
  },
  {
    id: 5,
    slug: 'phao-dai-cong-tru',
    name: 'PHÁO ĐÀI CỘNG TRỪ',
    displayName: 'Pháo đài cộng trừ',
    accentToken: '--color-stage-5',
    badgeTitle: 'CHIẾN BINH PHÉP TÍNH',
    intro: 'Cổng thành mang dấu cộng và dấu trừ chỉ mở cho những chiến binh tính toán nhanh và đúng.',
    mapPosition: { x: 76, y: 19 },
    available: false,
  },
  {
    id: 6,
    slug: 'me-cung-hinh-hoc',
    name: 'MÊ CUNG HÌNH HỌC',
    displayName: 'Mê cung hình học',
    accentToken: '--color-stage-6',
    badgeTitle: 'NHÀ THÁM HIỂM HÌNH HỌC',
    intro: 'Khu rừng bí ẩn có những lối đi hình học. Hãy nhận ra các hình để tìm đường ra!',
    mapPosition: { x: 67, y: 42 },
    available: false,
  },
  {
    id: 7,
    slug: 'dau-truong-tri-tue',
    name: 'ĐẤU TRƯỜNG TRÍ TUỆ',
    displayName: 'Đấu trường trí tuệ',
    accentToken: '--color-stage-7',
    badgeTitle: 'NHÀ VÔ ĐỊCH ĐẤU TRƯỜNG TRÍ TUỆ',
    intro: 'Khán đài đã kín chỗ! Vận dụng mọi điều em đã học để giành cúp vàng.',
    mapPosition: { x: 50, y: 43 },
    available: false,
  },
  {
    id: 8,
    slug: 'vuong-quoc-nhan-chia',
    name: 'VƯƠNG QUỐC NHÂN CHIA',
    displayName: 'Vương quốc nhân chia',
    accentToken: '--color-stage-8',
    badgeTitle: 'BẬC THẦY NHÂN CHIA',
    intro: 'Kho báu của vương quốc cần được chia đều. Phép nhân và phép chia sẽ giúp em!',
    mapPosition: { x: 16, y: 45 },
    available: false,
  },
  {
    id: 9,
    slug: 'thong-ke-va-xac-suat',
    name: 'THỐNG KÊ VÀ XÁC SUẤT',
    displayName: 'Thống kê và Xác suất',
    accentToken: '--color-stage-9',
    badgeTitle: 'NHÀ THÁM HIỂM DỮ LIỆU',
    intro: 'Đọc biểu đồ ở Thành phố Thống kê rồi dự đoán sự kiện trên Đảo Xác Suất nào!',
    mapPosition: { x: 35, y: 38 },
    available: false,
  },
  {
    id: 10,
    slug: 'dao-phan-so',
    name: 'ĐẢO PHÂN SỐ',
    displayName: 'Đảo phân số',
    accentToken: '--color-stage-10',
    badgeTitle: 'NHÀ THÁM HIỂM ĐẢO PHÂN SỐ',
    intro: 'Hòn đảo giữa đại dương đầy những chiếc bánh chia phần. Cùng khám phá phân số nhé!',
    mapPosition: { x: 20, y: 23 },
    available: false,
  },
  {
    id: 11,
    slug: 'dinh-cao-toan-hoc',
    name: 'ĐỈNH CAO TOÁN HỌC',
    displayName: 'Đỉnh cao Toán học',
    accentToken: '--color-stage-11',
    badgeTitle: 'NHÀ VÔ ĐỊCH TOÁN HỌC',
    intro: 'Đỉnh núi vinh quang ở ngay trước mắt. Chinh phục chặng cuối để trở thành nhà vô địch!',
    mapPosition: { x: 50, y: 14 },
    available: false,
  },
];

export function getStage(id: number): StageInfo | undefined {
  return STAGES.find((stage) => stage.id === id);
}

export function isStageId(value: number): value is StageId {
  return Number.isInteger(value) && value >= 1 && value <= 11;
}
