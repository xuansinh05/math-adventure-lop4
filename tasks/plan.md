# Kế hoạch triển khai: MATH ADVENTURE — V1

Spec nguồn: `spec/SPEC.md` (đã duyệt, bản 2)
Danh sách công việc chi tiết: `tasks/todo.md`

## Mốc thời gian (cập nhật 24/12/2026, 22:00)

| Mốc | Thời điểm | Mục đích |
|---|---|---|
| **Demo sơ khảo** | **Trước 12:00 ngày 25/12/2026** | Nộp link cho ban tổ chức; giám khảo tự bấm thử |
| Bản chính thức | Khoảng 07/01/2027 (2 tuần) | Nộp hoặc trình diễn chính thức |

Supabase đặt ở vùng **Singapore**. Site Netlify: **`math-adventure-lop4.netlify.app`**.

## Tổng quan

Website học Toán lớp 4 dạng trò chơi phiêu lưu, chạy trên Netlify và Supabase. Kế hoạch chia làm hai phần:

1. **Giai đoạn 0, Demo (đêm nay đến sáng mai):** một lát cắt dọc **chạy thật**, gồm đăng nhập, bản đồ 11 chặng, **Chặng 1–2 chơi được (Chặng 3 nếu kịp)**, Trang chủ, Ôn luyện 2 chủ đề, dashboard giáo viên đọc dữ liệu demo. Dữ liệu lưu thật trên Supabase, chấm điểm ở máy chủ. Mọi thứ làm ra đều là code thật, nên không phải viết lại sau demo.
2. **Hai tuần còn lại:** mở rộng ra đủ 11 chặng, 330 câu, phần thưởng, Ôn luyện đủ 13 chủ đề, Hướng dẫn, đủ chức năng giáo viên, hoàn thiện và deploy chính thức.

## Quyết định kiến trúc

- **SPA tĩnh (Vite + React) và một Netlify Function chạy Hono cho toàn bộ `/api/*`.** Deploy đơn giản, kiểm thử API không cần chạy server.
- **Đáp án Thử thách chỉ nằm ở máy chủ.** `content/stages/*.json` được nạp vào bảng `questions` và không bao giờ được import vào code giao diện. Hàm chấm trong `shared/grading` dùng chung: máy chủ dùng cho Thử thách, trình duyệt dùng cho Ôn luyện.
- **Nội dung là dữ liệu có schema (Zod), được kiểm tra tự động.** Mỗi câu phải chấm Đúng với đáp án gốc và Sai với một đáp án sai.
- **Bảng `stage_progress` được tính lại trong một transaction mỗi khi kết thúc lượt.** Trang chủ và dashboard đọc nhanh.
- **Hình ảnh chia hai loại:** ảnh AI cho trang trí, và SVG vẽ bằng code (visx kết hợp Fluent Emoji 3D) cho hình toán học. Nhãn chữ trên bản đồ là lớp HTML.

## Những gì đổi so với plan cũ để kịp hạn

- **Bỏ các vòng duyệt ảnh riêng ở tuần 1.** Tôi tạo luôn nhân vật, bản đồ và hình mẫu cho demo; anh/chị góp ý sau demo, tôi chỉnh trong tuần 1.
- **Không còn tuần dự phòng.** Thứ tự cắt khi trễ: Hướng dẫn rút gọn thành 1 trang → quản lý câu hỏi chỉ xem → Ôn luyện bỏ bớt bài tập. **Luồng Thử thách và 330 câu không bị cắt.**
- **Trong bản demo**, Bảng thành tích và Hướng dẫn chỉ là trang gọn (số liệu cá nhân, các bước bằng chữ). Huy hiệu tính ở máy chủ nhưng chưa có ảnh riêng. Các chặng chưa có nội dung hiện khóa trên bản đồ, kèm nhãn "Sắp mở".

## Danh sách công việc

### Giai đoạn 0: Demo sơ khảo (đêm 24/12 → 11:00 ngày 25/12)

| Việc | Nội dung | Thuộc các việc gốc | Mục tiêu giờ xong |
|---|---|---|---|
| D1 | Khởi tạo dự án, token, UI cơ bản | T1, T3 (rút gọn) | 23:00 |
| D2 | API Hono, Supabase, bản xem trước Netlify | T2 | 23:30 (cần khóa của anh/chị) |
| D3 | Ảnh: nhân vật, bản đồ, nền chào mừng, 3 vùng đất, khung gỗ/giấy | T4, T6 (một phần) | 01:00, chạy song song |
| D4 | Schema nội dung, hàm chấm, Chặng 1–2 | T7, T8, T9 (một phần) | 02:00 |
| D5 | Đăng nhập học sinh: API và màn hình | T14, T15 | 03:00 |
| D6 | Layout, bản đồ, giới thiệu chặng | T17, T18, T19 | 04:30 |
| D7 | API lượt làm: bắt đầu, nộp câu, kết thúc | T20, T21 | 05:30 |
| D8 | Màn hình làm bài, các dạng câu của Chặng 1–2, hình góc, kết quả | T22–T25, T26 (một phần) | 08:00 |
| D9 | Trang chủ, Bảng thành tích và Hướng dẫn rút gọn | T29 (rút gọn) | 08:30 |
| D10 | Ôn luyện: thư viện 13 chủ đề, chủ đề 1–2 làm được | T12, T31, T32 (một phần) | 09:30 |
| D11 | Đăng nhập giáo viên, dashboard (chỉ xem), dữ liệu demo | T16, T35, T39 (rút gọn) | 10:30 |
| D12 | Deploy, test nhanh trên điện thoại, gửi link | T41 (rút gọn) | 11:00 |
| D13 | (Nếu kịp) Chặng 3 | T9 (một phần) | — |

**Checkpoint Demo (11:00):** link chạy được trên điện thoại và máy tính; đi hết "nhập tên → Chặng 1 → mở Chặng 2 → Chặng 2"; tài khoản giáo viên demo thấy dashboard có dữ liệu; không có lỗi console; **anh/chị bấm thử rồi mới nộp.**

### Tuần 1 (25/12 → 31/12): đủ nội dung phía học sinh
- [ ] Chỉnh ảnh theo góp ý sau demo (T4, T6)
- [ ] T10, T11: chuyển đổi Chặng 3–11 (tổng 330 câu)
- [ ] T26, T27, T28: đủ hình minh họa và trang xem trước 330 câu
- [ ] T13 cùng phần còn lại của T12: Ôn luyện đủ 13 chủ đề và 73 bài
- [ ] T30: Bảng thành tích, Kho báu, ảnh huy hiệu
- [ ] T33: lưu trạng thái "đã ôn"
- [ ] T34: Hướng dẫn sử dụng có ảnh minh họa

**Checkpoint tuần 1:** `content:check` pass đủ 330 câu; toàn bộ phía học sinh hoạt động; anh/chị bấm thử và góp ý.

### Tuần 2 (01/01 → 07/01): giáo viên, hoàn thiện, bàn giao
- [ ] T35 (đủ): dashboard có lọc theo lớp và chủ đề yếu
- [ ] T36, T37: danh sách, hồ sơ học sinh, mở khóa, đặt lại mã
- [ ] T38: quản lý câu hỏi (xem, ẩn/hiện)
- [ ] T40: tiếp cận, hiệu năng, responsive, tiếng Việt
- [ ] T41: bộ E2E đầy đủ, deploy chính thức (hỏi trước), tài liệu bàn giao

**Checkpoint cuối:** đạt cả 19 tiêu chí ở mục 12 của spec.

## Rủi ro và cách xử lý

| Rủi ro | Mức | Cách xử lý |
|---|---|---|
| **Không kịp demo trước 12:00** | Cao | Làm theo đúng thứ tự D1→D12; đến 08:00 nếu trễ thì cắt Chặng 3 trước, rồi rút Ôn luyện còn 1 chủ đề, rồi dashboard chỉ còn số liệu tổng (không có biểu đồ). Luồng Chặng 1 luôn được giữ. |
| Chưa có khóa Supabase/Netlify đêm nay | Cao | Anh/chị làm các bước cài đặt (gửi kèm) **song song ngay bây giờ**; trong lúc chờ, tôi làm D1, D3, D4 vốn không cần khóa. |
| Ảnh AI không giữ được nhân vật giống nhau | Cao | Tạo bảng tham chiếu đầu tiên và dùng nó cho mọi ảnh sau; nếu lệch, giảm số tư thế cho demo. |
| Lỗi phát sinh khi deploy vào phút cuối | Trung bình | Deploy bản xem trước sớm (D2) và cập nhật liên tục; không để deploy lần đầu vào sáng mai. |
| Khối lượng nội dung lớn trong 2 tuần | Cao | Chuyển đổi theo lô có kiểm tra tự động, bắt đầu ngay sau demo. |
| Tài liệu gốc có đáp án sai | Trung bình | Không tự sửa; ghi vào `content/ISSUES.md`. |
| Kéo thả khó dùng trên điện thoại | Trung bình | Mọi dạng kéo đều có cách thay thế bằng bấm. |
| Supabase miễn phí tạm dừng | Trung bình | Scheduled Function gọi cơ sở dữ liệu mỗi ngày (D2). |

## Câu hỏi còn mở

Không còn câu hỏi nào chặn việc làm demo.
