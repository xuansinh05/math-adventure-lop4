# Spec: MATH ADVENTURE – Hành trình chinh phục Toán học lớp 4 — V1

Trạng thái: **đã duyệt (bản 2, 24/12/2026)**. Kế hoạch: `tasks/plan.md`, công việc: `tasks/todo.md`.
Nguồn: `docs/intent/math-adventure.md` (ý định đã xác nhận), `requirement/prompt.md` (bản yêu cầu gốc).
Khi spec và yêu cầu gốc mâu thuẫn, **spec này được ưu tiên** vì nó phản ánh các quyết định đã chốt trong buổi phỏng vấn.

---

## 1. Mục tiêu

Xây một website học Toán lớp 4 dạng trò chơi phiêu lưu, chạy thật trên Netlify, để **dự thi/trình diễn** trong 3–6 tuần. Giám khảo tự mở link, nhập tên là chơi được, và đăng nhập tài khoản giáo viên demo để xem phần quản lý.

**Người dùng:**

| Vai trò | Quy mô | Việc chính |
|---|---|---|
| Học sinh lớp 4 | 1–3 lớp, dưới 150 em | Chơi 11 chặng, ôn luyện, xem thành tích |
| Giáo viên | 1–2 người | Theo dõi tiến độ, mở khóa, đặt lại mã, ẩn/hiện câu hỏi |
| Giám khảo | Vài người | Vào như học sinh mới và như giáo viên demo |

**Ưu tiên:** Trải nghiệm học sinh phải hoàn thiện và mượt từ đầu đến cuối. Phía giáo viên chỉ cần đủ để chứng minh, chưa cần đầy đủ.

### 1.1. Bản đồ các khối chức năng

| Mã khối | Trách nhiệm | Phụ thuộc |
|---|---|---|
| `brand-assets` | Logo, bảng màu, font, bộ biểu tượng, hai nhân vật, bản đồ, ảnh 11 vùng đất, ảnh Kho báu | — |
| `content` | Chuyển 330 câu thử thách và 73 bài ôn luyện sang dữ liệu có cấu trúc, kèm kiểm tra tự động | — |
| `identity` | Hồ sơ học sinh, Mã thám hiểm, phiên đăng nhập; đăng nhập giáo viên | — |
| `adventure` | Bản đồ, giới thiệu chặng, làm bài, chấm điểm phía máy chủ, kết quả, mở khóa | identity, content, brand-assets |
| `question-kit` | Giao diện cho các dạng câu hỏi (dùng chung cho Thử thách và Ôn luyện) | content |
| `rewards` | XP, sao, huy hiệu (gồm 11 danh hiệu chặng), Trang chủ, Bảng thành tích kèm Kho báu | adventure |
| `review` | Khu vực Ôn luyện kiến thức | identity, content, question-kit |
| `guide` | Hướng dẫn sử dụng | brand-assets |
| `teacher` | Dashboard, học sinh, mở khóa, đặt lại mã, ẩn/hiện câu hỏi | identity, adventure |
| `ops` | Deploy Netlify, giữ cơ sở dữ liệu luôn thức, dữ liệu demo | tất cả |

Thứ tự xây dựng: `brand-assets` và `content` chạy song song với `identity` → `question-kit` → `adventure` → `rewards` → `review`, `guide` → `teacher` → `ops`.

Dự án nhỏ nên tất cả các khối nằm chung trong spec này. Mỗi khối có một mục riêng ở phần 9.

---

## 2. Công nghệ

| Lớp | Lựa chọn | Lý do |
|---|---|---|
| Giao diện | **React 19 + TypeScript (strict) + Vite** | SPA nhẹ, build nhanh, deploy tĩnh lên Netlify |
| Định tuyến | React Router | Mỗi màn hình có URL riêng, nút Back hoạt động |
| CSS | Tailwind CSS v4 với design token (biến CSS) | Thống nhất khoảng cách, màu, bo góc |
| Hiệu ứng | Motion (Framer Motion) | Chuyển cảnh, ngôi sao, phát sáng; tôn trọng `prefers-reduced-motion` |
| Kéo thả | dnd-kit | Hỗ trợ cảm ứng và bàn phím |
| Biểu đồ (giáo viên) | Recharts (phong cách phẳng, gọn, đúng chất dashboard) | Biểu đồ tròn, đường, cột như `teacher_dashboard.jpg` |
| Công thức (Ôn luyện) | KaTeX | Tài liệu ôn luyện viết bằng LaTeX (`$...$`) |
| Dữ liệu từ máy chủ | TanStack Query | Bộ nhớ đệm, trạng thái tải, thử lại |
| API | **Netlify Functions**, một function duy nhất chạy **Hono** làm bộ định tuyến `/api/*` | Ít khởi động nguội, dễ kiểm thử |
| Cơ sở dữ liệu | **Supabase Postgres** (gói miễn phí) | Có giao diện quản trị, sao lưu, Auth cho giáo viên |
| Đăng nhập giáo viên | Supabase Auth (email và mật khẩu) | Không tự viết phần mật khẩu |
| Phiên học sinh | JWT tự ký (thư viện `jose`), lưu trong cookie httpOnly | Học sinh không có email |
| Kiểm tra dữ liệu | Zod | Dùng chung cho nội dung, API và biểu mẫu |
| Font | Baloo 2 (tiêu đề), Nunito (nội dung), tự host qua `@fontsource` | Hỗ trợ đầy đủ dấu tiếng Việt |
| Hình ảnh trang trí | Ảnh do AI tạo, xuất WebP (bản đồ, vùng đất, nhân vật, khung gỗ, cuộn giấy) | Tạo phong cách 3D hoạt hình như ảnh mẫu |
| Hình minh họa toán học | **SVG vẽ bằng code** trên nền **visx** (`@visx/shape`, `@visx/gradient`, `@visx/group`, `@visx/scale`), áp một **bộ phong cách "3D hoạt hình"** dùng chung | Số liệu, góc, phân số luôn chính xác; nhìn giống ảnh AI |
| Đồ vật đếm được trong câu hỏi | **Microsoft Fluent Emoji 3D** (giấy phép MIT): xúc xắc, đồng xu, bóng, bánh, quả táo, đồng hồ, cân… | Có sẵn, cùng phong cách 3D hoạt hình, miễn phí |

**Nguyên tắc bảo mật dữ liệu:** Trình duyệt **không bao giờ** truy cập trực tiếp Supabase để đọc ghi dữ liệu học tập. Mọi thao tác đi qua `/api/*`, dùng secret key nằm ở phía máy chủ. Bật Row Level Security và chặn toàn bộ truy cập từ khóa công khai.

---

## 3. Lệnh

```
Cài đặt:          npm install
Chạy local:       npm run dev            # netlify dev: Vite + Functions tại http://localhost:8888
Kiểm tra kiểu:    npm run typecheck      # tsc --noEmit
Lint:             npm run lint           # eslint .
Unit test:        npm test               # vitest run
Test E2E:         npm run test:e2e       # playwright test
Kiểm tra nội dung: npm run content:check  # đủ 330 câu, đúng cơ cấu, đáp án chấm đúng
Nạp dữ liệu:      npm run db:seed        # đưa câu hỏi + tài khoản demo vào Supabase
Migration:        npm run db:migrate     # supabase db push
Build:            npm run build          # tsc + vite build
Deploy thử:       netlify deploy         # bản xem trước
Deploy chính:     netlify deploy --prod
```

---

## 4. Cấu trúc thư mục

```
docs/intent/              → Bản ý định đã xác nhận
spec/                     → Spec này
requirement/              → Tài liệu gốc của người dùng (chỉ đọc, không sửa)
content/
  stages/stage-01.json … stage-11.json   → 30 câu/chặng, có đáp án (chỉ máy chủ dùng)
  review/topic-01.json … topic-13.json   → 73 bài ôn luyện
  schema.ts               → Schema Zod cho nội dung
scripts/
  extract-docx.ts         → Trích văn bản từ .docx để chuyển đổi
  check-content.ts        → Kiểm tra nội dung
  seed.ts                 → Nạp dữ liệu vào Supabase
shared/                   → Code dùng chung cho client và server (kiểu dữ liệu, hằng số chặng, quy tắc sao/XP)
  grading/                → Hàm chấm cho từng dạng câu hỏi (máy chủ dùng cho Thử thách, client dùng cho Ôn luyện)
netlify/functions/api.ts  → Điểm vào Hono
server/                   → Route, truy vấn cơ sở dữ liệu, phiên đăng nhập
src/
  app/                    → Router, layout học sinh, layout giáo viên
  components/ui/          → Button, Card, Dialog, ProgressBar, Toast… theo design token
  features/
    auth/                 → Màn hình chào mừng, Mã thám hiểm
    home/                 → Trang chủ
    map/                  → Bản đồ 11 chặng
    stage/                → Giới thiệu chặng, làm bài, kết quả
    questions/            → Một thư mục cho mỗi dạng câu hỏi
    achievements/         → Bảng thành tích và Kho báu
    review/               → Ôn luyện kiến thức
    guide/                → Hướng dẫn sử dụng
    teacher/              → Khu vực giáo viên
  figures/                → Thành phần SVG: Angle, BarChart, Fraction, Shape, Clock, Ruler…
  styles/tokens.css       → Design token
public/assets/            → Ảnh WebP (bản đồ, vùng đất, nhân vật, huy hiệu)
supabase/migrations/      → SQL migration
e2e/                      → Test Playwright
```

---

## 5. Phong cách code

- TypeScript strict, không dùng `any`. Chỉ dùng named export.
- Component viết theo PascalCase, mỗi file một component chính, dưới 200 dòng.
- Hook và tiện ích viết theo camelCase. Tên file không phải component viết kebab-case.
- Chỉ dùng màu, khoảng cách, bo góc từ token, không viết mã hex trực tiếp trong component.
- Toàn bộ chữ trên giao diện viết bằng tiếng Việt. Tên biến, tên hàm viết bằng tiếng Anh.
- Comment chỉ dùng để nêu ràng buộc mà code không tự thể hiện được.

Ví dụ:

```ts
// shared/grading/ordering.ts
import type { OrderingQuestion, OrderingResponse } from '../types';

export function gradeOrdering(q: OrderingQuestion, r: OrderingResponse): boolean {
  return r.order.length === q.answer.order.length
    && r.order.every((id, i) => id === q.answer.order[i]);
}
```

```tsx
// src/features/questions/ordering/OrderingQuestion.tsx
export function OrderingQuestion({ question, disabled, onChange }: OrderingQuestionProps) {
  const [items, setItems] = useState(question.items);
  return (
    <SortableList
      items={items}
      disabled={disabled}
      label="Kéo các thẻ để sắp xếp"
      onReorder={(next) => { setItems(next); onChange({ order: next.map((i) => i.id) }); }}
    />
  );
}
```

---

## 6. Chiến lược kiểm thử

| Mức | Công cụ | Phạm vi | Yêu cầu |
|---|---|---|---|
| Unit | Vitest | Hàm chấm của từng dạng câu hỏi; quy tắc sao, XP, mở khóa, huy hiệu; chuẩn hóa họ tên/lớp | Phủ 100% nhánh của `shared/grading` và `shared/rules` |
| Nội dung | Vitest (`content:check`) | Với **mỗi câu trong 330 câu**: đúng schema; nộp đáp án đúng thì chấm Đúng; nộp một đáp án sai thì chấm Sai; có lời giải thích. Với Ôn luyện: đủ 13 chủ đề, 73 bài, mọi bài tập đều có đáp án và hướng dẫn | Bắt buộc pass |
| API | Vitest + Hono test client, dùng một Supabase project riêng cho test | Đăng nhập, Mã thám hiểm, khóa khi nhập sai mã, làm bài, kết thúc lượt, mở khóa, phân quyền giáo viên | Bắt buộc pass |
| E2E | Playwright (Chrome desktop, iPhone 13, iPad) | Luồng học sinh đầy đủ; đăng nhập lại; luồng giáo viên chính | Bắt buộc pass trước mỗi lần deploy chính |
| Thủ công | Lighthouse, axe DevTools, đọc lại tiếng Việt | Hiệu năng, tiếp cận, chính tả | Ghi kết quả vào checklist bàn giao |

Không có test nào được bỏ qua hoặc xóa để "cho xanh".

---

## 7. Ranh giới

- **Luôn làm:** chạy typecheck, lint, unit test và `content:check` trước mỗi commit; chấm điểm phía máy chủ; giữ nguyên số liệu và đáp án trong tài liệu của người dùng; báo lại khi phát hiện đáp án gốc có vẻ sai thay vì tự sửa ngầm; dùng git và commit nhỏ.
- **Hỏi trước:** thêm thư viện ngoài danh sách ở mục 2; thay đổi schema cơ sở dữ liệu sau khi đã có dữ liệu thật; sửa nội dung câu hỏi hoặc đáp án gốc; deploy bản chính (`--prod`); đẩy code lên remote.
- **Không bao giờ:** gửi đáp án Thử thách xuống trình duyệt trước khi học sinh trả lời; commit khóa bí mật (secret key, mật khẩu cơ sở dữ liệu, JWT secret); lưu Mã thám hiểm dạng chưa mã hóa; sửa file trong `requirement/`; dùng màu neon; đưa lý thuyết vào bên trong các chặng.

---

## 8. Quy tắc nghiệp vụ

### 8.1. Nhận diện học sinh

- **Chuẩn hóa:** Họ tên được cắt khoảng trắng thừa, viết hoa chữ cái đầu mỗi từ, so khớp không phân biệt hoa thường, **giữ nguyên dấu**. Lớp được chuẩn hóa về dạng `4/14` (chấp nhận `4/14`, `4-14`, `4.14`, `4A`, `4a`).
- **Lần đầu:** Nhập Họ tên và Lớp. Nếu chưa có hồ sơ trùng, hệ thống tạo hồ sơ và hiện **Mã thám hiểm 4 số** ngẫu nhiên, kèm nút "Em đã ghi nhớ". Học sinh phải bấm nút này mới vào được bản đồ.
- **Lần sau:** Nếu đã có hồ sơ trùng Họ tên và Lớp, hệ thống hỏi Mã thám hiểm. Mã đúng thì khôi phục tiến độ.
- **Trùng tên thật:** Màn hình nhập mã có nút "Em là bạn mới, chưa có mã". Bấm vào đó, hệ thống tạo hồ sơ thứ hai với mã khác. Trong cùng một Họ tên và Lớp, mã không bao giờ trùng nhau.
- **Bảo vệ:** Nhập sai mã 5 lần liên tiếp thì hồ sơ bị khóa đăng nhập 5 phút. Mã được lưu dạng băm.
- **Phiên đăng nhập:** Cookie httpOnly, Secure, SameSite=Lax, hiệu lực 30 ngày. Có nút Đăng xuất. Đăng nhập trên thiết bị khác bằng Họ tên, Lớp và mã sẽ thấy cùng tiến độ.
- **Giáo viên** đăng nhập tại `/giao-vien`, tách khỏi màn hình học sinh. Không có chức năng tự đăng ký. Tài khoản được tạo bằng script nạp dữ liệu.

### 8.2. Chặng và lượt làm bài

- Lúc đầu chỉ mở khóa Chặng 1. Mỗi chặng có ba trạng thái: **Đã hoàn thành**, **Đang mở**, **Chưa mở khóa**.
- Mỗi lượt gồm các câu đang hiển thị của chặng, theo thứ tự Nhận biết → Thông hiểu → Vận dụng → Vận dụng cao. Trong mỗi mức, thứ tự câu được giữ nguyên, còn thứ tự phương án được xáo trộn.
- Học sinh nộp từng câu. Máy chủ chấm ngay và trả về đúng/sai, đáp án đúng, lời giải thích. **Không sửa được câu đã nộp.**
- Nếu học sinh thoát giữa chừng, lượt dang dở được lưu. Lần sau vào lại chặng, học sinh chọn **Làm tiếp** hoặc **Làm lại từ đầu** (lượt cũ bị hủy, không tính).
- **Ngưỡng đạt:** số câu đúng ≥ ⌈2/3 × số câu của lượt⌉, tức 20/30 khi không có câu nào bị ẩn. Đạt thì chặng được đánh dấu hoàn thành và chặng tiếp theo được mở khóa.
- Mỗi lượt được tính độc lập, không cộng dồn số câu đúng giữa các lượt. Mọi lượt đều được lưu lịch sử. Làm lại không giới hạn, kể cả chặng đã hoàn thành.
- **Thời gian** = giờ máy chủ lúc kết thúc trừ giờ máy chủ lúc bắt đầu.
- Giáo viên mở khóa thủ công thì chặng chuyển sang "Đang mở", chưa tính là hoàn thành.

### 8.3. Điểm, XP, sao, huy hiệu

- **Điểm mỗi câu** theo tài liệu gốc: Nhận biết 10, Thông hiểu 20, Vận dụng 30, Vận dụng cao 50. Tối đa 740 điểm/chặng, 8 140 điểm cho 11 chặng.
- **Điểm lượt** = tổng điểm các câu trả lời đúng trong lượt đó.
- **Tổng XP** = tổng **điểm lượt cao nhất** của từng chặng. Làm lại chỉ tăng XP khi phá kỷ lục, để tránh "cày" XP. Màn hình kết quả hiện "Kỷ lục mới! +X XP" khi có tăng.
- **Sao mỗi chặng** (lấy lượt tốt nhất): 1 sao khi ≥ 10 câu đúng, 2 sao khi ≥ 20 câu, 3 sao khi ≥ 28 câu. Tối đa 33 sao. Khi có câu bị ẩn, các ngưỡng được quy đổi theo tỷ lệ (⌈1/3⌉, ⌈2/3⌉, ⌈28/30⌉ số câu của lượt).
- **Sao và mở khóa là hai việc riêng:** 1 sao (10 câu) thấp hơn ngưỡng hoàn thành (20 câu). Vì vậy một chặng có thể có 1 sao mà vẫn chưa hoàn thành. Bản đồ và màn hình kết quả phải ghi rõ "Cần 20 câu đúng để mở khóa chặng tiếp theo" khi học sinh có sao nhưng chưa đạt.
- **Huy hiệu V1** (tính ở máy chủ khi kết thúc lượt), gồm hai nhóm:
  - **11 danh hiệu chặng** lấy nguyên từ tài liệu gốc, nhận khi hoàn thành chặng tương ứng: Nhà khám phá vùng đất số tự nhiên, Nhà thám hiểm góc học, Nhà chinh phục những con số khổng lồ, Nhà chinh phục đại lượng, Chiến binh phép tính, Nhà thám hiểm hình học, Nhà vô địch đấu trường trí tuệ, Bậc thầy nhân chia, Nhà thám hiểm dữ liệu, Nhà thám hiểm đảo phân số, Nhà vô địch Toán học.
  - **8 huy hiệu chung** (đề xuất):

| Huy hiệu | Điều kiện |
|---|---|
| Nhà thám hiểm kiên trì | Làm lại một chặng 3 lần |
| Không bỏ cuộc | Đạt một chặng sau ít nhất một lượt chưa đạt |
| Ngôi sao sáng | Đạt 3 sao ở một chặng |
| Hoàn hảo | Đúng 30/30 trong một lượt |
| Nửa chặng đường | Hoàn thành 6 chặng |
| Thợ săn sao | Có tổng cộng 20 sao |
| Mọt sách Toán học | Đánh dấu "đã ôn" 10 bài trong Ôn luyện |
| Nhà thám hiểm toàn năng | Hoàn thành cả 11 chặng |

### 8.4. Ôn luyện kiến thức

- Mở cho mọi học sinh ngay từ đầu, độc lập với Thử thách.
- Bài tập được chấm ngay trên trình duyệt (không có tính cạnh tranh). Đáp án và hướng dẫn chỉ hiện sau khi trả lời. Có nút "Làm lại".
- Học sinh tự bấm **"Đã ôn xong bài này"**, và trạng thái này được lưu lên máy chủ. Không tính XP, không ảnh hưởng mở khóa.

---

## 9. Yêu cầu chi tiết theo khối

### 9.1. `brand-assets`

- **Bảng màu (token):** xanh dương chính `--color-primary`, xanh lá `--color-explore`, vàng `--color-reward`, cam `--color-challenge`, tím pastel `--color-magic`, nền kem `--color-surface`. Mỗi chặng có thêm một màu nhấn riêng theo yêu cầu gốc. Mọi cặp chữ/nền đạt độ tương phản ≥ 4.5:1.
- **Logo** MATH ADVENTURE (bản đầy đủ và bản thu gọn cho thanh điều hướng).
- **Hai nhân vật:** tạo **bảng tham chiếu nhân vật** trước (mặt trước, mặt nghiêng, màu sắc cố định), rồi dùng bảng này làm tham chiếu cho mọi tư thế: chào mừng, chỉ tay, cổ vũ, suy nghĩ, ăn mừng, an ủi, đứng trên đỉnh núi. Người dùng duyệt bảng tham chiếu trước khi tạo các tư thế khác.
- **Bản đồ:** một ảnh isometric lớn, bố cục giống `main.jpg`, **không có chữ trên ảnh**. Tên chặng, số thứ tự, sao, ổ khóa là các lớp giao diện đặt lên ảnh, nên luôn rõ nét và đúng tiếng Việt.
- **11 ảnh vùng đất** theo mô tả ở mục VI.2 của yêu cầu gốc, dùng cho màn hình giới thiệu chặng.
- **Khung giao diện kiểu trò chơi** do AI tạo: tấm gỗ cho tiêu đề, cuộn giấy da cho đề bài, thẻ giấy cho phương án, rương báu, theo phong cách `question_card.jpg`.
- Ảnh nền chào mừng, phòng Kho báu, 19 biểu tượng huy hiệu (11 danh hiệu chặng và 8 huy hiệu chung), bộ biểu tượng điều hướng cùng phong cách.
- **Dung lượng:** ảnh bản đồ ≤ 400 KB (WebP), mỗi ảnh vùng đất ≤ 200 KB. Có sẵn bản cho màn hình nhỏ.

### 9.2. `content`

- Chuyển 11 file `.docx` thành `content/stages/stage-NN.json` theo schema chung. Mỗi câu gồm: `id` (ví dụ `s01-q07`), mức độ, điểm, dạng câu hỏi, đề bài, dữ liệu hình minh họa, đáp án, lời giải thích, kiến thức, bài SGK.
- 11 file đang dùng **nhiều định dạng khác nhau** (có file ghi "Hình thức", có file ghi "Tương tác", Chặng 7 không có thông tin phụ). Tất cả được quy về một schema.
- **Khoảng 320/330 câu chưa có lời giải thích** (chỉ Chặng 2 và Chặng 10 có vài câu ghi "Giải thích hệ thống"). Trợ lý soạn lời giải thích ngắn gọn, phù hợp học sinh lớp 4, đánh dấu `explanationSource: "draft"`. Người dùng duyệt (xem mục 12).
- Các câu ghi "Hình ảnh: Có" được minh họa bằng **thành phần SVG vẽ bằng code** (góc, thước đo góc, biểu đồ cột, phân số, bánh chia phần, hình phẳng, đường thẳng vuông góc/song song, đồng hồ, thước, cân, bình đo), kèm biểu tượng **Fluent Emoji 3D** cho đồ vật. Không dùng ảnh AI cho hình toán học, vì ảnh AI không đảm bảo đúng số liệu.
- **Bộ phong cách "3D hoạt hình" cho SVG** (`src/figures/style.ts`), để hình vẽ bằng code trông giống ảnh AI:
  - Tô màu bằng gradient tuyến tính từ sáng (trên) xuống đậm (dưới), thay cho màu phẳng.
  - Có vệt sáng bóng (highlight) ở mép trên mỗi khối.
  - Viền đậm 2–3px, màu sẫm hơn màu tô, nét bo tròn.
  - Bóng đổ mềm phía dưới (SVG filter `feDropShadow`).
  - Khối có độ dày: cột biểu đồ, thẻ số và mảnh phân số có mặt bên tối hơn để tạo chiều sâu (giả isometric).
  - Dùng đúng bảng màu và màu nhấn của chặng.
- Hình được đặt trên **khung trang trí do AI tạo** (tấm gỗ, cuộn giấy da, thẻ giấy) giống `question_card.jpg`. Khung dùng kỹ thuật co giãn 9 phần (CSS `border-image`) để vừa mọi kích thước.
- Lời giải thích do trợ lý soạn được **dùng luôn như bản chính thức** (người dùng đã chấp nhận). Vẫn giữ trường `explanationSource: "draft"` để giáo viên biết câu nào có thể rà soát sau.
- Chuyển `tong-hop-toan-4-kntt-73-bai.md` thành `content/review/topic-NN.json`: 13 chủ đề, 73 bài. Kiến thức trọng tâm giữ nguyên. Bài tập chuyển sang dạng làm được trên máy, giữ nguyên số liệu và đáp án gốc. Phương án nhiễu do trợ lý soạn.
- Đáp án gốc có vẻ sai thì **không tự sửa**, mà ghi vào `content/ISSUES.md` để người dùng quyết định.

### 9.3. `question-kit`: các dạng câu hỏi

| Mã dạng | Ứng với yêu cầu gốc | Thao tác | Cách chấm |
|---|---|---|---|
| `single_choice` | Chọn một đáp án, chọn hình | Bấm một phương án | Trùng phương án đúng |
| `multi_choice` | Chọn nhiều đáp án | Bấm nhiều phương án | Trùng đúng tập phương án |
| `numeric` | Điền số, điền kết quả từng bước, điền thành phần của số, hoàn thành dãy số | Một hoặc nhiều ô nhập số (bàn phím số trên điện thoại) | Mọi ô đúng; bỏ qua dấu cách phân cách hàng nghìn |
| `true_false` | Đúng – sai | Mỗi phát biểu chọn Đúng/Sai | Mọi phát biểu đúng |
| `matching` | Nối, nối tình huống với phép tính | Bấm cột trái rồi bấm cột phải (có đường nối); hoặc kéo | Mọi cặp đúng |
| `classify` | Kéo thả, phân loại | Kéo thẻ vào nhóm, hoặc bấm thẻ rồi bấm nhóm | Mọi thẻ đúng nhóm |
| `ordering` | Sắp xếp | Kéo đổi chỗ, hoặc dùng nút lên/xuống | Đúng thứ tự |
| `fix_error` | Tìm lỗi sai | Bấm vào bước sai, rồi nhập hoặc chọn kết quả đúng | Đúng bước và đúng kết quả sửa |
| `digit_cards` | Tạo số bằng thẻ chữ số, tìm số bí mật, giải mã số | Kéo hoặc bấm thẻ chữ số vào các ô | Số tạo thành đúng |
| `compare_sign` | Điền dấu | Chọn `<`, `>`, `=` | Trùng dấu đúng |

"Toán có lời văn" là nội dung, không phải một dạng riêng. Nó được thể hiện bằng `numeric` hoặc `single_choice`, kèm khung đề bài dễ đọc.

Mọi dạng đều phải **dùng được hoàn toàn bằng bàn phím và cảm ứng**. Mọi thao tác kéo đều có cách thay thế bằng bấm.

### 9.4. `identity`: màn hình chào mừng

- Bố cục theo `login_screen.jpg`: logo, tiêu đề lớn, "CHÀO MỪNG NHÀ THÁM HIỂM NHÍ!", một câu giới thiệu ngắn, hai nhân vật, khung nhập 2 ô, nút **BẮT ĐẦU HÀNH TRÌNH**.
- Không có thanh điều hướng. Chỉ có một liên kết nhỏ, kín đáo "Dành cho giáo viên" ở góc dưới.
- Báo lỗi ngay dưới ô nhập (ví dụ thiếu tên, lớp sai định dạng). Có trạng thái đang tải trên nút.

### 9.5. `adventure`

- **Bố cục chính:** thanh điều hướng bên trái với đúng 5 mục (Trang chủ, Bản đồ hành trình, Ôn luyện kiến thức, Bảng thành tích, Hướng dẫn sử dụng). Mục đang chọn được tô nổi bật. Trên điện thoại, thanh này thu thành thanh điều hướng dưới đáy màn hình. Thanh trên cùng hiện avatar, họ tên, lớp, XP, sao.
- **Màn hình mặc định sau khi đăng nhập:** Bản đồ hành trình.
- **Bản đồ:** ảnh nền kèm 11 điểm chặng đặt theo tọa độ phần trăm. Mỗi điểm hiện số thứ tự, tên chặng, 0–3 sao, và biểu tượng ổ khóa hoặc dấu tích. Chặng đang mở phát sáng nhẹ, có nhân vật đứng cạnh. Góc màn hình có ô "Tiến độ của bạn". Trên màn hình nhỏ, bản đồ kéo ngang được và tự cuộn tới chặng hiện tại. Bấm chặng chưa mở khóa thì hiện lời nhắc "Hoàn thành Chặng N để mở khóa".
- **Giới thiệu chặng:** ảnh vùng đất, tên chặng, lời dẫn ngắn, nhiệm vụ, "30 câu hỏi", thành tích tốt nhất, trạng thái, nút **BẮT ĐẦU THỬ THÁCH** hoặc **LÀM LẠI**, nút **LÀM TIẾP** nếu có lượt dang dở. Không có lý thuyết.
- **Làm bài:** phần trên có tên chặng, "Câu x/30", thanh tiến trình, điểm hiện có. Phần giữa là khung câu hỏi lớn và hình minh họa. Phần dưới có nút **Kiểm tra**, sau khi chấm thì đổi thành **Câu tiếp theo**. Trả lời đúng: thông báo tích cực, hiệu ứng ngôi sao, "+N điểm". Trả lời sai: thông báo nhẹ nhàng, có lời khích lệ, hiện đáp án đúng và lời giải thích. Có nút thoát kèm hộp xác nhận "Tiến độ đã được lưu".
- **Kết quả:** số câu đúng, số câu sai, tỷ lệ chính xác, thời gian, điểm lượt, XP nhận thêm, số sao, thành tích tốt nhất, trạng thái mở khóa, huy hiệu mới. Đạt: màn hình chúc mừng có nhân vật ăn mừng và nút "Đến Chặng N+1". Chưa đạt: lời khuyến khích, số câu còn thiếu, nút **Làm lại**, gợi ý chủ đề nên xem trong Ôn luyện.

### 9.6. `rewards`

- **Trang chủ:** lời chào theo tên, hai nhân vật, số chặng hoàn thành, số chặng đã mở, tổng XP, tổng sao, số huy hiệu, thanh tiến độ hành trình, nút **TIẾP TỤC HÀNH TRÌNH** dẫn tới chặng đang mở.
- **Bảng thành tích:** thành tích cá nhân (XP, số chặng hoàn thành, sao, huy hiệu), tiến độ 11 chặng, lịch sử lượt làm gần đây. Không xếp hạng.
- **Kho báu** (một phần trong Bảng thành tích): phòng kho báu có rương vàng; các huy hiệu đã đạt và chưa đạt (chưa đạt thì hiện mờ, kèm điều kiện); các cột mốc hành trình. Có hiệu ứng mở rương khi vừa nhận huy hiệu mới.

### 9.7. `review`

- Trang thư viện gồm 13 thẻ chủ đề, mỗi thẻ có màu, biểu tượng và số bài đã ôn.
- Trang chủ đề: các bài dạng mục mở/thu gọn. Mỗi bài có thẻ kiến thức trọng tâm và các bài tập tương tác. Có nút "Đã ôn xong bài này".

### 9.8. `guide`

- 9 bước theo mục XII của yêu cầu gốc. Mỗi bước có một ảnh minh họa (chụp màn hình thật của website kèm chú thích) và 1–2 câu giải thích.

### 9.9. `teacher`

- Phong cách dashboard quản trị gọn gàng theo `teacher_dashboard.jpg`, không dùng nhiều hình hoạt hình.
- **Tổng quan:** lọc theo lớp; tổng số học sinh, số lượt làm bài, điểm trung bình, số học sinh hoàn thành từng chặng (biểu đồ cột), tỷ lệ hoàn thành của lớp (biểu đồ tròn), tiến độ theo tuần (biểu đồ đường), chủ đề còn yếu (tỷ lệ đúng thấp nhất theo kiến thức/bài SGK), danh sách học sinh cần quan tâm.
- **Học sinh:** bảng có tìm kiếm và lọc theo lớp. Hồ sơ học sinh gồm thông tin, tiến độ 11 chặng, số lượt làm, thành tích tốt nhất, lịch sử lượt làm, câu đúng/sai của từng lượt, XP, sao, huy hiệu. Có nút **Mở khóa chặng** và **Đặt lại Mã thám hiểm** (hiện mã mới một lần).
- **Câu hỏi:** danh sách theo chặng và mức độ, xem trước câu hỏi như học sinh thấy, công tắc **Ẩn/Hiện**. Câu bị ẩn không xuất hiện trong các lượt mới.

### 9.10. `ops`

- Người dùng **đã có tài khoản Netlify và Supabase**. Khi tới giai đoạn kết nối cơ sở dữ liệu, trợ lý hướng dẫn tạo project Supabase và lấy khóa. Người dùng tự dán khóa vào file `.env` (không commit) và vào cài đặt biến môi trường trên Netlify.
- Deploy lên Netlify (tên miền `*.netlify.app`). Biến môi trường gồm `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` (thay cho anon key cũ, dùng ở trình duyệt), `SUPABASE_SECRET_KEY` (thay cho service_role key cũ, chỉ dùng ở máy chủ), `SUPABASE_DB_PASSWORD` (chỉ dùng khi chạy migration), `STUDENT_JWT_SECRET`.
- Một **Netlify Scheduled Function chạy mỗi ngày** truy vấn nhẹ vào cơ sở dữ liệu, để Supabase gói miễn phí không tạm dừng sau 7 ngày không hoạt động.
- **Dữ liệu demo:** lớp "4/DEMO" gồm khoảng 25 học sinh giả, có lượt làm bài đa dạng, để dashboard giáo viên không trống khi giám khảo xem. Có tài khoản giáo viên demo.

---

## 10. Mô hình dữ liệu

| Bảng | Cột chính |
|---|---|
| `students` | id, full_name, name_key, class_name, class_key, pin_hash, failed_pin_count, locked_until, created_at, last_seen_at |
| `teachers` | user_id (Supabase Auth), display_name |
| `questions` | id, stage_id, level, position, points, type, prompt (jsonb), answer (jsonb), explanation, topic, sgk_lesson, is_hidden |
| `attempts` | id, student_id, stage_id, status (in_progress/finished/abandoned), question_ids (mảng), started_at, finished_at, correct_count, total_count, score, stars, passed |
| `attempt_answers` | attempt_id, question_id, response (jsonb), is_correct, points, answered_at — khóa chính (attempt_id, question_id) |
| `stage_progress` | student_id, stage_id, unlocked, unlocked_by (auto/teacher), completed, best_score, best_correct, best_stars, best_time_sec, attempt_count |
| `student_badges` | student_id, badge_id, earned_at |
| `review_progress` | student_id, lesson_id, completed_at |

Danh sách 11 chặng (tên, màu, lời dẫn, tọa độ trên bản đồ) là hằng số trong `shared/`, không lưu trong cơ sở dữ liệu.

## 11. API (`/api/*`)

| Phương thức | Đường dẫn | Quyền | Mô tả |
|---|---|---|---|
| POST | `/student/identify` | công khai | Họ tên + Lớp → `new` hoặc `needs_pin` |
| POST | `/student/register` | công khai | Tạo hồ sơ, trả về mã 4 số, đặt cookie |
| POST | `/student/login` | công khai | Họ tên + Lớp + mã → đặt cookie |
| POST | `/student/logout` | học sinh | Xóa cookie |
| GET | `/me` | học sinh | Hồ sơ, XP, sao, huy hiệu, trạng thái 11 chặng |
| GET | `/stages/:id` | học sinh | Thông tin giới thiệu, thành tích tốt nhất, lượt dang dở |
| POST | `/stages/:id/attempts` | học sinh | Bắt đầu lượt mới (`restart`) hoặc làm tiếp; trả về câu hỏi **không kèm đáp án** và các câu đã nộp |
| POST | `/attempts/:id/answers` | học sinh | Nộp một câu → đúng/sai, đáp án đúng, lời giải thích, điểm |
| POST | `/attempts/:id/finish` | học sinh | Chấm lượt, cập nhật tiến độ, mở khóa, huy hiệu → kết quả |
| GET | `/attempts` | học sinh | Lịch sử lượt làm |
| POST | `/review/:lessonId/complete` | học sinh | Đánh dấu đã ôn |
| GET | `/teacher/overview?class=` | giáo viên | Số liệu dashboard |
| GET | `/teacher/students?search=&class=` | giáo viên | Danh sách học sinh |
| GET | `/teacher/students/:id` | giáo viên | Hồ sơ chi tiết |
| POST | `/teacher/students/:id/unlock` | giáo viên | Mở khóa một chặng |
| POST | `/teacher/students/:id/reset-pin` | giáo viên | Tạo mã mới |
| GET | `/teacher/questions?stage=` | giáo viên | Danh sách câu hỏi (có đáp án) |
| PATCH | `/teacher/questions/:id` | giáo viên | Ẩn/hiện |

Mọi đầu vào được kiểm tra bằng Zod. Lỗi trả về tiếng Việt, thân thiện với học sinh.

---

## 12. Tiêu chí hoàn thành

**Luồng học sinh**

1. Một người truy cập lần đầu đi hết được luồng: nhập tên → nhận mã → bản đồ → Chặng 1 → 30 câu → kết quả → Chặng 2 được mở khóa. Không có lỗi trong console, trên Chrome desktop, Safari iPhone (375px) và Chrome Android.
2. Đăng nhập lại trên trình duyệt khác bằng Họ tên, Lớp và mã thì thấy đúng tiến độ, XP, sao, huy hiệu.
3. Hai học sinh trùng Họ tên và Lớp có hai hồ sơ riêng. Nhập sai mã 5 lần thì bị khóa 5 phút.
4. Thoát giữa lượt rồi vào lại thì làm tiếp được đúng từ câu chưa nộp.
5. Kiểm tra mạng (test E2E): không phản hồi nào gửi đáp án Thử thách trước khi câu đó được nộp. Gửi trực tiếp yêu cầu giả mạo (nộp lại câu đã nộp, kết thúc lượt khi chưa đủ câu, sửa điểm) đều bị máy chủ từ chối.
6. Cả 10 dạng câu hỏi dùng được bằng chuột, cảm ứng và bàn phím.

**Nội dung**

7. `npm run content:check` pass: đủ 11 × 30 câu, cơ cấu 8/8/10/4, mọi câu chấm đúng với đáp án gốc và chấm sai với một đáp án sai, mọi câu có lời giải thích.
8. Ôn luyện có đủ 13 chủ đề và 73 bài. Mọi bài tập tương tác được, đáp án chỉ hiện sau khi trả lời.

**Giáo viên**

9. Tài khoản demo đăng nhập được. Dashboard hiện biểu đồ có dữ liệu. Tìm được học sinh, xem được lịch sử lượt làm và câu đúng/sai.
10. Mở khóa chặng cho học sinh, học sinh tải lại trang thì thấy chặng đã mở. Đặt lại mã thì mã cũ hết hiệu lực.
11. Ẩn một câu thì lượt mới không còn câu đó, và ngưỡng đạt được tính lại theo ⌈2/3⌉.
12. Tài khoản học sinh gọi API giáo viên thì bị từ chối (403).

**Chất lượng**

13. Lighthouse trên điện thoại cho trang chào mừng và trang bản đồ: Performance ≥ 80, Accessibility ≥ 90; LCP < 3 giây trên 4G giả lập.
14. Không có lỗi axe mức nghiêm trọng ở các màn hình học sinh. Toàn bộ thao tác dùng được bằng bàn phím.
15. Hiển thị đúng ở 320px, 768px, 1024px, 1440px. Không tràn chữ, không lỗi dấu tiếng Việt.
16. Hai nhân vật giống nhau (mặt, tóc, trang phục, màu) trên mọi màn hình xuất hiện.
17. Hình minh họa toán học vẽ bằng code dùng chung bộ phong cách "3D hoạt hình" (gradient, vệt sáng, viền đậm, bóng đổ), đặt trên khung trang trí. Khi đặt cạnh ảnh AI, không bị lệch phong cách rõ rệt (người dùng duyệt bằng mắt trên một trang mẫu gồm khoảng 10 hình tiêu biểu).
18. Số sao hiển thị đúng ngưỡng 10/20/28 câu. Chặng có sao nhưng chưa đạt 20 câu vẫn hiện rõ là chưa hoàn thành.
19. Website chạy trên Netlify, cơ sở dữ liệu không bị tạm dừng trong suốt thời gian chấm.

---

## 13. Ngoài phạm vi (để sau, V2)

- Xuất báo cáo Excel: không cần cho bản dự thi.
- Bật/tắt bảng xếp hạng theo lớp: V1 chỉ có thành tích cá nhân.
- Thêm/sửa/xóa câu hỏi và nhập câu hỏi từ Excel: mỗi dạng câu hỏi cần trình soạn thảo riêng, tốn công.
- Bản đồ 3D thật (WebGL) xoay được: rủi ro thời gian và hiệu năng.
- Triển khai cho cả trường, nhiều trường, phân quyền nhiều cấp.
- Âm thanh và nhạc nền.
- Chế độ ngoại tuyến (PWA).
- Đọc trực tiếp nội dung sách trên taphuan.nxbgd.vn (cần đăng nhập).

---

## 14. Quyết định đã chốt (24/12/2026)

1. **Ngưỡng sao:** 1 sao ≥ 10 câu, 2 sao ≥ 20 câu, 3 sao ≥ 28 câu. Ngưỡng hoàn thành và mở khóa vẫn là 20 câu.
2. **XP:** chỉ tính lượt tốt nhất của mỗi chặng.
3. **Lời giải thích:** trợ lý soạn, dùng luôn làm bản chính thức.
4. **Hình minh họa toán học:** vẽ bằng code (visx kết hợp Fluent Emoji 3D), áp bộ phong cách "3D hoạt hình" để trông giống ảnh AI.
5. **Dữ liệu demo:** có lớp "4/DEMO" với khoảng 25 học sinh giả.
6. **Tài khoản:** người dùng đã có Netlify và Supabase.
7. **Điều hướng trên điện thoại:** thanh điều hướng ở đáy màn hình.

## 15. Câu hỏi còn mở

Không còn câu hỏi chặn việc lập kế hoạch.
