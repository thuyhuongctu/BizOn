# Đặc tả 019 – Hoạt cảnh 3D «Một vòng pitch mẫu»

**Nhánh**: `claude/hoat-canh-pitch` · **Ngày**: 03/12/2026 · **Trạng thái**: đã làm xong (một PR, chờ duyệt)

## Mô tả của chị

«Dựng hoạt cảnh pitching như MV mới nhất của bizonland.com» (MV «The Symphony of Decisions», 30/11/2026: thế giới đất sét 3D,
chữ tựa lớn, máy quay lướt cảnh, pháo giấy).

## Làm rõ (03/12/2026, chị chọn)

- H: Hoạt cảnh kể gì? → Đ: **Một vòng pitch mẫu** khoảng 90 giây: đội 5 vai lần lượt trình bày, Hội đồng hỏi 3 câu bằng giọng thu
  của chị, Lumina gõ chuông, kết bằng lời mời vào phòng luyện.
- H: Nhạc nền? → Đ: **«The Symphony of Decisions»**, nhỏ dưới lời Hội đồng, lớn ở chữ tựa và cảnh kết.
- H: Mấy thứ tiếng, đặt ở đâu? → Đ: **VI + EN**, gắn nút «Xem hoạt cảnh mẫu» ở phòng luyện pitch và thêm vào Kho âm nhạc.

## Hiện trạng (đo 03/12/2026)

- Phòng luyện pitch (`lab/pitch-goi-von.html`) có Phòng Hội đồng 3D (`lab/pitch-goi-von-3d.js`) với đội C-suite bằng tranh động
  (đặc tả 018) và giọng thu thật VI/EN cho 40 câu hỏi + 10 phản ứng (#1307, #1308). Chưa có video nào cho thấy một vòng pitch.

## Câu chuyện người dùng

### Câu chuyện 1 – Sinh viên xem một vòng pitch mẫu trước khi vào phòng (P1)

**Sinh viên** mở phòng luyện pitch, bấm «🎬 Xem hoạt cảnh mẫu» và xem 90 giây: đội trình bày theo sáu đoạn (CEO mở màn, CMO, CFO,
COO, Thư ký, CEO chốt), Hội đồng hỏi ba câu (thầy Tu Phan, Victor Lâm, Minh Khang), Lumina giữ giờ.

**Cách thử độc lập**: mở `lab/pitch-goi-von.html`, bấm mục hoạt cảnh, phát video; đổi EN thì video đổi sang bản tiếng Anh.

**Kịch bản nghiệm thu**:
1. **Cho** trang tiếng Việt, **khi** mở mục hoạt cảnh, **thì** có video tiếng Việt 720p, ảnh bìa, phụ đề VI; chưa bấm phát thì không tải video.
2. **Cho** trang đổi sang EN, **thì** video, ảnh bìa và phụ đề đổi sang bản tiếng Anh.
3. **Cho** video, **thì** lời Hội đồng là giọng thu thật (cùng tệp với phòng pitch), lời đội là tên sáu đoạn của phòng pitch,
   không có nội dung kinh doanh bịa; dài 80–100 giây; có tiếng.

### Câu chuyện 2 – Khách xem hoạt cảnh trong Kho âm nhạc (P2)

**Khách** mở Kho âm nhạc, thấy mục «Hoạt cảnh 3D «Một vòng pitch mẫu»» cạnh MV «The Symphony of Decisions», xem bản tiếng Việt
(phụ đề VI/EN), có liên kết bản tiếng Anh và vào phòng luyện pitch.

### Câu chuyện 3 – Phòng Hội đồng thành sa bàn đất sét (P2)

Chị nói thêm (03/12/2026): «Ý tôi bạn tạo sa bàn 3D cho phòng pitching hoặc dựng cảnh 3D». **Sinh viên** vào phần hỏi đáp của
phòng luyện pitch thấy phòng Hội đồng là một sa bàn đất sét: đế ba lớp, sàn gỗ, cửa sổ nhìn ra sông Hậu, bục Hội đồng, thảm đỏ
cho đội, màn chiếu báo phần đang làm, giàn đèn rọi người đang trả lời, hai khán đài khán giả đất sét, cây xanh, đồng hồ, chuông
của Lumina. Hoạt cảnh dựng trong chính sa bàn này, mở bằng toàn cảnh từ trên cao.

Hiện trạng trước khi đổi (đo 03/12/2026): phòng 3D chỉ có một mặt phẳng sàn, một mặt phẳng tường, biển tên, bàn và ba ghế khối.

**Cách thử độc lập**: mở `lab/pitch-goi-von.html?3d=1`, vào hỏi đáp; thêm `&saban=0` để so với phòng phẳng cũ.

**Kịch bản nghiệm thu**:
1. **Cho** trình duyệt có WebGL, **khi** vào hỏi đáp, **thì** phòng 3D là sa bàn, màn chiếu ghi «Hỏi đáp với Hội đồng», đèn rọi
   vị trí của vai đang trả lời; bản EN đổi chữ màn chiếu và bảng tên sa bàn.
2. **Cho** điện thoại (màn cảm ứng), **thì** không bật bóng đổ; 360 px không tràn ngang, không lỗi JS.
3. **Cho** `?saban=0`, **thì** phòng phẳng cũ chạy như trước.
4. **Cho** hoạt cảnh, **thì** màn chiếu đổi theo sáu phần trình bày, sang «Hỏi đáp» ở phần hỏi, khán giả vỗ tay ở cảnh kết.

## Yêu cầu

- **FR-001**: Video dựng tất định từ Phòng Hội đồng 3D thật (cùng mã với phòng pitch), khổ 1920×1080, 30 khung/giây, kèm bản 720p.
- **FR-002**: Tiếng: giọng thu thật `assets/audio/pitch/<lang>/`, nhạc `assets/audio/symphony-of-decisions-v2.mp3` tự hạ khi có lời.
- **FR-003**: Phụ đề WebVTT VI và EN theo cùng mốc cho mỗi bản.
- **FR-004**: Bản 1080p không đưa lên trang (`khong-deploy.txt`); trang dùng bản 720p.
- **FR-005**: Không ghi đè ảnh, video gốc; `index.html` không đổi.
- **FR-006**: Sa bàn chỉ dùng hình khối Three.js lõi (không tải mô hình, không tải ảnh, không gọi mạng), không đổi toạ độ có sẵn của phòng (bàn z = 0, đội z = 4,6, Lumina x = −9,6); có lối tắt `?saban=0`.

## Tiêu chí thành công

- **SC-001**: Hai video VI/EN dài 80–100 giây, có tiếng, đạt `scripts/kiem-video.mjs`.
- **SC-002**: Mục hoạt cảnh trên trang pitch tải video chỉ khi bấm phát (preload none), đổi bản theo ngôn ngữ.
