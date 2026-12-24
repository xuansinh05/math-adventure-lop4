# Danh sách công việc: MATH ADVENTURE — V1

Kế hoạch: `tasks/plan.md` · Spec: `spec/SPEC.md`

Lệnh kiểm tra dùng chung:
- `npm run typecheck` · `npm run lint` · `npm test` · `npm run build`
- `npm run content:check` (từ T8) · `npm run test:e2e` (từ T15)

Điều kiện hoàn thành chung cho mọi công việc: typecheck, lint, unit test và build đều pass; không có lỗi console ở màn hình liên quan; commit nhỏ, có thông điệp rõ ràng.

Kích thước: S = 1–2 file · M = 3–5 file · L = 5–8 file.

---

## Giai đoạn 0: Demo sơ khảo (hạn 11:00 ngày 25/12/2026)

Mỗi việc D là một phần (hoặc toàn bộ) của các việc T bên dưới. Phần chưa làm của T được hoàn tất trong 2 tuần sau. Code làm ở giai đoạn này là code thật, không phải bản nháp bỏ đi.

### D1: Khởi tạo dự án, token, UI cơ bản (→ T1, T3)
- [x] Đủ 5 lệnh `dev`, `typecheck`, `lint`, `test`, `build` chạy được; git đã khởi tạo
- [x] Có token màu/khoảng cách/bo góc, font Baloo 2 + Nunito; Button, Card, Dialog, ProgressBar, TextField
**Kiểm tra:** chạy đủ 5 lệnh.

### D2: API Hono, Supabase, bản xem trước Netlify (→ T2)
- [x] `/api/health` trả về `db: true` ở local và trên `math-adventure-lop4.netlify.app` (bản xem trước)
- [x] Đã có scheduled function giữ cơ sở dữ liệu luôn thức
**Kiểm tra:** `curl` vào local và URL Netlify. **Cần anh/chị cung cấp khóa Supabase và đăng nhập Netlify CLI.**

### D3: Ảnh cho demo (→ T4, T6)
- [x] Bảng tham chiếu nhân vật, 3 tư thế (chào mừng, ăn mừng, khích lệ), bản đồ không chữ, nền chào mừng, ảnh vùng đất Chặng 1–3, khung gỗ và cuộn giấy (danh mục: `docs/brand/assets.md`)
- [x] Ảnh ở dạng WebP, bản đồ ≤ 400 KB (bản đồ 202 KB, ảnh lớn nhất 202 KB)
**Kiểm tra:** script kiểm tra dung lượng; xem bằng mắt.

### D4: Schema nội dung, hàm chấm, Chặng 1–2 (→ T7, T8, một phần T9)
- [x] Hàm chấm cho mọi dạng câu có trong Chặng 1–2, có unit test
- [x] `content:check` pass cho Chặng 1 và Chặng 2 (60 câu, có lời giải thích)
**Kiểm tra:** `npm test`, `npm run content:check`.

### D5: Đăng nhập học sinh (→ T14, T15)
- [x] Người mới nhận Mã thám hiểm; người cũ nhập mã thì khôi phục được; trùng tên có hai hồ sơ; khóa 5 phút sau 5 lần sai
- [x] Màn hình chào mừng giống `login_screen.jpg`, dùng tốt ở 375px
**Kiểm tra:** test API; thử trên trình duyệt giả lập iPhone.

### D6: Layout, bản đồ, giới thiệu chặng (→ T17, T18, T19)
- [x] Thanh điều hướng 5 mục (dưới đáy trên điện thoại); bản đồ 11 chặng với 3 trạng thái và sao; chặng chưa có nội dung hiện nhãn "Sắp mở"
- [x] Màn hình giới thiệu chặng có nút Bắt đầu / Làm lại / Làm tiếp
**Kiểm tra:** xem ở 375px và 1440px; bấm thử bằng bàn phím.

### D7: API lượt làm (→ T20, T21)
- [x] Bắt đầu hoặc làm tiếp lượt, trả câu hỏi không kèm đáp án; nộp từng câu, chấm ở máy chủ; kết thúc lượt tính sao 10/20/28, XP theo lượt tốt nhất, mở khóa ở 20 câu, huy hiệu
- [x] Test chứng minh không lộ đáp án và không nộp lại được
**Kiểm tra:** test API, unit test `shared/rules`.

### D8: Màn hình làm bài và kết quả (→ T22–T25, một phần T26)
- [x] Đủ giao diện cho mọi dạng câu trong Chặng 1–2, dùng được bằng cảm ứng và bàn phím; hình góc vẽ bằng SVG theo phong cách 3D hoạt hình
- [x] Phản hồi đúng/sai kèm lời giải thích; màn hình kết quả có chúc mừng hoặc khích lệ
**Kiểm tra:** E2E "nhập tên → Chặng 1 → Chặng 2 được mở" trên desktop và iPhone giả lập.

### D9: Trang chủ, Bảng thành tích và Hướng dẫn rút gọn (→ một phần T29, T30, T34)
- [ ] Trang chủ có lời chào, các thẻ số liệu, thanh tiến độ, nút Tiếp tục hành trình
- [ ] Bảng thành tích hiện XP, sao, chặng, huy hiệu (dạng chữ và biểu tượng); Hướng dẫn hiện 9 bước bằng chữ
**Kiểm tra:** xem thử.

### D10: Ôn luyện (→ một phần T12, T31, T32)
- [ ] Thư viện 13 thẻ chủ đề; chủ đề 1–2 (Bài 1–9) làm được, đáp án và hướng dẫn chỉ hiện sau khi trả lời; các chủ đề khác hiện "Sắp mở"
  - [x] Dữ liệu: `content/review/index.json` (13 chủ đề), `topic-01.json`, `topic-02.json` đạt `content:check`
**Kiểm tra:** xem thử; unit test cho dữ liệu chủ đề 1–2.

### D11: Giáo viên, bản chỉ xem (→ T16, một phần T35, T39)
- [ ] Giáo viên demo đăng nhập được; dashboard có số học sinh, số lượt làm, điểm trung bình, biểu đồ hoàn thành theo chặng, danh sách học sinh; dữ liệu lấy từ lớp 4/DEMO
- [ ] Học sinh gọi API giáo viên thì nhận 403
**Kiểm tra:** test phân quyền; xem thử.

### D12: Deploy và kiểm tra nhanh (→ một phần T41)
- [ ] Bản trên `math-adventure-lop4.netlify.app` chạy luồng demo trên điện thoại thật và máy tính; không có lỗi console
- [ ] Gửi anh/chị link, tài khoản giáo viên demo và một đoạn hướng dẫn ngắn cho giám khảo
**Kiểm tra:** chạy E2E trên URL Netlify; anh/chị bấm thử.

### D13 (nếu kịp): Chặng 3 (→ một phần T9)
- [x] `content:check` pass cho Chặng 3; chơi được trên bản demo
  - [x] Dữ liệu: `content/stages/stage-03.json` đạt `content:check`

### Checkpoint Demo (11:00 ngày 25/12)
- [ ] Đi hết được "nhập tên → Chặng 1 → mở Chặng 2 → Chặng 2" trên điện thoại và máy tính
- [ ] Giáo viên demo thấy dashboard có dữ liệu
- [ ] **Anh/chị bấm thử rồi mới nộp**

---

## Giai đoạn 1: Nền móng

### T1: Khởi tạo dự án, công cụ và git
**Mô tả:** Tạo dự án Vite + React 19 + TypeScript strict, Tailwind v4, ESLint, Vitest, Playwright, font Baloo 2 và Nunito, cấu trúc thư mục theo mục 4 của spec, `git init`, `.gitignore` (gồm `.env`).
**Nghiệm thu:**
- [ ] `npm run dev`, `typecheck`, `lint`, `test`, `build` đều chạy thành công
- [ ] Trang tạm hiển thị đúng tiếng Việt có dấu bằng hai font
- [ ] Có commit đầu tiên; `.env` nằm trong `.gitignore`, còn `requirement/`, `spec/`, `docs/`, `tasks/` vẫn được commit
**Kiểm tra:** chạy đủ 5 lệnh; mở trình duyệt xem chữ "Hành trình chinh phục Toán học lớp 4".
**Phụ thuộc:** không · **File:** `package.json`, `vite.config.ts`, `tsconfig.json`, `eslint.config.js`, `src/main.tsx`, `index.html` · **Kích thước:** M

### T2: API Hono trên Netlify Functions, kết nối Supabase, deploy bản xem trước
**Mô tả:** Tạo `netlify/functions/api.ts` với Hono, route `/api/health` có truy vấn thử Supabase, scheduled function giữ cơ sở dữ liệu luôn thức, `netlify.toml` (redirect SPA và `/api/*`), file `.env.example`. Hướng dẫn anh/chị tạo project Supabase (vùng Singapore) và dán khóa.
**Nghiệm thu:**
- [ ] `npm run dev` (netlify dev) trả về `{ ok: true, db: true }` tại `/api/health`
- [ ] Migration rỗng đầu tiên chạy được bằng `npm run db:migrate`
- [ ] Bản xem trước trên Netlify gọi được `/api/health`
**Kiểm tra:** gọi `curl` vào local và URL xem trước; unit test cho route health bằng Hono test client.
**Phụ thuộc:** T1 · **File:** `netlify.toml`, `netlify/functions/api.ts`, `netlify/functions/keep-alive.ts`, `server/db.ts`, `.env.example` · **Kích thước:** M

### T3: Design token và bộ UI cơ bản
**Mô tả:** `src/styles/tokens.css` (màu, khoảng cách, bo góc, bóng, màu nhấn 11 chặng), cùng các thành phần Button, Card, Dialog, ProgressBar, Toast, TextField, chuẩn tiếp cận (focus, aria).
**Nghiệm thu:**
- [ ] Mọi cặp chữ/nền trong token đạt tương phản ≥ 4.5:1
- [ ] Dialog bẫy focus và đóng được bằng Esc; Button có trạng thái đang tải và vô hiệu
- [ ] Trang `/dev/ui` (chỉ có ở môi trường dev) hiển thị đủ các thành phần
**Kiểm tra:** unit test Dialog và Button (Testing Library); kiểm tra axe trên `/dev/ui`.
**Phụ thuộc:** T1 · **File:** `src/styles/tokens.css`, `src/components/ui/*` · **Kích thước:** M

---

## Giai đoạn 2: Thử nghiệm hình ảnh

### T4: Bảng tham chiếu hai nhân vật
**Mô tả:** Tạo bằng AI bảng tham chiếu cho hai nhân vật (nam, nữ): mặt trước, mặt nghiêng, bảng màu trang phục cố định, ba lô, mũ, bản đồ. Phong cách 3D hoạt hình như `login_screen.jpg`.
**Nghiệm thu:**
- [ ] Có 2–3 phương án để anh/chị chọn
- [ ] Phương án được chọn lưu tại `public/assets/characters/reference.webp` và ghi mô tả cố định (prompt) vào `docs/brand/characters.md`
**Kiểm tra:** **anh/chị duyệt bằng mắt.**
**Phụ thuộc:** không · **File:** `public/assets/characters/`, `docs/brand/characters.md` · **Kích thước:** S

### T5: Bộ phong cách SVG "3D hoạt hình", khung trang trí, trang mẫu
**Mô tả:** Cài visx và Fluent Emoji 3D. Viết `src/figures/style.ts` (gradient, vệt sáng, viền, bóng đổ, độ dày khối). Tạo bằng AI khung gỗ, cuộn giấy da, thẻ giấy (dùng `border-image`). Làm trang `/dev/figures` gồm khoảng 10 hình mẫu: góc 120°, thước đo góc, biểu đồ cột, bánh chia 3/8, hình thoi, hai đường thẳng song song, đồng hồ, cân, xúc xắc, thẻ chữ số.
**Nghiệm thu:**
- [ ] 10 hình mẫu hiển thị nét ở 320px và 1440px
- [ ] Hình đặt cạnh ảnh AI không lệch phong cách rõ rệt (tiêu chí 17 của spec)
- [ ] Số đo và tỷ lệ trong hình đúng tuyệt đối (góc 120° đo đúng 120°)
**Kiểm tra:** unit test hàm tính hình học (góc, tỷ lệ cột); **anh/chị duyệt trang mẫu.**
**Phụ thuộc:** T3 · **File:** `src/figures/style.ts`, `src/figures/Angle.tsx`, `src/figures/BarChart.tsx`, `src/figures/Fraction.tsx`, `src/dev/FiguresPage.tsx` · **Kích thước:** L (được phép vì là bước thử nghiệm, chỉ có một trang)

### T6: Ảnh bản đồ, 11 vùng đất, nền chào mừng, các tư thế nhân vật
**Mô tả:** Dựa trên bảng nhân vật đã duyệt, tạo ảnh bản đồ isometric **không có chữ** (bố cục như `main.jpg`, có bản cho màn hình nhỏ), 11 ảnh vùng đất theo mục VI.2 của yêu cầu gốc, nền màn hình chào mừng, và 7 tư thế nhân vật (chào mừng, chỉ tay, cổ vũ, suy nghĩ, ăn mừng, an ủi, trên đỉnh núi). Xuất WebP, nén theo giới hạn của spec.
**Nghiệm thu:**
- [ ] Bản đồ ≤ 400 KB, mỗi ảnh vùng đất ≤ 200 KB
- [ ] Nhân vật ở mọi tư thế khớp với bảng tham chiếu
- [ ] Ghi tọa độ (tính theo %) của 11 điểm chặng trên bản đồ vào `shared/stages.ts`
**Kiểm tra:** script kiểm tra dung lượng ảnh; anh/chị xem bộ ảnh.
**Phụ thuộc:** T4 · **File:** `public/assets/map/`, `public/assets/lands/`, `public/assets/characters/`, `shared/stages.ts` · **Kích thước:** M

### Checkpoint A: Cuối tuần 1
- [ ] Build sạch, bản xem trước trên Netlify gọi được `/api/health`
- [ ] Anh/chị đã duyệt nhân vật (T4) và phong cách hình vẽ (T5)

---

## Giai đoạn 3: Nội dung

### T7: Schema nội dung và hàm chấm cho 10 dạng câu hỏi
**Mô tả:** `content/schema.ts` (Zod) cho câu Thử thách và bài Ôn luyện, gồm dữ liệu hình minh họa. `shared/grading/*` cho 10 dạng (single_choice, multi_choice, numeric, true_false, matching, classify, ordering, fix_error, digit_cards, compare_sign); chuẩn hóa số (bỏ dấu cách phân cách hàng nghìn).
**Nghiệm thu:**
- [x] Phủ 100% nhánh `shared/grading`
- [x] Mỗi dạng có test cho trường hợp đúng, sai và thiếu dữ liệu
- [x] Nhập "6 000", "6000" và "6.000" đều được chấp nhận cho đáp án 6000
**Kiểm tra:** `npm test -- --coverage shared/grading`
**Phụ thuộc:** T1 · **File:** `content/schema.ts`, `shared/types.ts`, `shared/grading/index.ts`, `shared/grading/*.test.ts` · **Kích thước:** M

### T8: Chuyển đổi Chặng 1, viết script kiểm tra nội dung
**Mô tả:** Script trích văn bản từ `.docx`. Chuyển 30 câu Chặng 1 sang `content/stages/stage-01.json`, kèm lời giải thích và mô tả hình. Viết `scripts/check-content.ts` (kiểm tra schema, cơ cấu 8/8/10/4, điểm 10/20/30/50, đáp án đúng chấm Đúng, đáp án sai chấm Sai, có lời giải thích). Tạo `content/ISSUES.md`.
**Nghiệm thu:**
- [ ] `npm run content:check` pass cho Chặng 1
- [ ] Số liệu và đáp án khớp 100% với file Word (đối chiếu từng câu)
- [ ] Danh hiệu "Nhà khám phá vùng đất số tự nhiên" được lưu trong dữ liệu chặng
**Kiểm tra:** `npm run content:check`; rà lại ngẫu nhiên 5 câu với file gốc.
**Phụ thuộc:** T7 · **File:** `scripts/extract-docx.ts`, `scripts/check-content.ts`, `content/stages/stage-01.json`, `content/ISSUES.md` · **Kích thước:** M

### T9: Chuyển đổi Chặng 2–4
**Nghiệm thu:** `content:check` pass cho Chặng 1–4; mọi câu nghi sai đã ghi vào ISSUES; Chặng 2 chỉ dùng các số đo 60°, 90°, 120°, 180° đúng như quy định của file gốc.
**Kiểm tra:** `npm run content:check`
**Phụ thuộc:** T8 · **File:** `content/stages/stage-02..04.json`, `content/ISSUES.md` · **Kích thước:** M

### T10: Chuyển đổi Chặng 5–8
**Nghiệm thu:** `content:check` pass cho Chặng 1–8; Chặng 7 (file không có thông tin dạng câu và hình) được gán dạng câu và kiến thức hợp lý.
**Kiểm tra:** `npm run content:check`
**Phụ thuộc:** T8 · **File:** `content/stages/stage-05..08.json`, `content/ISSUES.md` · **Kích thước:** M

### T11: Chuyển đổi Chặng 9–11
**Nghiệm thu:** `content:check` pass cho đủ **330 câu**; ISSUES.md được gửi anh/chị xem theo lô.
**Kiểm tra:** `npm run content:check`
**Phụ thuộc:** T8 · **File:** `content/stages/stage-09..11.json`, `content/ISSUES.md` · **Kích thước:** M

### T12: Chuyển đổi Ôn luyện, chủ đề 1–7 (Bài 1–37)
**Mô tả:** Chuyển từ `tong-hop-toan-4-kntt-73-bai.md`. Kiến thức trọng tâm giữ nguyên (LaTeX). Bài tập chuyển sang dạng làm được trên máy, giữ nguyên số liệu và đáp án, phương án nhiễu do trợ lý soạn, hướng dẫn lấy từ file.
**Nghiệm thu:**
- [ ] 7 chủ đề, 37 bài, mọi bài tập có đáp án và hướng dẫn
- [ ] `content:check` kiểm tra luôn phần Ôn luyện
**Kiểm tra:** `npm run content:check`
**Phụ thuộc:** T7 · **File:** `content/review/topic-01..07.json`, `scripts/check-content.ts` · **Kích thước:** M

### T13: Chuyển đổi Ôn luyện, chủ đề 8–13 (Bài 38–73)
**Nghiệm thu:** đủ 13 chủ đề và 73 bài; `content:check` pass.
**Kiểm tra:** `npm run content:check`
**Phụ thuộc:** T12 · **File:** `content/review/topic-08..13.json` · **Kích thước:** M

---

## Giai đoạn 4: Đăng nhập

### T14: Bảng học sinh và API nhận diện/đăng ký/đăng nhập
**Mô tả:** Migration bảng `students` (bật RLS, chặn khóa công khai). API `/student/identify`, `/register`, `/login`, `/logout`, `/me` (bản tối giản). Chuẩn hóa họ tên và lớp, mã 4 số được băm, khóa 5 phút sau 5 lần sai, JWT trong cookie httpOnly.
**Nghiệm thu:**
- [ ] Hai học sinh trùng Họ tên và Lớp có hai hồ sơ, mã không trùng nhau
- [ ] Sai mã 5 lần thì bị khóa 5 phút (test bằng đồng hồ giả lập)
- [ ] "4-14", "4.14", "4/14" được coi là cùng một lớp; "nguyễn  minh anh" khớp với "Nguyễn Minh Anh"
**Kiểm tra:** test API bằng Hono test client trên Supabase test project; unit test hàm chuẩn hóa.
**Phụ thuộc:** T2 · **File:** `supabase/migrations/0001_students.sql`, `server/routes/student.ts`, `server/session.ts`, `shared/normalize.ts` (+ test) · **Kích thước:** M

### T15: Màn hình chào mừng và Mã thám hiểm
**Mô tả:** Màn hình theo `login_screen.jpg` (nền, logo, hai nhân vật, khung 2 ô, nút BẮT ĐẦU HÀNH TRÌNH, hiệu ứng nhẹ), các bước hiện mã mới ("Em đã ghi nhớ"), nhập mã, "Em là bạn mới", liên kết "Dành cho giáo viên". Viết test E2E đầu tiên.
**Nghiệm thu:**
- [ ] Người mới nhận mã rồi vào màn hình tạm "Bản đồ"; người cũ nhập mã thì vào được
- [ ] Báo lỗi ngay dưới ô nhập; dùng được hoàn toàn bằng bàn phím
- [ ] Hiển thị đẹp ở 320px và 1440px
**Kiểm tra:** `npm run test:e2e -- auth`; axe không có lỗi nghiêm trọng.
**Phụ thuộc:** T3, T6, T14 · **File:** `src/features/auth/WelcomePage.tsx`, `src/features/auth/PinStep.tsx`, `src/features/auth/use-student-auth.ts`, `e2e/auth.spec.ts` · **Kích thước:** M

### T16: Đăng nhập giáo viên và tài khoản demo
**Mô tả:** Trang `/giao-vien/dang-nhap` dùng Supabase Auth; middleware kiểm tra token và vai trò giáo viên cho `/api/teacher/*`; script seed tạo tài khoản demo.
**Nghiệm thu:**
- [ ] Giáo viên demo đăng nhập được và vào trang tạm của khu vực giáo viên
- [ ] Phiên học sinh gọi `/api/teacher/*` thì nhận 403
**Kiểm tra:** test API phân quyền; thử bằng tay.
**Phụ thuộc:** T2, T3 · **File:** `supabase/migrations/0002_teachers.sql`, `server/middleware/teacher.ts`, `src/features/teacher/LoginPage.tsx`, `scripts/seed.ts` · **Kích thước:** M

---

## Giai đoạn 5: Lát cắt Chặng 1 hoàn chỉnh

### T17: Layout học sinh, thanh điều hướng, định tuyến
**Mô tả:** Thanh điều hướng trái với đúng 5 mục (đổi thành thanh dưới đáy trên điện thoại), thanh trên cùng (avatar, tên, lớp, XP, sao, đăng xuất), các route và bảo vệ route; mặc định vào Bản đồ.
**Nghiệm thu:**
- [ ] Mục đang chọn được tô nổi bật; có hiệu ứng khi rê chuột và khi bấm
- [ ] Ở 375px, thanh điều hướng nằm dưới đáy, vùng bấm ≥ 44px
- [ ] Chưa đăng nhập mà vào route học sinh thì bị chuyển về màn hình chào mừng
**Kiểm tra:** unit test bảo vệ route; E2E kiểm tra điều hướng.
**Phụ thuộc:** T15 · **File:** `src/app/StudentLayout.tsx`, `src/app/SideNav.tsx`, `src/app/TopBar.tsx`, `src/app/router.tsx` · **Kích thước:** M

### T18: Bản đồ 11 chặng
**Mô tả:** Ảnh bản đồ cùng 11 điểm chặng là lớp HTML (số thứ tự, tên, 0–3 sao, ổ khóa hoặc dấu tích), chặng đang mở phát sáng và có nhân vật, ô "Tiến độ của bạn"; trên màn hình nhỏ kéo ngang được và tự cuộn tới chặng hiện tại; bấm chặng đang khóa thì hiện lời nhắc. Dữ liệu lấy từ `/me`.
**Nghiệm thu:**
- [ ] Ba trạng thái hiển thị đúng, không chỉ phân biệt bằng màu (có biểu tượng và chữ)
- [ ] Chặng có sao nhưng chưa hoàn thành hiện rõ "Cần 20 câu đúng"
- [ ] Mọi điểm chặng bấm được bằng bàn phím, có nhãn đọc được bởi trình đọc màn hình
**Kiểm tra:** unit test hàm tính trạng thái chặng; E2E bấm chặng 1; xem thử ở 320/768/1440px.
**Phụ thuộc:** T6, T17 · **File:** `src/features/map/MapPage.tsx`, `src/features/map/StageMarker.tsx`, `shared/stages.ts` · **Kích thước:** M

### T19: Màn hình giới thiệu chặng
**Mô tả:** Ảnh vùng đất, tên chặng, lời dẫn, nhiệm vụ, "30 câu hỏi", thành tích tốt nhất, trạng thái, nút BẮT ĐẦU THỬ THÁCH / LÀM LẠI / LÀM TIẾP; API `GET /stages/:id`.
**Nghiệm thu:**
- [ ] Hiển thị đúng nút theo trạng thái (chưa làm, có lượt dang dở, đã hoàn thành)
- [ ] Vào chặng chưa mở khóa bằng URL thì bị chặn, kèm thông báo
**Kiểm tra:** test API; E2E.
**Phụ thuộc:** T18, T20 · **File:** `src/features/stage/StageIntroPage.tsx`, `server/routes/stages.ts` · **Kích thước:** S

### T20: API bắt đầu/làm tiếp lượt và nộp từng câu
**Mô tả:** Migration `questions`, `attempts`, `attempt_answers`, `stage_progress`; script seed nạp câu hỏi từ `content/stages`. API `POST /stages/:id/attempts` (bắt đầu hoặc làm tiếp; trả câu hỏi **không kèm đáp án**, xáo phương án) và `POST /attempts/:id/answers` (chấm, trả về đáp án đúng và lời giải thích, không cho nộp lại).
**Nghiệm thu:**
- [ ] Phản hồi bắt đầu lượt không chứa trường đáp án nào (test kiểm tra sâu toàn bộ JSON)
- [ ] Nộp lại một câu đã nộp, hoặc nộp vào lượt của học sinh khác, đều bị từ chối
- [ ] Câu bị ẩn không có trong lượt mới
**Kiểm tra:** test API.
**Phụ thuộc:** T7, T8, T14 · **File:** `supabase/migrations/0003_attempts.sql`, `server/routes/attempts.ts`, `server/question-view.ts`, `scripts/seed.ts` · **Kích thước:** M

### T21: API kết thúc lượt: sao, XP, mở khóa, huy hiệu
**Mô tả:** `shared/rules` (ngưỡng đạt ⌈2/3⌉, sao 10/20/28 có quy đổi khi ẩn câu, XP theo lượt tốt nhất, 19 huy hiệu). `POST /attempts/:id/finish` cập nhật `stage_progress`, mở khóa chặng sau, trao huy hiệu trong một transaction. Bảng `student_badges`. `/me` trả về đầy đủ XP, sao, huy hiệu.
**Nghiệm thu:**
- [ ] Phủ 100% nhánh `shared/rules`; 9 câu đúng = 0 sao, 10 = 1 sao, 20 = 2 sao và mở khóa, 28 = 3 sao
- [ ] Làm lại với điểm thấp hơn thì không giảm XP, sao hay kỷ lục
- [ ] Kết thúc khi chưa nộp đủ câu thì bị từ chối
**Kiểm tra:** unit test và test API.
**Phụ thuộc:** T20 · **File:** `shared/rules/*.ts` (+ test), `server/routes/attempts.ts`, `supabase/migrations/0004_badges.sql` · **Kích thước:** M

### T22: Màn hình làm bài và 5 dạng câu đơn giản
**Mô tả:** Khung màn hình làm bài (tên chặng, "Câu x/30", thanh tiến trình, điểm; khung đề bài trên cuộn giấy da; nút Kiểm tra → Câu tiếp theo; phản hồi đúng có hiệu ứng ngôi sao, phản hồi sai nhẹ nhàng kèm lời giải thích; nút thoát có xác nhận). Các dạng: single_choice, multi_choice, true_false, compare_sign, numeric.
**Nghiệm thu:**
- [ ] Làm hết được các câu thuộc 5 dạng này trong Chặng 1
- [ ] Ô nhập số mở bàn phím số trên điện thoại; hiệu ứng tắt khi bật `prefers-reduced-motion`
- [ ] Thoát giữa chừng rồi vào lại thì làm tiếp đúng câu chưa nộp
**Kiểm tra:** unit test từng dạng câu (Testing Library); E2E một phần.
**Phụ thuộc:** T5, T19, T20 · **File:** `src/features/stage/QuizPage.tsx`, `src/features/stage/FeedbackPanel.tsx`, `src/features/questions/{choice,true-false,numeric,compare-sign}/*` · **Kích thước:** L

### T23: Dạng câu kéo thả: nối, phân loại, sắp xếp
**Mô tả:** matching, classify, ordering dùng dnd-kit, mỗi dạng đều có cách thay thế bằng bấm và bằng bàn phím.
**Nghiệm thu:**
- [ ] Mỗi dạng làm được bằng chuột, bằng cảm ứng (giả lập iPhone) và chỉ bằng bàn phím
- [ ] Trình đọc màn hình thông báo khi thẻ được di chuyển
**Kiểm tra:** unit test; E2E trên thiết bị giả lập iPhone 13.
**Phụ thuộc:** T22 · **File:** `src/features/questions/{matching,classify,ordering}/*` · **Kích thước:** M

### T24: Dạng câu tìm lỗi sai và thẻ chữ số
**Nghiệm thu:** fix_error (bấm vào bước sai rồi sửa) và digit_cards (giống `question_card.jpg`) làm được bằng chuột, cảm ứng và bàn phím; mọi câu Chặng 1 làm được.
**Kiểm tra:** unit test; E2E.
**Phụ thuộc:** T22 · **File:** `src/features/questions/{fix-error,digit-cards}/*` · **Kích thước:** S

### T25: Màn hình kết quả và chúc mừng
**Mô tả:** Số câu đúng/sai, tỷ lệ, thời gian, điểm lượt, "+X XP" khi phá kỷ lục, sao, thành tích tốt nhất, trạng thái mở khóa, huy hiệu mới. Đạt: nhân vật ăn mừng, nút "Đến Chặng N+1". Chưa đạt: lời khích lệ, số câu còn thiếu, nút Làm lại, gợi ý chủ đề Ôn luyện.
**Nghiệm thu:**
- [ ] Hiển thị đúng cho các trường hợp: đạt, chưa đạt nhưng có sao, chưa đạt và không có sao, phá kỷ lục
- [ ] E2E luồng đầy đủ: nhập tên → Chặng 1 → 30 câu → Chặng 2 được mở trên bản đồ
**Kiểm tra:** `npm run test:e2e -- stage-flow` trên desktop và iPhone 13.
**Phụ thuộc:** T21, T23, T24 · **File:** `src/features/stage/ResultPage.tsx`, `src/features/stage/Celebration.tsx`, `e2e/stage-flow.spec.ts` · **Kích thước:** M

### Checkpoint B: Cuối tuần 2
- [ ] Mọi test pass, build sạch, bản xem trước đã cập nhật
- [ ] E2E luồng Chặng 1 pass trên desktop và iPhone giả lập
- [ ] Đăng nhập trên trình duyệt khác thấy đúng tiến độ
- [ ] **Anh/chị bấm thử trên bản xem trước và góp ý**

---

## Giai đoạn 6: Hình minh họa cho đủ 11 chặng

### T26: Hình góc, đường thẳng, hình phẳng
**Nghiệm thu:** đủ hình cho các câu có hình ở Chặng 2, 6, 7, 11 (góc, thước đo góc, đường thẳng vuông góc/song song, hình bình hành, hình thoi, hình chữ nhật, đồng hồ); dùng bộ phong cách chung.
**Kiểm tra:** unit test hình học; xem trên trang `/dev/figures`.
**Phụ thuộc:** T5 · **File:** `src/figures/{Angle,Protractor,Lines,Polygon,Clock}.tsx` · **Kích thước:** M

### T27: Hình biểu đồ, xác suất, đo lường
**Nghiệm thu:** đủ hình cho Chặng 4 và 9 (biểu đồ cột, bảng số liệu, vòng quay, xúc xắc, túi bóng, đồng xu, thước, cân, bình đo).
**Kiểm tra:** unit test tỷ lệ cột; xem trên trang mẫu.
**Phụ thuộc:** T5 · **File:** `src/figures/{BarChart,DataTable,Spinner,Scale,Ruler,Jug}.tsx` · **Kích thước:** M

### T28: Hình phân số và trang xem trước toàn bộ 330 câu
**Mô tả:** Hình phân số (bánh, thanh, hình chia phần) cho Chặng 10–11. Trang `/dev/preview` liệt kê toàn bộ 330 câu kèm hình và đáp án, chỉ có ở môi trường dev.
**Nghiệm thu:**
- [ ] Mọi câu có ghi "Hình ảnh: Có" đều có hình hiển thị
- [ ] Không câu nào lỗi hiển thị ở 375px
**Kiểm tra:** E2E chụp nhanh trang xem trước (không có lỗi console); `content:check`.
**Phụ thuộc:** T11, T26, T27 · **File:** `src/figures/{FractionPie,FractionBar}.tsx`, `src/dev/PreviewPage.tsx` · **Kích thước:** M

### Checkpoint C
- [ ] `content:check` pass đủ 330 câu; trang xem trước đúng cho mọi câu
- [ ] Anh/chị đã xem và quyết định các mục trong `content/ISSUES.md`

---

## Giai đoạn 7: Phần thưởng và Trang chủ

### T29: Trang chủ
**Nghiệm thu:** lời chào theo tên, hai nhân vật, các thẻ số liệu (chặng hoàn thành, chặng đã mở, XP, sao, huy hiệu), thanh tiến độ, nút TIẾP TỤC HÀNH TRÌNH dẫn đúng tới chặng đang mở; trạng thái tải dạng khung xương.
**Kiểm tra:** unit test; E2E.
**Phụ thuộc:** T21, T17 · **File:** `src/features/home/HomePage.tsx`, `src/features/home/StatCard.tsx` · **Kích thước:** S

### T30: Bảng thành tích và Kho báu, ảnh huy hiệu
**Mô tả:** Tạo bằng AI 19 biểu tượng huy hiệu và ảnh phòng Kho báu. Trang Bảng thành tích (thành tích cá nhân, tiến độ 11 chặng, lịch sử lượt làm qua `GET /attempts`) và phần Kho báu (huy hiệu đã đạt và chưa đạt kèm điều kiện, cột mốc, hiệu ứng mở rương khi có huy hiệu mới). Không xếp hạng.
**Nghiệm thu:**
- [ ] Huy hiệu chưa đạt hiện mờ và có ghi điều kiện
- [ ] Hiệu ứng mở rương chỉ chạy một lần cho mỗi huy hiệu mới
**Kiểm tra:** unit test; E2E.
**Phụ thuộc:** T21 · **File:** `public/assets/badges/`, `src/features/achievements/AchievementsPage.tsx`, `src/features/achievements/TreasureRoom.tsx`, `server/routes/attempts.ts` · **Kích thước:** M

---

## Giai đoạn 8: Ôn luyện và Hướng dẫn

### T31: Thư viện 13 chủ đề
**Nghiệm thu:** 13 thẻ chủ đề có màu, biểu tượng và số bài đã ôn; tải nội dung theo từng chủ đề (lazy-load) để không làm nặng lần tải đầu.
**Kiểm tra:** E2E; kiểm tra dung lượng bundle.
**Phụ thuộc:** T13, T17 · **File:** `src/features/review/ReviewLibraryPage.tsx`, `src/features/review/TopicCard.tsx` · **Kích thước:** S

### T32: Trang chủ đề, bài tập tương tác
**Nghiệm thu:** các bài hiển thị dạng mục mở/thu gọn; kiến thức hiển thị bằng KaTeX; bài tập dùng lại question-kit, chấm ngay trên trình duyệt; đáp án và hướng dẫn **chỉ hiện sau khi trả lời**; có nút Làm lại.
**Kiểm tra:** unit test; E2E kiểm tra đáp án bị ẩn trước khi trả lời.
**Phụ thuộc:** T31, T23, T24 · **File:** `src/features/review/TopicPage.tsx`, `src/features/review/LessonSection.tsx`, `src/features/review/PracticeItem.tsx` · **Kích thước:** M

### T33: Lưu trạng thái "đã ôn" và huy hiệu Mọt sách Toán học
**Nghiệm thu:** nút "Đã ôn xong bài này" được lưu lên máy chủ và còn sau khi tải lại trang; ôn đủ 10 bài thì nhận huy hiệu; không ảnh hưởng XP hay mở khóa.
**Kiểm tra:** test API; E2E.
**Phụ thuộc:** T32, T21 · **File:** `supabase/migrations/0005_review_progress.sql`, `server/routes/review.ts`, `src/features/review/use-review-progress.ts` · **Kích thước:** S

### T34: Hướng dẫn sử dụng
**Nghiệm thu:** 9 bước theo mục XII của yêu cầu gốc, mỗi bước có ảnh chụp màn hình thật kèm chú thích và 1–2 câu giải thích.
**Kiểm tra:** xem thử; axe.
**Phụ thuộc:** T25, T30, T32 · **File:** `src/features/guide/GuidePage.tsx`, `public/assets/guide/` · **Kích thước:** S

### Checkpoint D
- [ ] Toàn bộ phía học sinh hoạt động trên bản xem trước
- [ ] **Anh/chị bấm thử và góp ý trước khi làm phía giáo viên**

---

## Giai đoạn 9: Giáo viên

### T35: Layout giáo viên và Dashboard tổng quan
**Nghiệm thu:** layout theo `teacher_dashboard.jpg`; lọc theo lớp; số học sinh, số lượt làm, điểm trung bình, biểu đồ cột (học sinh hoàn thành từng chặng), biểu đồ tròn (tỷ lệ hoàn thành), biểu đồ đường (theo tuần), chủ đề còn yếu, học sinh cần quan tâm; API `GET /teacher/overview`.
**Kiểm tra:** test API với dữ liệu mẫu cố định; xem thử.
**Phụ thuộc:** T16, T21 · **File:** `src/features/teacher/TeacherLayout.tsx`, `src/features/teacher/OverviewPage.tsx`, `server/routes/teacher-overview.ts` · **Kích thước:** M

### T36: Danh sách học sinh và hồ sơ
**Nghiệm thu:** bảng có tìm kiếm và lọc theo lớp; hồ sơ có tiến độ 11 chặng, lịch sử lượt làm, câu đúng/sai của từng lượt, XP, sao, huy hiệu.
**Kiểm tra:** test API; E2E giáo viên.
**Phụ thuộc:** T35 · **File:** `src/features/teacher/StudentsPage.tsx`, `src/features/teacher/StudentProfile.tsx`, `server/routes/teacher-students.ts` · **Kích thước:** M

### T37: Mở khóa chặng và đặt lại mã
**Nghiệm thu:** mở khóa xong thì học sinh tải lại trang thấy chặng đã mở (trạng thái "Đang mở", chưa hoàn thành); đặt lại mã thì mã mới chỉ hiện một lần và mã cũ hết hiệu lực.
**Kiểm tra:** test API; E2E.
**Phụ thuộc:** T36 · **File:** `server/routes/teacher-students.ts`, `src/features/teacher/StudentActions.tsx` · **Kích thước:** S

### T38: Quản lý câu hỏi: xem, ẩn/hiện
**Nghiệm thu:** danh sách lọc theo chặng và mức độ; xem trước câu hỏi như học sinh thấy; công tắc ẩn/hiện; câu bị ẩn không có trong lượt mới và ngưỡng đạt được tính lại.
**Kiểm tra:** test API; E2E.
**Phụ thuộc:** T35, T28 · **File:** `src/features/teacher/QuestionsPage.tsx`, `server/routes/teacher-questions.ts` · **Kích thước:** M

### T39: Dữ liệu demo lớp 4/DEMO
**Nghiệm thu:** script tạo khoảng 25 học sinh giả, lượt làm trải trên 5 tuần với kết quả đa dạng (giỏi, khá, cần hỗ trợ); chạy lại nhiều lần không bị nhân đôi dữ liệu; dashboard hiển thị biểu đồ có ý nghĩa.
**Kiểm tra:** chạy `npm run db:seed -- --demo` hai lần; xem dashboard.
**Phụ thuộc:** T35 · **File:** `scripts/seed-demo.ts` · **Kích thước:** S

### Checkpoint E
- [ ] Tài khoản giáo viên demo dùng được mọi chức năng ở trên
- [ ] Học sinh gọi API giáo viên bị chặn (403)

---

## Giai đoạn 10: Hoàn thiện và bàn giao

### T40: Rà soát tiếp cận, hiệu năng, responsive, tiếng Việt
**Nghiệm thu:**
- [ ] Lighthouse trên điện thoại, cho trang chào mừng và bản đồ: Performance ≥ 80, Accessibility ≥ 90, LCP < 3 giây
- [ ] Không có lỗi axe nghiêm trọng ở các màn hình học sinh; hiển thị đúng ở 320/768/1024/1440px
- [ ] Rà chính tả tiếng Việt toàn bộ giao diện
**Kiểm tra:** báo cáo Lighthouse và axe lưu vào `docs/qa/`.
**Phụ thuộc:** Checkpoint E · **File:** tùy kết quả rà soát · **Kích thước:** M

### T41: Bộ test E2E đầy đủ, deploy chính thức, checklist bàn giao
**Nghiệm thu:**
- [ ] E2E pass: học sinh (desktop, iPhone, iPad), đăng nhập lại, giáo viên, kiểm tra không lộ đáp án
- [ ] **Hỏi anh/chị trước**, rồi deploy chính thức lên Netlify; scheduled function giữ cơ sở dữ liệu đã chạy ít nhất một lần
- [ ] `docs/handover.md` gồm link, tài khoản demo, cách thêm giáo viên, cách đặt lại mã, cách chạy lại dữ liệu demo, và checklist 19 tiêu chí
**Kiểm tra:** `npm run test:e2e` trên URL chính thức.
**Phụ thuộc:** T40 · **File:** `e2e/*`, `docs/handover.md` · **Kích thước:** M

### Checkpoint cuối
- [ ] Đạt cả 19 tiêu chí ở mục 12 của spec
- [ ] Anh/chị duyệt bản chính thức
