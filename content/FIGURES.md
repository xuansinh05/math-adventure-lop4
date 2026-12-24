# Hình minh họa (`figure`)

Mỗi hình trong nội dung là `{ kind, props, alt? }`. Giao diện vẽ bằng SVG theo `kind`. `figure` có thể nằm ở câu hỏi (vẽ dưới đề bài) hoặc ở từng phương án/thẻ (`options[]`, `left[]`, `right[]`, `items[]`), khi đó vẽ nhỏ bên trong thẻ cạnh chữ.

Số liệu trong `props` là số liệu thật của đề; hình phải vẽ đúng số đo, không vẽ minh họa ước lượng.

| kind | props | Ý nghĩa | Dùng ở |
|---|---|---|---|
| `angle` | `degrees: number` (60, 90, 120, 180), `vertexLabel?: string`, `rayLabels?: [string, string]`, `showArc?: boolean` (mặc định `true`) | Một góc: đỉnh, hai cạnh tạo góc `degrees`. Cạnh thứ nhất nằm ngang hướng sang phải, cạnh thứ hai quay ngược chiều kim đồng hồ. `rayLabels[0]` ghi ở đầu cạnh ngang, `rayLabels[1]` ở đầu cạnh kia. `showArc` vẽ cung đánh dấu góc; với 90° vẽ ký hiệu ô vuông. **Không** ghi số đo lên hình. | Chặng 2: câu 3 (phương án B), 4, 5, 8, 9, 10, 11, 17, 20, 23, 27 |
| `protractor` | `degrees: number`, `vertexLabel?: string`, `rayLabels?: [string, string]` | Thước đo góc nửa hình tròn (0°–180°) đặt đúng cách: tâm thước ở đỉnh góc, cạnh thứ nhất trùng vạch 0°, cạnh thứ hai đi qua vạch `degrees`. Có vạch chia và số mỗi 10°. | Chặng 2: câu 12, 18, 22 |
| `clock` | `hour: number` (1–12), `minute: number` (0–59) | Đồng hồ kim, đủ 12 số. Kim giờ đặt đúng vị trí theo cả giờ và phút. | Chặng 2: câu 16 |
| `shapes` | `shape: 'circle' \| 'closed-curve' \| 'separate-segments' \| 'rectangle'`, `label?: string` | Hình phẳng đơn giản. `closed-curve`: một đường cong khép kín không phải hình tròn (hình hạt đậu). `separate-segments`: hai đoạn thẳng không chạm nhau. `rectangle`: hình chữ nhật (không đánh dấu góc vuông). `label` ghi nhỏ dưới hình. | Chặng 2: câu 3 (phương án A, C, D), 19 |
| `place-value-table` | `columns: string[]`, `values: string[]` (cùng độ dài với `columns`), `highlight?: number` (chỉ số cột tô nổi) | Bảng hàng của một số: hàng tiêu đề là tên hàng, hàng dưới là chữ số. | Chặng 1: câu 2, 3 |
| `number-cards` | `values: string[]` | Một hàng thẻ số kiểu thẻ giấy, mỗi thẻ ghi một giá trị (giữ nguyên chuỗi, ví dụ "190"). | Chặng 1: câu 16 |
| `objects` | `emoji: string`, `count: number`, `groups?: number` | Lặp `count` biểu tượng đồ vật (Fluent Emoji 3D tương ứng với `emoji`). Có `groups` thì chia đều thành từng nhóm. | Chặng 1: câu 22 |

Câu ghi "Hình ảnh: Có" nhưng hình chỉ để trang trí (ví dụ thẻ số đã là phương án để bấm) thì không có `figure`.
