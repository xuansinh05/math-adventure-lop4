# Bộ ảnh MATH ADVENTURE (bản demo)

Toàn bộ ảnh nằm trong `public/assets/`, định dạng WebP, được tạo bằng AI theo phong cách 3D hoạt hình.

| File | Kích thước | Dùng ở đâu |
|---|---|---|
| `map/world.webp` · `map/world-sm.webp` | 1280×720 · 960×540 | Nền bản đồ 11 chặng (ảnh không có chữ, nhãn chặng do code vẽ lên) |
| `welcome/bg.webp` · `welcome/bg-sm.webp` | 1280×720 · 960×540 | Nền màn hình chào mừng; hai nhân vật ở 1/3 bên trái, khoảng giữa và bên phải để trống cho khung đăng nhập |
| `lands/land-01..03.webp` | 960×720 | Ảnh vùng đất ở màn hình giới thiệu Chặng 1–3 |
| `characters/reference.webp` | 1280×720 | Bảng tham chiếu nhân vật; luôn dùng làm ảnh tham chiếu khi tạo ảnh mới có nhân vật |
| `characters/celebrate.webp` | 720×720 | Màn hình kết quả khi đạt |
| `characters/encourage.webp` | 720×720 | Màn hình kết quả khi chưa đạt; Trang chủ |
| `characters/avatar-boy.webp` · `avatar-girl.webp` | 192×192 | Ảnh đại diện trên thanh trên cùng; nhân vật đứng cạnh chặng đang mở |
| `ui/wood-board.webp` | 1200×424, nền trong suốt | Tấm gỗ cho tiêu đề (tên chặng, tiêu đề trang) |
| `ui/parchment.webp` | 1200×600, nền trong suốt | Cuộn giấy da cho khung đề bài |

## Tọa độ 11 chặng trên `map/world.webp`

Tọa độ tính theo phần trăm chiều rộng (x) và chiều cao (y) của ảnh, đặt tại tâm công trình chính của từng vùng đất.

| Chặng | Công trình trên ảnh | x | y |
|---|---|---|---|
| 1 | Lâu đài pastel và các khối màu (góc dưới trái) | 13% | 68% |
| 2 | Thành phố tím có tháp đồng hồ và tia sáng (giữa dưới) | 52% | 69% |
| 3 | Cung điện cột đá giữa núi đá (góc dưới phải) | 82% | 68% |
| 4 | Thị trấn đo lường: thước, cân, đồng hồ cát (giữa phải) | 88% | 42% |
| 5 | Pháo đài đỏ cam trên đồi (trên phải) | 76% | 19% |
| 6 | Đền hình học tím trong rừng mê cung | 67% | 42% |
| 7 | Đấu trường vàng (trung tâm) | 50% | 43% |
| 8 | Cung điện tím có rương báu (giữa trái) | 16% | 45% |
| 9 | Tòa nhà biểu đồ cột, vòng quay, xúc xắc | 35% | 38% |
| 10 | Đảo nổi có lâu đài và bánh chia phần (trên trái) | 20% | 23% |
| 11 | Đỉnh núi tuyết, lâu đài vàng, cúp (trên giữa) | 50% | 14% |

## Mô tả cố định của nhân vật (dùng trong mọi prompt tạo ảnh)

- **Bạn nam:** tóc ngắn nâu sẫm, có chỏm tóc trước trán, mắt nâu to, da ngăm nhẹ; mũ thám hiểm kaki có dải nâu; áo sơ mi trắng cộc tay, khăn quàng đỏ; quần short xanh navy, thắt lưng da nâu; ba lô xanh dương; giày bốt nâu; cầm cuộn bản đồ.
- **Bạn nữ:** tóc dài nâu sẫm tết hai bím, buộc dây hồng; mắt nâu to, má hồng; cùng mũ thám hiểm kaki; áo sơ mi trắng cộc tay, khăn quàng đỏ; váy xếp ly xanh navy; ba lô cam nâu; giày bốt nâu; cầm la bàn.
