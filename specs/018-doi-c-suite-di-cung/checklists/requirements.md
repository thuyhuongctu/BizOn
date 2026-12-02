# Bảng kiểm chất lượng đặc tả: Đội C-suite đi cùng sang các sa bàn 3D còn trống

**Ngày tạo:** 02/12/2026 · **Đặc tả:** [spec.md](../spec.md)

## Chất lượng nội dung
- [X] Tập trung vào giá trị cho người dùng: đội luyện pitch, khách, sinh viên, giảng viên.
- [X] Có tên tệp vì đó là địa chỉ trang người dùng mở, không phải cách cài đặt.
- [X] Đủ các mục bắt buộc.

## Độ đầy đủ của yêu cầu
- [X] Không còn `[CẦN LÀM RÕ]`. 4 câu đã hỏi và chị trả lời ngày 02/12/2026.
- [X] Mỗi câu chuyện có «Cách thử độc lập» và kịch bản Cho / Khi / Thì.
- [X] Tiêu chí thành công đo được: 3 → 0 trang trống, ≤ 2 lần bấm, +≤ 150 ms.
- [X] Có trường hợp biên: máy yếu, ngoại tuyến, trang kiểu cũ, tải hỏng, giảm chuyển động.
- [X] Phạm vi rõ: Ra Khơi 3D ngoài phạm vi; không vẽ tờ mới, không mô hình có xương.

## Đối chiếu spec ↔ plan ↔ tasks (02/12/2026)
- [X] FR-001…FR-011 đều có việc trong tasks (T001–T013).
- [X] Số thẻ mục Sa bàn thống nhất 8–10 (đã sửa spec cho khớp plan).
- [X] Không chạm tệp hồ sơ quyền tác giả ngoài một liên kết trên dòng `hp-tools-link` có sẵn.
- [ ] Giả định «Phố Thị Trường 3D đã có đội»: kiểm bằng ảnh ở T014.
- Lưu ý (mức thấp): PR 3 phụ thuộc #1287, #1288 đã gộp.
