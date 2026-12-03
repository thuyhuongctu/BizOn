# Đặc tả tính năng: Đội C-suite đi cùng người chơi sang các sa bàn 3D còn trống, và một lối vào chung cho các sa bàn

**Nhánh**: `claude/dac-ta-018-nhan-vat`

**Ngày tạo**: 02/12/2026

**Trạng thái**: Đã làm xong (03/12/2026). PR 1 #1294, PR 2 #1298, PR 3 #1300, PR 4 #1301; T014–T016 hoàn thiện, SC-003 đạt (xem tasks.md).

**Đầu vào**: Chị nhắn: «Áp dụng skills 5 nhân vật nhóm C-suite ở Bến BizOn 3D di chuyển sang các game và nội dung liên quan». Trước đó chị hỏi: «Các nội dung liên quan cảng (logistics) tôi không thấy hiển thị? Có các sa bàn 3D trước đó.»

**Cách làm nhân vật:** theo skill `.claude/skills/nhan-vat-di-chuyen/`:
- năm vai đội dùng **tranh động**;
- không dùng mô hình có xương (chị đã bỏ ngày 30/11/2026);
- dùng lại mã sẵn có, không vẽ tờ sprite mới.

## Hiện trạng (đo ngày 02/12/2026, main ở `80cad1ef`)

### Năm vai đội và tờ tranh động

Năm vai đội gồm CEO Minh Long, CFO Thu Hà, CMO Mạnh Chi, COO Bảo Ngọc và Thư ký Gia Hân.
- Mỗi vai có đủ bốn tờ: `dung`, `di-truoc`, `di-ngang`, `di-sau`. Tệp nằm ở `assets/character/tranh-dong/<vai>-<động tác>-v2.webp`, kèm tệp `.json`.
- Không có tờ ngồi, không có tờ nói riêng cho năm vai (chỉ Lumina và thầy Tu Phan có tờ `noi`).

### Trang 3D đã có năm vai đi hoặc đứng bằng tranh động

| Trang | Mã dựng nhân vật | Cách hiện |
|---|---|---|
| Bến BizOn 3D (`hub-3d.html`) | `js/ben-bizon.js` + `js/ben-bizon-tranh-dong.js` | Đi, đứng, đội đi theo |
| Bật Nghiệp 3D (`BizOn Game 3D.html`), gồm khu cảng Cái Mép và chế độ «Trụ sở diorama» (`BizOn HQ Diorama.html` chuyển sang `?diorama=1`) | `taoTranhDong` | Đi, đứng |
| Bến Phù Sa 3D, Hộ Chiếu Thương Hiệu 3D, sảnh 2D | `js/bps3d.js`, `js/bps-hub.js`, `js/clay-hub.js` | Đi ba hướng |
| Hộ Chiếu Thương Hiệu/Mini 3D, Phố Thị Trường 3D | `bp-clay-cast.js` (biến `TD` có đủ 5 vai) | Đứng thở, đi |
| Hộ Chiếu Sầu Riêng 3D | `taoTranhDong` | «Bạn» và 4 bạn đội đi theo |
| 4 trang Văn phòng đội | `js/van-phong-doi-3d.js` | Đứng thở ở phòng mình |

### Trang 3D chưa có người, hoặc có chỗ dành cho đội mà còn trống

| Trang | Hiện trạng | Ghi chú |
|---|---|---|
| **Bàn họp chiến lược 3D** (`strategy-table-3d.html`, phòng «bí mật») | 5 ghế ghi tên CEO, CFO, CMO, COO, SEC, kèm máy tính bảng và tách trà, nhưng **ghế trống** | three.js nạp kiểu cũ (`three.min.js`), không phải module |
| **Phòng Hội đồng pitch 3D** (`lab/pitch-goi-von-3d.js`) | Có 3 thành viên Hội đồng và Lumina. **Đội đang pitch không có mặt**, dù đồng hồ pitch chia đúng 6 đoạn theo 5 vai (`giay_ceo_mo`, `giay_cmo`, `giay_cfo`, `giay_coo`, `giay_sec`, `giay_ceo_chot`) | Kiểu cũ, `PitchPhong3D.mount(...)` |
| **Xưởng gốm 3D** (`clay-factory-3d.html`, phòng «bí mật») | Mô hình xưởng, không có người | Kiểu cũ |
| Ra Khơi Cùng Lớp 3D (`ra-khoi-3d.html`) | Mỗi thuyền mang hình **nhà sáng lập doanh nghiệp** người chơi chọn | Nhân vật khác, **ngoài phạm vi** |

### Lối vào các sa bàn

Dò liên kết trên `index.html`, `games.html`, `giai-phap.html`, `huong-dan.html`, menu và chân trang:
- Không trang nào có một mục giới thiệu các sa bàn 3D hay nội dung logistics. Trang chủ chưa từng nhắc «Cái Mép».
- Bàn họp chiến lược 3D, Xưởng gốm 3D và Trụ sở diorama chỉ vào được từ menu «Bộ sưu tập 3D» **bên trong** Bật Nghiệp 3D.
- Phố Thị Trường 3D và Ra Khơi 3D chỉ có liên kết từ bên trong Hộ Chiếu Thương Hiệu.
- «Hành trình một trái sầu riêng» (`lab/hanh-trinh-sau-rieng.html`) và «Dây chuyền sầu riêng» chỉ có liên kết từ trang Hộ Chiếu Sầu Riêng.
- Video Cảng Cái Mép chỉ có ở `huong-dan.html#cang-cai-mep-moi`.

## Kịch bản người dùng và kiểm thử *(bắt buộc)*

### Câu chuyện 1 – Đội đứng trình bày trước Hội đồng ở phòng pitch 3D (Ưu tiên: P1)

**Đội** luyện pitch gọi vốn thấy chính năm vai của mình đứng trước bàn Hội đồng. Đến lượt vai nào nói thì người đó bước lên một bước, đứng trong vòng sáng và quay mặt về Hội đồng. Vai vừa nói xong lùi về hàng.

**Vì sao ưu tiên này:**
- Phòng pitch đang chạy trong lớp (đặc tả 010, 012). Đồng hồ đã chia đoạn theo vai nhưng trên màn hình chưa thấy ai nói.
- Thấy người đang nói giúp đội nhớ lượt và giúp cả lớp theo dõi khi chiếu lên màn.

**Chuẩn đầu ra:** thuyết trình và bảo vệ phương án kinh doanh, làm việc nhóm theo vai (`docs/chuan-dau-ra-va-rubric.md`).

**Cách thử độc lập:** mở `lab/pitch-goi-von.html`, bấm bắt đầu pitch, rồi chuyển đoạn bằng «Xong, chuyển vai». Xem người đứng trước bàn đổi theo đoạn.

**Kịch bản nghiệm thu:**
1. **Cho** phòng pitch 3D đã mở, **khi** chưa bắt đầu, **thì** năm vai đứng một hàng ngang trước bàn Hội đồng, quay lưng về máy quay (khung đầu `di-sau`), cùng khoảng cách tới máy quay, có bóng tròn dưới chân.
2. **Cho** đang ở đoạn «CFO», **khi** nhìn cảnh, **thì** CFO đứng trước hàng 0,6 đơn vị, trong vòng sáng. Bốn người còn lại mờ đi như cách Hội đồng làm với người không hỏi.
3. **Khi** chuyển sang đoạn kế, **thì** vai cũ đi lùi về chỗ bằng tờ `di-sau` hoặc `di-truoc` theo hướng so với máy quay, tốc độ 1,15 đơn vị mỗi giây. Vai mới bước lên.
4. **Cho** «giảm chuyển động» được bật, **thì** không ai bước. Người đang nói chỉ đổi chỗ tức thì và sáng lên.
5. **Cho** máy yếu hoặc bản phẳng, **thì** không lỗi JS. Bản phẳng (không 3D) giữ như hiện tại.

---

### Câu chuyện 2 – Năm vai ngồi đúng ghế ở Bàn họp chiến lược 3D (Ưu tiên: P2)

**Khách** và **sinh viên** mở Bàn họp chiến lược thấy đủ đội. CEO ở đầu bàn, CFO và CMO một bên, COO và Thư ký bên kia, mỗi người đứng sau ghế mang tên mình. Bấm vào một người thì người đó quay ra nhìn máy quay, hiện tên và vai bằng VI/EN.

**Vì sao ưu tiên này:** bàn đã có ghế ghi tên từng vai nhưng ghế trống, trông như cảnh chưa làm xong. Việc nhỏ, dùng lại mã sẵn có.

**Cách thử độc lập:** mở `strategy-table-3d.html`, xoay cảnh quanh bàn.

**Kịch bản nghiệm thu:**
1. **Cho** cảnh đã dựng, **thì** có 5 nhân vật, mỗi người đứng sau đúng ghế `chair_<VAI>`, chân chạm sàn, có bóng. Chiều cao theo `CAO_TRANH`: CEO 1,2 · CFO 1,12 · CMO 1,2 · COO 1,12 · Thư ký 1,1, nhân theo tỷ lệ của cảnh.
2. **Khi** xoay máy quay ra sau lưng một nhân vật, **thì** thấy đúng tranh sau lưng (khung đầu của `di-sau`), không thấy tranh mặt trước bị lật.
3. **Khi** bấm vào một nhân vật, **thì** hiện nhãn tên và vai. Nhãn đổi theo VI/EN.
4. **Cho** tờ sprite tải hỏng, **thì** dùng ảnh gốc tĩnh (`assets/character/solid/<vai>.webp`) như Văn phòng đội, không để trống, không lỗi JS.

---

### Câu chuyện 3 – Mục «Sa bàn 3D & logistics»: tìm được mọi sa bàn trong 2 lần bấm (Ưu tiên: P3)

**Khách**, **giảng viên** và **sinh viên** muốn xem các sa bàn 3D và nội dung logistics (cảng Cái Mép, kho lạnh, cửa khẩu, chuỗi cung ứng sầu riêng) mà không phải vào game trước.

**Vì sao ưu tiên này:** chị hỏi vì sao không thấy nội dung cảng và các sa bàn trước đây. Nội dung có thật nhưng không có lối vào từ trang chủ, menu hay trang Trò chơi.

**Chuẩn đầu ra:** hiểu chuỗi cung ứng và logistics xuất khẩu.

**Cách thử độc lập:** từ trang chủ, bấm menu «Trò chơi» rồi chọn «Sa bàn 3D & logistics», xem đủ các thẻ và bấm vào từng thẻ.

**Kịch bản nghiệm thu:**
1. **Cho** `games.html#sa-ban`, **thì** có 8–10 thẻ, mỗi thẻ có ảnh, một câu giới thiệu VI/EN và nút vào thẳng:
   - cảng Cái Mép trong Bật Nghiệp 3D;
   - sa bàn Hộ Chiếu Sầu Riêng 3D (cảng, kho lạnh, cửa khẩu);
   - video giới thiệu Cảng Cái Mép;
   - Hành trình một trái sầu riêng;
   - Dây chuyền sầu riêng;
   - Phố Thị Trường 3D;
   - Trụ sở diorama;
   - Bàn họp chiến lược 3D và Xưởng gốm 3D, giữ chữ «bí mật» (xem phần Làm rõ);
   - phim «Đưa trái ra biển».
2. **Cho** menu nhóm «Trò chơi», **thì** có mục «Sa bàn 3D & logistics», kèm một dòng mô tả.
3. **Cho** trang chủ, **thì** chỉ thêm tối đa một dòng liên kết dưới các thẻ game, vẫn ≤ 6 màn ở 1 440 px và ≤ 12 màn ở 390 px (đặc tả 017).
4. **Cho** mọi liên kết trong mục, **thì** mở được (không 404), và mỗi thẻ ghi rõ «Cần mã lớp từ 04/01/2027» với game thuộc phần trả phí (nguyên tắc II).

---

### Câu chuyện 4 – Đội đi tham quan Xưởng gốm 3D (Ưu tiên: P4)

**Khách** mở Xưởng gốm thấy COO Bảo Ngọc (vai phụ trách sản xuất) đi một vòng quanh xưởng, dừng ở từng máy. Bốn vai còn lại đứng xem ở cửa.

**Vì sao ưu tiên này:** xưởng đẹp nhưng vắng; COO là vai gắn với vận hành và sản xuất. Ít người vào phòng này nên xếp sau.

**Cách thử độc lập:** mở `clay-factory-3d.html`, quan sát 30 giây.

**Kịch bản nghiệm thu:**
1. **Thì** COO đi theo một vòng cố định, tốc độ 1,15 đơn vị mỗi giây. Tờ đi đổi theo hướng so với máy quay, đi sang trái thì lật gương. Không trượt chân, không xuyên qua máy.
2. **Thì** bốn vai còn lại đứng thở, quay mặt về phía xưởng.
3. **Cho** «giảm chuyển động», **thì** COO đứng yên ở khung đầu.

### Trường hợp biên

- **Máy yếu, điện thoại:** tải tờ sprite sau khi cảnh đã hiện (`napHet: false`); tải hỏng thì về ảnh tĩnh.
- **Ngoại tuyến (PWA):** tờ sprite đã có trong `sw.js` từ Bến BizOn; trang mới cần thêm thì đưa vào danh sách tải trước.
- **Trang kiểu cũ (`three.min.js`, không module):** không import được `js/ben-bizon-tranh-dong.js`. Cần một bản «tranh động kiểu cũ» dùng chung, tách từ phần đứng thở của `js/van-phong-doi-3d.js` và phần đi của `js/ben-bizon-tranh-dong.js`.
- **Phòng «bí mật»:** nếu chị muốn giữ bí mật thì vẫn thêm nhân vật nhưng không đưa vào mục Sa bàn.

## Yêu cầu

### Yêu cầu chức năng

**Nhân vật**
- **FR-001:** Năm vai dùng đúng bộ tờ `-v2` đang dùng ở Bến BizOn. Không vẽ tờ mới, không dùng mô hình có xương, không gọi dịch vụ tốn tiền.
- **FR-002:** Chọn tờ theo góc lệch giữa hướng nhân vật và máy quay, ngưỡng `0,27π` và `0,73π`. Tờ đi phát 24 khung mỗi giây, nhịp khung nhân theo `tốc độ / 1,15`, kẹp trong 0,6–1,7.
- **FR-003:** Chiều cao theo `CAO_TRANH`, tấm tranh cao bằng số ấy nhân 1,05. Có bóng tròn dưới chân. Đứng thành hàng thì cùng khoảng cách tới máy quay.
- **FR-004:** `prefers-reduced-motion: reduce`: không bước, không thở, chỉ khung đầu.
- **FR-005:** Tải hỏng hoặc máy không có WebGL thì dùng ảnh tĩnh, không lỗi JS, không chặn phần còn lại của trang.
- **FR-006:** Trang kiểu cũ dùng một tệp chung `js/tranh-dong-co-dien.js`, bản không module. Không chép mã riêng vào từng trang.

**Phòng pitch (P1)**
- **FR-007:** Người đứng trước hàng khớp với đoạn hiện tại của đồng hồ pitch: `ceo_mo` và `ceo_chot` là CEO, rồi CMO, CFO, COO, Thư ký.
- **FR-008:** Thêm vào API `PitchPhong3D.mount` mà không đổi cách gọi hiện có: thêm `doi()` hoặc `luotVai(vai)`. Bản phẳng không đổi.

**Lối vào (P3)**
- **FR-009:** `games.html#sa-ban` có đủ thẻ ở FR câu chuyện 3. Menu «Trò chơi» thêm một mục (nhóm còn trong khoảng 3–6 trang con).
- **FR-010:** Mỗi thẻ VI/EN, vùng chạm ≥ 44 px, không tràn ngang ở 360–390 px, tương phản ≥ 4,5 cả giao diện sáng lẫn tối.

**Chung**
- **FR-011:** Mỗi PR có test trong `test/*.test.js`, nâng `sw.js`, html-validate 0 lỗi trên tệp đã đổi.

### Thực thể chính

- **Vai đội:** `ceo`, `cfo`, `cmo`, `coo`, `sec`, mỗi vai có tên VI/EN và chiều cao.
- **Bộ tờ tranh động:** `dung`, `di-truoc`, `di-ngang`, `di-sau`, kèm `.json` (`khung`, `fps`, `quaLai`).
- **Đoạn pitch:** `{ doan, vai, conLaiDoan }` từ `lab/pitch-goi-von-core.js`.

## Tiêu chí thành công

### Kết quả đo được

- **SC-001:** Số trang 3D có chỗ dành cho đội mà còn trống: 3 → 0 (phòng pitch, Bàn họp, Xưởng gốm).
- **SC-002:** Mọi sa bàn 3D và nội dung logistics vào được từ trang chủ trong ≤ 2 lần bấm (hiện có trang phải vào game trước).
- **SC-003:** Không trang nào chậm hơn: thời điểm cảnh hiện lần đầu tăng không quá 150 ms trên máy giả lập 4G (đo bằng `perf-profile`).
- **SC-004:** Trong buổi pitch trên lớp, giảng viên và đội thấy được ai đang nói mà không cần nhìn đồng hồ. Kiểm bằng ảnh chụp từng đoạn.

## Giả định

- **Phố Thị Trường 3D đã có đội** qua `bp-clay-cast.js` (biến `TD` có đủ 5 vai). Em sẽ chụp khung để xác nhận khi lập kế hoạch. Nếu chưa hiện thì gộp vào câu chuyện 2.
- **Ra Khơi 3D giữ hình nhà sáng lập** trên thuyền, vì đó là nhân vật doanh nghiệp người chơi chọn, không phải đội C-suite.
- **Không có tờ ngồi:** ở Bàn họp, nhân vật **đứng sau ghế**. Muốn ngồi phải làm tờ mới, tốn công cụ tạo video, cần chị duyệt riêng.
- **Phòng «bí mật»:** đưa vào mục Sa bàn, giữ chữ «bí mật» trong tên (chị chọn 02/12/2026).

## Làm rõ

### Phiên 02/12/2026

- **H:** Làm theo thứ tự nào? → **Đ:** Phòng pitch (P1) → Bàn họp (P2) → mục Sa bàn (P3) → Xưởng gốm (P4).
- **H:** Hai phòng «bí mật» có đưa vào mục «Sa bàn 3D & logistics» không? → **Đ:** Đưa vào, giữ chữ «bí mật» trong tên.
- **H:** Ở Bàn họp, năm vai chưa có tờ ngồi, làm thế nào? → **Đ:** Đứng sau ghế của mình, dùng tờ đứng thở có sẵn. Không làm tờ mới.
- **H:** Ở phòng pitch, đội đứng thế nào? → **Đ:** Quay lưng về máy quay, nhìn Hội đồng. Người đang nói bước lên trong vòng sáng.

Ảnh hưởng tới yêu cầu:
- Câu chuyện 1: đội đứng **quay lưng**, dùng khung đầu của `di-sau` khi đứng yên. Kịch bản 1 đổi «đứng thở bằng tờ `dung`» thành «đứng quay lưng (khung đầu `di-sau`)». Người đang nói vẫn dùng `di-sau` khi bước lên.
- Câu chuyện 3: mục Sa bàn có hai phòng «bí mật».

### Ghi chú khi làm PR 1 (02/12/2026, PR #1294)

- Phòng Hội đồng 3D chỉ hiện ở phần **Hội đồng hỏi** (phần trình bày chạy đồng hồ trên trang 2D). Vì vậy «người đang nói»
  trong Câu chuyện 1 là **vai được Hội đồng hỏi** ở câu hiện tại: vai đó bước lên vòng sáng, các vai khác đứng tối hơn ở hàng sau.
- Bảng tên của Hội đồng nâng lên trên đầu các thành viên để đội đứng phía trước không che.

### Ghi chú khi làm PR 2 (03/12/2026)

- Ghế CEO trong mô hình quay lưng vào bàn (xoay ngược 180°): đã sửa cho quay mặt vào bàn như bốn ghế kia. Thảm nới từ 3,0 × 2,1
  lên 3,9 × 3,1 để năm người đứng sau ghế vẫn trên thảm.
- Đứng yên bằng khung đầu của tờ đi trông như đang bước dở; `js/tranh-dong-co-dien.js` nay tự chọn khung có hai bàn chân khép nhất
  (đo ở 12 % dưới cùng của hình) làm dáng đứng. Áp cho cả phòng pitch.
- `js/three-d-stage.js` có thêm móc `moiKhung(fn)` (gọi mỗi khung hình) để cập nhật tranh động; Xưởng gốm (PR 4) dùng lại.

### Ghi chú khi làm PR 3 (03/12/2026)

- Khóa mã lớp đã bật từ 02/12/2026, nên thẻ ghi «🔑 Cần mã lớp» (không kèm ngày) cho đúng 4 trang có cổng: Bật Nghiệp 3D,
  Hộ Chiếu Sầu Riêng 3D, Hành trình một trái sầu riêng, Dây chuyền sầu riêng. Video và phim ghi «✓ Miễn phí»; hai phòng bí mật
  ghi «🤫 Phòng bí mật»; Phố Thị Trường và Trụ sở diorama không gắn nhãn giá (trang không có cổng, chưa nằm trong Gói Khám phá).
- Ảnh thẻ: chụp màn hình thật của từng cảnh (tệp mới `assets/games/sa-ban/*.webp`); cảng, sa bàn chuỗi lạnh, video và dây chuyền
  dùng ảnh có sẵn.
- Trang chủ: liên kết mới đặt chung dòng với «Công cụ bổ trợ» (ngăn bằng «·») để vẫn ≤ 6 màn ở 1 440 px.
- Điện thoại: thẻ ngang gọn (ảnh nhỏ bên trái, bỏ nút riêng), 10 thẻ khoảng 2 màn thay vì 5.
