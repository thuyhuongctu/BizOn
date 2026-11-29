# Nghiên cứu: Phạm vi miễn phí và cấp phép

Ngày: 29/11/2026. Các câu «CẦN LÀM RÕ» đã được Hương trả lời (spec, mục Làm rõ). Mục này ghi các lựa chọn kỹ thuật.

## 1. Kiểm quyền ở đâu
- **Quyết định:** RPC `bizon_kiem_quyen` trên Supabase, gọi bằng khóa anon; cổng trình duyệt chỉ hiển thị kết quả.
- **Lý do:** kho công khai, nên mọi kiểm tra chỉ ở trình duyệt đều đọc và sửa được. Máy chủ là nơi duy nhất giữ được giấy phép.
- **Đã cân nhắc:** mã ký sẵn (JWT tự ký) kiểm ngoại tuyến. Bỏ vì cần quản lý khóa bí mật và không thu hồi được khi giấy phép bị hủy.

## 2. Gắn cổng vào trang khóa bản quyền
- **Quyết định:** một dòng `<script src="js/cong-giay-phep.js" defer data-game="…">` trước `</body>`; cổng dùng Shadow DOM.
- **Lý do:** Hương cho phép đúng một dòng nạp. Shadow DOM tách CSS và DOM của cổng khỏi trang, không đổi hành vi của khối mã cũ.
- **Đã cân nhắc:** chèn cổng qua `sw.js` (sửa HTML khi phục vụ). Bỏ vì không chạy lần đầu khi chưa có service worker, và khó test.

## 3. Nhớ quyền ngoại tuyến
- **Quyết định:** `localStorage`, hạn nhớ 10 ngày kể từ lần xác nhận gần nhất, không vượt ngày hết hạn của giấy phép.
- **Lý do:** lớp học ở Cần Thơ hay mất mạng; 10 ngày nằm trong khoảng 7–14 ngày Hương duyệt.

## 4. Chống dò mã
- **Quyết định:** dùng lại bảng `key_check_attempts` và mẫu giới hạn của `bizon_check_key_gate` (đếm theo IP, chặn khi quá ngưỡng trong cửa sổ thời gian).
- **Lý do:** đã chạy thật, đã qua rà soát bảo mật 03/11/2026.

## 5. Giấy phép chuyển tiếp
- **Quyết định:** migration tạo một dòng `bizon_giay_phep` loại `chuyen_tiep`, hết hạn 30/6/2027, và gắn mọi lớp đang có trong `instructor_class_access`.
- **Lý do:** một lệnh, dễ kiểm, dễ thu hồi (đổi ngày hết hạn của một dòng).

## 6. Bản app Android và Google Play
- **Quyết định:** cổng không hiện giá hay đường dẫn mua khi chạy trong app; chỉ ghi «Nhập mã lớp do trường cấp».
- **Lý do:** tránh bị coi là bán nội dung số ngoài hệ thống thanh toán của Google Play. Hương đọc lại chính sách trước khi phát hành bản app có cổng.
