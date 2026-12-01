# Bảng kiểm chất lượng đặc tả: 015 – sa bàn tách lớp, thời tiết theo biến cố, thanh 5 nút

**Mục đích**: Kiểm đặc tả đủ và rõ trước khi lập kế hoạch.

**Ngày**: 2026-11-30

**Đặc tả**: [spec.md](../spec.md)

## Nội dung

- [x] Có hiện trạng đo được, ghi ngày đo và commit main (`1611d6ef`).
- [x] Viết cho người dùng của BizOn: giảng viên, sinh viên, đội.
- [x] Mỗi câu chuyện nối với chuẩn đầu ra (SR-2, SR-3, SR-6).
- [x] Ghi rõ nguồn cảm hứng và giới hạn: chỉ mượn ý, không chép hình hay mã.

## Độ hoàn chỉnh của yêu cầu

- [x] Không còn chỗ `[CẦN LÀM RÕ]`: 4 câu hỏi đã được Hương trả lời ngày 30/11/2026.
- [x] Yêu cầu kiểm được (FR-001…FR-010 đều có kịch bản hoặc tiêu chí thành công đi kèm).
- [x] Tiêu chí thành công đo được (sai lệch số, cỡ chữ, so ảnh, chồng lấn, khung hình).
- [x] Có trường hợp biên: chưa vào ván, sau vụ 6, biến cố mới, không có WebGL, chế độ «Chia chi tiết».
- [x] Phạm vi rõ: thời tiết và thanh 5 nút chỉ ở bản 3D; Tách lớp ở 3D và thẻ kết quả 2D, bản gọn.
- [x] Giả định ghi riêng.

## Sẵn sàng

- [x] Mỗi câu chuyện tự đứng được và thử độc lập được.
- [x] Không đổi engine, dữ liệu luật, nhật ký, CSV, ván lưu, điểm tổng (FR-008).
- [x] Giữ giới hạn «Nếu – Thì» 2 lần (FR-003).
