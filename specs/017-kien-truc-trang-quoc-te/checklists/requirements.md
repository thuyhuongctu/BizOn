# Bảng kiểm chất lượng đặc tả: Kiến trúc thông tin bizonland.com theo chuẩn quốc tế

**Mục đích:** soát độ đầy đủ và chất lượng của đặc tả trước khi lập kế hoạch.
**Ngày tạo:** 02/12/2026
**Đặc tả:** [spec.md](../spec.md)

## Chất lượng nội dung

- [X] Không đi vào chi tiết cài đặt (ngôn ngữ, framework, API).
  - Có nêu tên tệp và địa chỉ trang. Đó là **địa chỉ người dùng thấy** và **ràng buộc quyền tác giả** (không đổi địa chỉ), không phải cách cài đặt.
- [X] Tập trung vào giá trị cho người dùng: khách, sinh viên, giảng viên, lãnh đạo khoa, đối tác.
- [X] Người không làm kỹ thuật đọc được.
- [X] Đủ các mục bắt buộc.

## Độ đầy đủ của yêu cầu

- [X] Không còn dấu `[CẦN LÀM RÕ]`. Các điểm chỉ chị quyết được đưa sang bước làm rõ (tối đa 5 câu).
- [X] Yêu cầu kiểm được và không mơ hồ. FR-001 đến FR-012 đều có con số hoặc điều kiện đo được.
- [X] Tiêu chí thành công đo được: số mục menu, số màn hình, 404, ≤ 2 lần bấm, ≥ 80 % nhiệm vụ.
- [X] Tiêu chí thành công không gắn với công nghệ.
- [X] Mỗi câu chuyện có kịch bản nghiệm thu Cho / Khi / Thì.
- [X] Có trường hợp biên: trang ngoài phạm vi, trang chỉ có chrome, ngoại tuyến, màn 821–1 479 px, bàn phím, tin hết hạn.
- [X] Phạm vi rõ: không có tìm kiếm toàn trang, không có bảng giá công khai.
- [X] Có nêu phụ thuộc (#1281, #1282) và giả định.

## Sẵn sàng cho bước sau

- [X] Mọi yêu cầu chức năng có tiêu chí nghiệm thu.
- [X] Kịch bản bao quát các luồng chính: tìm đường, đọc pháp lý, hiểu trang chủ, đọc tin và hỏi đáp, vào thẳng trang con.
- [X] Tính năng đáp ứng các kết quả đo được ở mục Tiêu chí thành công.
- [X] Không rò chi tiết cài đặt vào đặc tả (xem ghi chú ở mục đầu).

## Ghi chú

- **Chuẩn đầu ra:** tính năng này phục vụ việc tìm đường trên website, không trực tiếp phục vụ chuẩn đầu ra trong `docs/chuan-dau-ra-va-rubric.md`. Gián tiếp, P3 rút ngắn đường từ trang chủ tới game (lối vào học).
