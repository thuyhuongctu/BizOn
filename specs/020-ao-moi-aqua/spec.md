# Đặc tả tính năng: Áo mới Aqua Splash 2027 cho bizonland.com, giữ giao diện Đất sét làm tùy chọn

**Nhánh**: `claude/ao-moi-aqua`

**Ngày tạo**: 04/12/2026

**Trạng thái**: Bản nháp, đã làm rõ, chờ chị duyệt

**Đầu vào**: Chị nhắn «đổi áo mới cho bizon (vẫn cho lựa chọn giao diện cũ như jemappellehuong.com)». Trước đó, ngày 04/12/2026, chị gửi tệp PDF tông màu năm mới và hỏi «có thể thay áo mới cho bizonland.com và jemappellehuong.com được không?». Chị chọn hướng A (Aqua Splash 2027, lối hai màu) và dặn «giữ giao diện màu đất sét cũ: chỗ cài đặt cho tùy chọn giao diện». jemappellehuong.com đã làm xong theo hướng ấy (PR #176, #177). Đặc tả này đem cùng hướng sang BizOn.

**Hướng thiết kế đã duyệt.** Bảng màu là quyết định của chị ngày 04/12/2026, nên không phải mở lại cổng ba hướng. Ba ảnh xem trước trong `xem-truoc/` chỉ để chị chọn **mức độ** áp dụng, xem câu hỏi Q2 và Q4.

## Hiện trạng (đo ngày 04/12/2026, main ở `d13ad07c`)

**Hệ màu.**
- Màu khai trong `:root` của `css/bizon-clay.css` (442 dòng, 82 mã hex khác nhau):
  - nền kem `--clay-bg #FBF4E8`, thẻ `--clay-card #FFFBF4`, khay `--clay-tray #F3E6CF`;
  - mực `--clay-ink #033337`, xanh `--clay-teal #006687`;
  - cam nhận diện `--clay-orange #E8762D`, nghệ `--clay-gold #FDA127`, chữ cam `--clay-accent #B04F17`;
  - năm màu đất sét phụ `--clay-c1..c5`;
  - bóng đất sét có ánh nâu `rgba(110,70,30,…)`.
- Bản tối «đất sét đêm» nằm ở `:root[data-theme="dark"]:not([data-default-lang="vi"])`. Game (trang ghi `data-default-lang="vi"`, 13 trang) không nhận bản tối này.
- `css/bizon-clay-chrome.css` do `scripts/build-clay-chrome.mjs` **tự sinh** từ `bizon-clay.css`, cho các trang công cụ cũ (biến màu, menu, chân trang).

**Số trang chịu ảnh hưởng.**
- 47 trang HTML nạp `css/bizon-clay.css`. Trong đó 42 trang nạp `js/bizon-boot.js` (bộ chọn sáng/tối và ngôn ngữ).
- 14 trang nạp `css/bizon-clay-chrome.css`, 13 trang nạp `css/clay-legacy.css`, 10 trang nạp `css/clay-tool-skin.css`.

**Màu viết cứng, không qua biến.** Số tệp chứa mã màu (HTML / css + js):

| Mã màu | HTML | css + js |
|---|---|---|
| `#033337` | 55 | 52 |
| `#006687` | 85 | 50 |
| `#E8762D` | 40 | 28 |
| `#F3E6CF` | 17 | 6 |
| `#FBF4E8` | 14 | 8 |
| `#FFFBF4` | 13 | 9 |

Ảnh xem trước cho thấy: đổi riêng biến thì nền, thẻ, menu, tiêu đề đã đổi. Những chỗ viết cứng vẫn giữ màu cũ, ví dụ thẻ hồng «Nhà trường · đối tác», dải sóng sông, nút cam.

**Chọn sáng/tối.**
- `js/bizon-boot.js` đọc `localStorage['bizon-theme']` và đặt `<html data-theme>` trước khi vẽ.
- Nút 🌙 nằm trên thanh menu `js/bizon-clay-nav.js`; trong bảng menu điện thoại có dòng «Sáng / tối».
- Chưa có chỗ chọn **bảng màu**.

**Phông.** `css/bizon-clay-fonts.css` tự chứa Be Vietnam Pro (chữ thường), Plus Jakarta Sans (tiêu đề) và IBM Plex Mono. Cả ba có bộ chữ tiếng Việt. `text-wrap` mới chỉ đặt ở 2 chỗ (`h1` và đoạn dẫn của `.clay-hero`).

**Mẫu tham chiếu đã chạy.** jemappellehuong.com, các tệp `assets/css/bang-mau.css` và `assets/js/site-chrome.js`:
- Đè biến bằng `html:not([data-bang-mau="dat-set"])` (không cần `!important`).
- Chọn «Aqua / Đất sét» trong ngăn kéo.
- Lưu ở `localStorage`, đồng bộ giữa các tab bằng sự kiện `storage`.
- Đoạn script đầu trang gắn thuộc tính trước khi vẽ nên không chớp màu.

## Kịch bản người dùng & kiểm thử *(bắt buộc)*

### Câu chuyện 1 – Khách mở bizonland.com thấy áo Aqua (Ưu tiên: P1)

Khách, sinh viên, giảng viên hay lãnh đạo khoa mở bất kỳ trang nội dung nào nạp `bizon-clay.css` (trang chủ, Trò chơi, Giải pháp, Giảng viên, Tin tức, Hỏi đáp, Chính sách…). Họ thấy nền xanh nước rất nhạt, thẻ trắng, mực xanh đậm, menu và chân trang cùng tông Aqua. Bố cục, chữ, ảnh nhân vật giữ nguyên.

**Vì sao ưu tiên này**: phần lớn lượt xem đi qua 47 trang này. Chỉ đổi biến ở một tệp là đổi được nhiều nhất với ít rủi ro nhất.

**Cách thử độc lập**: mở trang chủ, `games.html`, `giai-phap.html`, `tin-tuc.html` ở 1 440 px và 390 px khi chưa có lựa chọn nào trong `localStorage`. Đo màu tính toán của `body`, `#clay-nav .cn-bar` và `.clay-card`.

**Kịch bản nghiệm thu**:
1. **Cho** khách mới (`localStorage` trống), **Khi** mở `index.html`, **Thì** nền `body` là `#F2F9F9`, mực tiêu đề là `#0F2E30`, xanh liên kết là `#0E6A6F`.
2. **Cho** khách mới, **Khi** mở trang ở 360 px, **Thì** không tràn ngang và mọi cặp chữ/nền đạt tương phản ≥ 4,5.
3. **Cho** khách mới, **Khi** mở một game (`data-default-lang="vi"`, ví dụ `bat-nghiep-3d.html`), **Thì** màu nhận diện của game không đổi.

---

### Câu chuyện 2 – Người thích giao diện cũ chọn «Đất sét» (Ưu tiên: P1)

Giảng viên đã quen màu kem đất sét, hoặc đang chiếu bài giảng có ảnh chụp màn hình cũ, mở bảng menu và chọn **Giao diện: Aqua / Đất sét**. Trang về đúng bảng màu cũ, không chớp màu. Lựa chọn được nhớ khi chuyển trang, tải lại, và đồng bộ sang các tab khác.

**Vì sao ưu tiên này**: chị dặn phải giữ giao diện cũ làm lựa chọn. Thiếu câu này thì P1 đổi áo là ép mọi người.

**Cách thử độc lập**: trên trang chủ, bấm chọn «Đất sét», rồi mở `games.html` ở cùng tab và ở tab thứ hai.

**Kịch bản nghiệm thu**:
1. **Cho** khách đang ở Aqua, **Khi** chọn «Đất sét», **Thì** `<html data-bang-mau="dat-set">` được gắn, nền `body` là `#FBF4E8` và `localStorage['bizon-bang-mau'] = 'dat-set'`.
2. **Cho** đã chọn «Đất sét», **Khi** mở trang khác hoặc tải lại, **Thì** trang vẽ thẳng bằng màu Đất sét, không thấy khung hình Aqua nào trước đó (đo ở khung đầu).
3. **Cho** hai tab cùng mở, **Khi** đổi giao diện ở tab 1, **Thì** tab 2 đổi theo mà không cần tải lại.
4. **Cho** người dùng bàn phím hoặc trình đọc màn hình, **Khi** tới bộ chọn, **Thì** hai lựa chọn có nhãn VI/EN, trạng thái đang chọn được đọc ra (`aria-pressed`), vùng chạm ≥ 44 px.

---

### Câu chuyện 3 – Bản tối Aqua (Ưu tiên: P2)

Sinh viên học buổi tối, hoặc máy để chế độ tối, thấy bản tối Aqua: nền `#0B1C1E`, mực sáng `#E4F2F2`, nhấn `#85CED1`. Chọn «Đất sét» trong chế độ tối thì về đúng «đất sét đêm» hiện có.

**Vì sao ưu tiên này**: bản tối đất sét đã có, nên thiếu bản tối Aqua sẽ lộ ra ngay ở máy để chế độ tối. Câu này vẫn đứng riêng được sau P1.

**Cách thử độc lập**: Playwright `colorScheme: 'dark'`, rồi đổi bằng nút 🌙 trên ba trang.

**Kịch bản nghiệm thu**:
1. **Cho** máy ở chế độ tối và Aqua, **Khi** mở trang chủ, **Thì** nền là `#0B1C1E` và tương phản chữ ≥ 4,5.
2. **Cho** đang ở Aqua tối, **Khi** chọn Đất sét, **Thì** về đúng màu «đất sét đêm» hiện có.

---

### Câu chuyện 4 – Màu viết cứng ở các trang chính theo kịp áo mới (Ưu tiên: P3)

Những khối còn giữ màu cũ khi đã ở Aqua (thẻ hồng, dải sóng, nút cam, khối hero kem) được đưa về biến. Chúng đổi theo giao diện đang chọn và giữ nguyên khi chọn Đất sét.

**Vì sao ưu tiên này**: không có câu này thì Aqua «loang lổ». Nhưng P1 và P2 đã dùng được trước khi làm xong.

**Cách thử độc lập**: bộ test quét màu nền và màu chữ tính toán của mọi phần tử nhìn thấy trên 10 trang chính. Ở Aqua thì không còn màu thuộc danh sách màu Đất sét (trừ danh sách ngoại lệ có lý do). Ở Đất sét thì ảnh chụp trùng ảnh trước khi đổi (sai lệch ≤ 1 %).

**Kịch bản nghiệm thu**:
1. **Cho** Aqua, **Khi** quét `index.html`, **Thì** không phần tử nào có nền `#FBF4E8`, `#FFFBF4` hay `#F3E6CF`.
2. **Cho** Đất sét, **Khi** chụp `index.html`, **Thì** ảnh khớp ảnh trước khi đổi.

---

### Câu chuyện 5 – Trang công cụ cũ và chữ không rớt cuối dòng (Ưu tiên: P3)

Các trang công cụ dùng `bizon-clay-chrome.css`, `clay-legacy.css`, `clay-tool-skin.css` (Văn phòng, Lớp học, công cụ bổ trợ…) nhận cùng bộ chọn và cùng áo. Tiêu đề và đoạn văn ở mọi trang đổi áo không còn một hai chữ rớt xuống dòng cuối (`text-wrap: balance` cho tiêu đề, `pretty` cho đoạn văn).

**Cách thử độc lập**: chạy `scripts/build-clay-chrome.mjs`, mở 3 trang công cụ, kiểm màu nền và bộ chọn. Đo trên 10 trang chính, ở 390 px và 1 440 px, số dòng cuối của `h1`, `h2`, `p` chỉ có một từ.

**Kịch bản nghiệm thu**:
1. **Cho** Aqua, **Khi** mở `van-phong-doi.html`, **Thì** menu và nền theo Aqua, và bộ chọn có mặt.
2. **Cho** 10 trang chính, **Khi** đo ở 390 px, **Thì** không tiêu đề nào có dòng cuối chỉ một từ.

### Trường hợp biên

- `localStorage` bị chặn (chế độ riêng tư Safari): mặc định Aqua, bộ chọn vẫn đổi được trong phiên, không lỗi JS.
- `localStorage` chứa giá trị lạ cho `bizon-bang-mau`: coi như Aqua.
- Trang có `:root{…}` riêng đè màu (một số trang công cụ): Aqua phải thắng mà không dùng `!important`, cùng cách đè như JMH với độ ưu tiên (0,1,1) và (0,2,1).
- Ảnh, video, tranh nhân vật có nền kem: **không sửa ảnh gốc**. Nếu lệch tông rõ thì làm bản `-v2` riêng, ghi trong kế hoạch.
- In trang (`@media print`): giữ nền trắng như hiện tại.
- Trang chủ đổi thì `academia3d-v2.html` phải đổi trùng byte.

## Yêu cầu *(bắt buộc)*

### Yêu cầu chức năng

- **YC-001**: Aqua là giao diện mặc định cho mọi trang nạp `css/bizon-clay.css` hoặc `css/bizon-clay-chrome.css`, sáng và tối. Giữ `--clay-orange`, `--clay-gold`, `--clay-accent`, `--clay-c2..c4` (màu nhấn cam, vàng, hồng, bạc hà) ở cả hai giao diện; giữ kiểu khối đất sét, chỉ đổi màu bóng.
- **YC-002**: Đất sét là lựa chọn, lưu ở `localStorage['bizon-bang-mau']` (`'dat-set'`; thiếu hoặc giá trị khác là Aqua). Thuộc tính `<html data-bang-mau="dat-set">` được gắn trong `js/bizon-boot.js` trước khi vẽ.
- **YC-003**: Bộ chọn «Giao diện: Aqua / Đất sét» có mặt ở mọi trang có menu đất sét, song ngữ VI/EN, có `aria-pressed`, vùng chạm ≥ 44 px, và đồng bộ giữa các tab qua sự kiện `storage`. Bộ chọn nằm trong bảng menu (`.cn-panel`), dưới dòng «Sáng / tối».
- **YC-004**: Game và cảnh 2D/3D có màu nhận diện riêng (trang `data-default-lang="vi"`, các trang 3D) không đổi màu trong đợt này, kể cả sảnh game 2D.
- **YC-005**: Mọi cặp chữ/nền ở cả hai giao diện, sáng và tối, đạt tương phản ≥ 4,5 (chữ lớn ≥ 3).
- **YC-006**: Chọn Đất sét thì các trang trông đúng như trước khi đổi (ảnh chụp sai lệch ≤ 1 %).
- **YC-007**: Tiêu đề dùng `text-wrap: balance`, đoạn văn dùng `text-wrap: pretty`, ở cả hai giao diện.
- **YC-008**: Không thêm phông gọi từ máy chủ ngoài; phông tự chứa, đủ dấu tiếng Việt.

### Thực thể chính

- **Bảng màu** (`aqua` | `dat-set`): độc lập với **chế độ sáng/tối** (`light` | `dark`). Bốn tổ hợp đều phải chạy.

## Tiêu chí thành công *(bắt buộc)*

- **TC-001**: Ở 10 trang chính, Aqua sáng và Aqua tối đều 0 cặp chữ/nền dưới ngưỡng tương phản (đo bằng axe-core).
- **TC-002**: Chọn Đất sét rồi chụp 10 trang chính: sai lệch so với ảnh chụp trước khi đổi ≤ 1 %.
- **TC-003**: Chuyển bảng màu không chớp: khung hình đầu đã đúng màu ở 100 % lượt đo.
- **TC-004**: Ở Aqua, số phần tử nhìn thấy còn màu nền thuộc bảng Đất sét trên 10 trang chính là 0, trừ danh sách ngoại lệ ghi lý do.
- **TC-005**: Không trang nào tràn ngang ở 360–390 px; `html-validate` 0 lỗi trên tệp đã đổi.

## Nối với chuẩn đầu ra

Tính năng này đổi giao diện, không đổi cách học hay luật chơi, nên không nối với chuẩn đầu ra nào trong `docs/chuan-dau-ra-va-rubric.md`. Nó phục vụ nguyên tắc III của hiến chương (tương phản, điện thoại) và nhận diện thương hiệu.

## Giả định

- **Màu Aqua:** dùng đúng các mã đã chạy trên jemappellehuong.com. `#85CED1` là giá trị gần đúng của PANTONE 14-4812 Aqua Splash; mã chính thức nằm trong Pantone Connect (trả phí).
- **Tên khóa lưu:** `bizon-bang-mau`, theo nếp `bizon-theme` và `bizon-lang`. Không dùng chung khóa với JMH vì hai tên miền có `localStorage` riêng.
- **Phông:** giữ Be Vietnam Pro và Plus Jakarta Sans cho cả hai giao diện, vì đã tự chứa và đủ dấu. Đổi phông không nằm trong yêu cầu của chị.
- **Cách đè:** đè biến theo mẫu JMH (`html:not([data-bang-mau="dat-set"])`), viết trong `css/bizon-clay.css` để `build-clay-chrome.mjs` sinh luôn sang `bizon-clay-chrome.css`.

## Làm rõ

### Phiên 04/12/2026

- **Q1. Màu cam nhận diện trong áo Aqua?** → **Giữ cam làm nhấn** (ảnh `xem-truoc/b-aqua-giu-cam.jpg`).
  - Đổi sang Aqua: nền, thẻ, khay, mực, xanh liên kết, chân trang, bóng.
  - Giữ nguyên: `--clay-orange`, `--clay-gold`, `--clay-accent` và các nút cam (nút «Chơi thử miễn phí» trên menu, `.clay-btn-orange`).
  - Bốn màu đất sét phụ `--clay-c2..c4` (vàng, hồng, bạc hà) giữ nguyên làm màu thẻ nhấn. Riêng `--clay-c1` và `--clay-c5` đổi sang sắc Aqua.
- **Q2. Phạm vi?** → **Trang web; game giữ màu.**
  - Áp cho trang nạp `bizon-clay.css` hoặc `bizon-clay-chrome.css`, và các trang công cụ dùng `clay-legacy.css`, `clay-tool-skin.css`.
  - Game 2D/3D, sảnh game và trang `data-default-lang="vi"` giữ màu nhận diện của khu hay vai.
- **Q3. Bộ chọn đặt ở đâu?** → **Trong bảng menu**, ngay dưới dòng «Sáng / tối» của `js/bizon-clay-nav.js`, như ngăn kéo của jemappellehuong.com. Trang Tuyên bố tiếp cận (`tiep-can.html`) thêm một dòng giải thích cách đổi.
- **Q4. Kiểu khối đất sét?** → **Giữ khối đất sét.** Giữ bo góc, bóng trong, viền dày. Chỉ đổi màu bóng từ ánh nâu `rgba(110,70,30,…)` sang ánh xanh `rgba(15,46,48,…)`.

**Yêu cầu sửa theo câu trả lời:**
- YC-001 thêm: «Giữ `--clay-orange`, `--clay-gold`, `--clay-accent`, `--clay-c2..c4` ở cả hai giao diện.»
- YC-003 thêm: «Bộ chọn nằm trong bảng menu (`.cn-panel`), dưới dòng Sáng/tối.»
- YC-004 thêm: «Sảnh game 2D cũng giữ màu.»
