# Đặc tả tính năng: Clip 25 giây «Khoảnh khắc» để chia sẻ

**Thư mục**: `specs/017-clip-khoanh-khac` | **Nhánh**: `claude/clip-khoanh-khac` | **Ngày tạo**: 01/12/2026
**Trạng thái**: Đã làm rõ (01/12/2026); còn viết kế hoạch và danh sách việc.
**Nguồn ý tưởng**: Agent Standup (github.com/Atoll92/agent-standup, MIT): quay khung hình (canvas) của trang thành video ngắn có phụ đề và khung kết thúc. Chỉ lấy ý tưởng; nếu chép mã thì ghi nguồn MIT vào `THIRD-PARTY-NOTICES.md`.

## Hiện trạng (đọc kho ngày 01/12/2026, main ở `3842ac1e`)

- Chưa trang nào quay video từ canvas. Kho chỉ có `MediaRecorder` để ghi âm trong `js/negotiate.js` (phòng đàm phán).
- Các cảnh 3D đang chạy:
  - `man-hinh-lop-hoc.html` (Three.js, 4 tab), không thuộc hồ sơ bản quyền.
  - `lab/ho-chieu-sau-rieng-3d.html` (bundle x-dc), có thẻ kết quả vụ và nút «📑 Hồ sơ thương vụ».
  - Bật Nghiệp 3D (`BizOn Game 3D.html`), Hộ Chiếu Thương Hiệu 3D (`Ho Chieu Thuong Hieu 3D.html`) và Bến Phù Sa (`ben-phu-sa*.html`) **thuộc hồ sơ quyền tác giả**: không sửa logic; chị từng cho phép thêm đúng một dòng nạp script (cổng giấy phép, đặc tả 013).
- Màn hình lớp học có danh sách xếp hạng, sa bàn 3D và (từ #1266) dấu hiệu «đội cần giúp», chỉ giảng viên thấy.
- Video ngắn đang làm thủ công theo skill `video-ngan`, kiểm bằng `scripts/kiem-video.mjs`.

## Làm rõ

Hương trả lời ngày 01/12/2026 (chọn cả bốn phương án đề xuất):

| # | Câu hỏi | Hương chọn | Ảnh hưởng |
|---|---|---|---|
| 1 | Tên đội trong clip | **Tên đội thật** (sinh viên tự đặt; clip ở Màn hình lớp học do giảng viên quyết định đăng) | FR-007 |
| 2 | Âm thanh | **Nhạc nền BizOn** sẵn có trong Kho âm nhạc, nhỏ dần ở khung kết thúc | FR-008 |
| 3 | Khung hình | **Dọc 9:16** (720×1280) | FR-001 |
| 4 | Trang thuộc hồ sơ bản quyền | **Chờ hết đợt thẩm định**: làm P1, P2 trước; P3 để sau khi có giấy chứng nhận | Câu chuyện 3 |

## Kịch bản người dùng và kiểm thử *(bắt buộc)*

### Câu chuyện 1 – Giảng viên quay clip cả lớp từ Màn hình lớp học (Ưu tiên: P1)

Cuối buổi, giảng viên bấm «🎬 Clip 25 giây» trên Màn hình lớp học. Trang quay sa bàn 3D đang chạy: máy quay lia chậm, kèm phụ đề kể ba khoảnh khắc (đội dẫn đầu, đội tiến nhanh nhất, số đội đã xong), góc dưới ghi bizonland.com, 3 giây cuối là khung kết thúc «BizOn · <tên game> · <mã lớp> · <ngày>». Giảng viên tải video về hoặc chia sẻ thẳng.

**Vì sao P1**: không chạm trang game thuộc hồ sơ bản quyền; dùng dữ liệu đã có; giảng viên là người quyết định đăng gì.

**Cách thử độc lập**: mở `man-hinh-lop-hoc.html?demo=1`, bấm nút, nhận được tệp video 25 ± 1 giây.

**Kịch bản nghiệm thu**:
1. **Cho** Màn hình lớp học đang chiếu lớp minh họa, **Khi** bấm «🎬 Clip 25 giây», **Thì** có đếm ngược, thanh tiến độ; xong thì hiện bản xem trước và nút «Tải về», «Chia sẻ» (khi máy hỗ trợ).
2. **Cho** trình duyệt quay được MP4, **Thì** tệp là MP4; nếu không, tệp là WebM và có dòng ghi chú «Facebook, Zalo nhận được WebM; nếu không đăng được, mở bằng …».
3. **Cho** đang quay, **Khi** giảng viên bấm «Hủy», **Thì** dừng ngay, không tạo tệp.
4. **Cho** dấu hiệu «đội cần giúp» đang bật, **Thì** clip không quay dấu hiệu ấy (chỉ giảng viên thấy).

### Câu chuyện 2 – Đội quay clip cuối vụ ở Hộ Chiếu Sầu Riêng 3D (Ưu tiên: P2)

Ở thẻ kết quả vụ, cạnh «📑 Hồ sơ thương vụ», có nút «🎬 Clip của đội»: quay cảnh vườn và chuyến hàng của đội, phụ đề lấy từ kết quả vụ (kênh bán, lợi nhuận, một bài học), khung kết thúc mời «Chơi thử tại bizonland.com».

**Cách thử độc lập**: chơi hết một vụ ở bản 3D, bấm nút, nhận video.

**Kịch bản nghiệm thu**:
1. **Cho** vụ vừa xong, **Khi** bấm «🎬 Clip của đội», **Thì** có video 25 giây với tên đội và số liệu đúng vụ vừa chơi.
2. **Cho** bản 2D hoặc v2, **Thì** không có nút (không có cảnh 3D để quay).

### Câu chuyện 3 – Clip ở các game thuộc hồ sơ bản quyền (Ưu tiên: P3)

Bật Nghiệp 3D, Hộ Chiếu Thương Hiệu 3D: nút clip đến từ một tệp script dùng chung, chỉ thêm **một dòng nạp** vào trang. Hoãn tới khi có giấy chứng nhận bản quyền (làm rõ 4).

### Trường hợp biên

- Máy yếu hoặc trình duyệt không có `MediaRecorder` / `canvas.captureStream` (Safari cũ): ẩn nút, không báo lỗi.
- Tab bị ẩn giữa chừng (đổi tab): trình duyệt tạm dừng khung hình; clip dừng lại và báo «Giữ tab mở khi quay».
- Lớp trống hoặc chưa ai nộp: nút mờ, ghi «Chưa có kết quả để quay».
- Màn điện thoại 360 px: hộp xem trước vừa khung, nút ≥ 44 px.
- Tệp video không được lớn quá 15 MB (giới hạn chia sẻ qua Zalo).

## Yêu cầu *(bắt buộc)*

### Yêu cầu chức năng

- **FR-001**: `js/clip-khoanh-khac.js` dùng chung: nhận một canvas (hoặc hàm vẽ khung), danh sách phụ đề theo giây, chữ góc và khung kết thúc; quay đúng 25 giây (22 giây cảnh + 3 giây khung kết thúc), 30 khung/giây, dọc 720×1280.
- **FR-002**: Ưu tiên MP4 (H.264) khi `MediaRecorder.isTypeSupported` cho phép; nếu không thì WebM (VP9, rồi VP8).
- **FR-003**: Phụ đề và chữ góc vẽ thẳng lên khung hình (không dùng phụ đề rời), song ngữ theo ngôn ngữ trang.
- **FR-004**: Không gửi video hay khung hình lên máy chủ; mọi thứ ở trình duyệt. Chia sẻ qua Web Share API khi có, không thì tải về.
- **FR-005** *(P1)*: Màn hình lớp học có nút «🎬 Clip 25 giây»; clip không quay phần chỉ giảng viên thấy.
- **FR-006** *(P2)*: Hộ Chiếu Sầu Riêng 3D có nút ở thẻ kết quả vụ.
- **FR-007**: Tên hiển thị trong clip là tên đội thật như trên bảng xếp hạng (không bao giờ có email).
- **FR-008**: Âm thanh là một đoạn nhạc nền BizOn sẵn có (Kho âm nhạc), nhỏ dần trong 3 giây cuối; tắt được bằng một ô chọn.

### Thực thể chính

- **Kịch bản clip**: danh sách (giây bắt đầu, câu VI, câu EN), chữ góc, khung kết thúc, kiểu máy quay (lia, đứng yên).

## Tiêu chí thành công *(bắt buộc)*

- **SC-001**: Clip dài 25 ± 1 giây, ≤ 15 MB, mở được trên Chrome, Safari iOS 17+ và trình phát của Facebook, Zalo (kiểm bằng `scripts/kiem-video.mjs` cho MP4).
- **SC-002**: Từ lúc bấm đến lúc có tệp ≤ 30 giây trên máy phòng học.
- **SC-003**: Sau một học kỳ: ít nhất 5 clip được giảng viên hoặc đội đăng (đếm tay theo báo cáo buổi học).

## Giả định

- Clip là công cụ truyền thông và động viên, không chấm điểm, không lưu.
- Chữ trong clip trung tính, không chê đội xếp cuối; không có ✗.
- Không quay camera hay mặt người; chỉ quay cảnh game.
- Chuẩn đầu ra: hỗ trợ gián tiếp CLO-E (phản tư, chia sẻ bài học) qua câu «một bài học» ở P2.
