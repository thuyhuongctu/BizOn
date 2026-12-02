# Kế hoạch triển khai: Kiến trúc thông tin bizonland.com theo chuẩn website quốc tế

**Nhánh**: `claude/kien-truc-trang-quoc-te` | **Ngày**: 02/12/2026 | **Đặc tả**: [spec.md](spec.md)

## Tóm tắt

Gom menu 10 mục phẳng thành **5 nhóm thả xuống** cùng nút «Chơi thử miễn phí». Chân trang đổi sang chuẩn quốc tế: 5 cột khớp menu, hàng mạng xã hội, hàng pháp lý. Thêm 3 trang chính còn thiếu:
- Điều khoản sử dụng (`dieu-khoan.html`);
- Tin tức (`tin-tuc.html`);
- Hỏi đáp (`hoi-dap.html`).

Sắp lại trang chủ theo 8 khối, ngắn còn ≤ 6 màn hình. Cuối cùng, cho các trang con cùng một khung: breadcrumb, h1, đoạn dẫn, «Bước tiếp theo».

**Không đổi địa chỉ trang nào.** Menu, chân trang và breadcrumb đọc chung **một tệp dữ liệu sơ đồ trang**, nên thêm hay đổi trang chỉ sửa một chỗ.

## Bối cảnh kỹ thuật

- **Nền tảng:** trang tĩnh HTML/CSS/JS thuần, không có bước build (nguyên tắc III), chạy trên GitHub Pages, có PWA (`sw.js`).
- **Menu và chân trang hiện tại:**
  - `js/bizon-clay-nav.js` (230 dòng) và `js/bizon-clay-footer.js` (93 dòng) tự chèn vào **59 trang**;
  - CSS nằm ở `css/bizon-clay.css`;
  - `css/bizon-clay-chrome.css` được sinh bằng `scripts/build-clay-chrome.mjs` cho trang công cụ cũ.
- **Song ngữ:** `data-en` cùng `js/bizon-clay-i18n.js` / `js/bizon-lang.js`.
- **Kiểm thử:**
  - `node scripts/run-tests.mjs` cùng Playwright (Chromium có sẵn);
  - `npx --yes html-validate@8.24.1`;
  - 16 bộ test hiện có chạm chân trang và ~23 bộ chạm menu. Các bộ này phải chạy lại và sửa kỳ vọng khi cấu trúc đổi.
- **Phụ thuộc:** PR #1281 (menu đủ mục, CSS điểm ngắt) và #1282 (biến `--clay-fs-h2`, `--clay-fs-lead`) gộp trước.

## Thiết kế chi tiết

### Nền chung: dữ liệu sơ đồ trang `js/bizon-site-map.js` (PR 1)

Tệp mới, chạy theo kiểu UMD và gắn vào `window.BZ_SITE`, gồm:
- **`groups`:** 5 nhóm `{ id, vi, en, items: [{ href, vi, en, dvi, den }] }`, theo đúng bảng ở câu chuyện 1 của đặc tả. `dvi` và `den` là dòng mô tả.
- **`cta`:** `{ href: 'ben-phu-sa.html', vi: 'Chơi thử miễn phí', en: 'Try it free' }`.
- **`legal`:** Điều khoản, Chính sách dữ liệu, Tiếp cận, Sơ đồ trang.
- **`social`:** `[{ id: 'youtube', href: 'https://www.youtube.com/@jemappellehuong', vi: 'YouTube', en: 'YouTube' }]`. Thêm kênh khác khi chị gửi link.
- **`groupOf(path)`:** trả về nhóm và trang con của một địa chỉ. Hàm này đọc thêm `<meta name="bizon-nav-current">` đang có, để trang con chỉ định mục cha.

Tệp được nạp trước `bizon-clay-nav.js` và `bizon-clay-footer.js`. Nếu tệp không có, chẳng hạn trang cũ chưa thêm thẻ script, nav và footer **tự nạp nó** bằng một thẻ script chèn động cùng thư mục gốc, nên không phải sửa tay 59 trang.

### Câu chuyện 1 – Menu 5 nhóm (PR 1)

**Máy tính (≥ 821 px):**
- Thanh menu gồm logo, 5 nút nhóm, rồi cụm bên phải (VI/EN, sáng/tối, tải app, nút CTA).
- Mỗi nút nhóm là `<button type="button" aria-expanded aria-controls>` theo **mẫu disclosure**, không dùng role `menu`. Nút mở một bảng `.cn-drop`, trong đó mỗi trang con có nhãn đậm và một dòng mô tả.
- Mở bằng bấm hoặc Enter/Space. Rê chuột chỉ mở trên thiết bị có `hover:hover`, có trễ ngắn để khỏi nhấp nháy. Esc, bấm ra ngoài, hoặc mở nhóm khác thì đóng.
- 5 nhóm ngắn hơn 10 mục cũ (ước ~520 px), nên **bỏ hàng 2** của #1281. Từ 821 px, menu nằm gọn trên một hàng.

**Điện thoại (≤ 820 px):** giữ nút ☰. Bảng `cn-panel` đổi thành 5 khối có tiêu đề nhóm, trang con xếp dưới, mỗi mục ≥ 44 px.

**Đánh dấu vị trí:** nhóm chứa trang hiện tại có lớp `is-current`; trang con có `aria-current="page"`.

**Nút CTA:** «Chơi thử miễn phí» / «Try it free». Bảng tải app giữ nguyên.

**Không đụng** `js/site-nav.js` (thuộc hồ sơ quyền tác giả).

**Test:**
- **Mới:** `test/menu-nhom.test.js`.
- **Sửa kỳ vọng:** `menu-trang-chu`, `menu-dien-thoai`, `menu-du-muc-may-tinh` (bỏ kiểm hàng 2), `clay-nav-sync`, `vung-cham-44`, `dien-thoai-vung-cham`. Mọi chỗ khác đang đếm «10 mục» cũng sửa theo.

### Câu chuyện 2 – Chân trang và Điều khoản (PR 2)

- **`js/bizon-clay-footer.js`** đọc `BZ_SITE` và dựng:
  - khối thương hiệu: logo, câu giới thiệu, nút VI/EN;
  - 5 cột nhóm (≤ 820 px thì thành `<details>` gập/mở);
  - hàng mạng xã hội (biểu tượng SVG nội tuyến, có `aria-label`, `target="_blank" rel="noopener"`);
  - hàng pháp lý: © năm hiện tại BizOn, Điều khoản, Chính sách dữ liệu, Tiếp cận, Sơ đồ trang.
- **Trang `dieu-khoan.html`:** khung giống `chinh-sach.html`, gồm h1, ngày hiệu lực, mục lục neo, 8 mục:
  1. Phạm vi;
  2. Gói Khám phá và mã lớp, trích đúng câu chữ trang Chính sách và đặc tả 013;
  3. Tài khoản và dữ liệu, dẫn sang Chính sách;
  4. Quyền tác giả nội dung;
  5. Quy tắc sử dụng;
  6. Giới hạn trách nhiệm;
  7. Thay đổi điều khoản;
  8. Liên hệ.

  Trang có canonical và được thêm vào `sitemap.xml`.
- **Sơ đồ trang:** dùng `sitemap.xml` sẵn có, hoặc một trang `so-do-trang.html` sinh từ `BZ_SITE`. Em đề xuất trang HTML vì người đọc được; nội dung trang dựng bằng JS từ dữ liệu.
- **Test:**
  - **Mới:** `test/chan-trang-chuan.test.js`.
  - **Sửa kỳ vọng:** 16 bộ chạm chân trang (đổi số cột, tên cột).

### Câu chuyện 3 – Trang chủ 8 khối (PR 3)

- **Tệp:** `index.html`, chép y hệt sang `academia3d-v2.html`. Chỉ sắp lại khối và nội dung; giữ nguyên logic vào lớp, mã lớp, kiểm tra ngôn ngữ, viên tin theo ngày.
- **Thứ tự khối:**
  1. hero;
  2. ba lối vào theo đối tượng (giữ `.hp-paths` hay khối tương đương);
  3. dải bằng chứng nhanh, lấy số từ `bang-chung.html`, mỗi con số có liên kết nguồn;
  4. 4 thẻ sản phẩm;
  5. 3 bước cách hoạt động;
  6. nghiên cứu & đội ngũ;
  7. 3 tin mới, đọc từ `js/tin-tuc-data.js` (PR 4). Nếu PR 4 chưa có thì đọc 3 viên tin hiện tại;
  8. lời mời cuối trang.
- **Phần dời đi:** các khối dài hiện có («Học kinh doanh bằng những quyết định có hệ quả» và các khối khác) chuyển sang trang con hợp nhóm (`games.html`, `truong-hoc-thuat.html`, `giai-phap.html`). Trang chủ giữ bản tóm tắt và liên kết «Xem thêm». **Không xóa nội dung.**
- **Test:**
  - **Mới:** `test/trang-chu-8-khoi.test.js` đo số màn hình, thứ tự khối, phần tử bấm được ở màn đầu, `index == academia3d-v2`.
  - **Sửa kỳ vọng:** `trang-chu*`, `gon-trang-chu`, `tin-moi-umk`, `nhac-symphony-of-decisions`, `ngay-nha-giao-20-11`, `loi-vao-tu-hoc`.

### Câu chuyện 4 – Tin tức và Hỏi đáp (PR 4)

- **`js/tin-tuc-data.js` (`window.BZ_NEWS`):**
  - mỗi tin có dạng `{ id, ngay, loai, vi: { t, s }, en: { t, s }, href, tu?, den? }`;
  - nạp sẵn 10–15 tin từ 3 tháng gần nhất: viên tin hiện có, PR đã gộp có ý nghĩa với người dùng;
  - chị duyệt danh sách.
- **`tin-tuc.html`:** danh sách thẻ tin; bộ lọc 5 loại bằng nút có `aria-pressed`; hỗ trợ `?loai=`.
- **`js/hoi-dap-data.js` + `hoi-dap.html`:**
  - 4 nhóm câu hỏi; mỗi câu là một `<details id="…">`, mở sẵn khi địa chỉ có `#id`;
  - nội dung gom từ `huong-dan.html` và `truong-giang-vien.html` (hai trang này thêm liên kết «Xem toàn bộ Hỏi đáp»).
- **`sw.js`:** thêm 4 tệp mới vào danh sách tải trước.
- **Test:** `test/tin-tuc-hoi-dap.test.js`.

### Câu chuyện 5 – Khung trang con (PR 5)

- **`js/bizon-breadcrumb.js`:**
  - đọc `BZ_SITE.groupOf()` rồi chèn `<nav aria-label="Breadcrumb">` vào ngay trước h1 đầu tiên của `main`;
  - thêm `<script type="application/ld+json">` dạng `BreadcrumbList`;
  - bỏ qua trang chủ và trang ngoài sơ đồ.
- **Khối «Bước tiếp theo»:** lấy 2 trang con khác cùng nhóm cộng CTA, chèn trước chân trang. Trang nào đã có khối kết tương đương (`.bc-cta`, `.gp-cta`, `.lop-cta`) thì không chèn thêm.
- **Phạm vi:** 12 trang chính. Trang nào có hơn 1 h1 thì sửa về 1.
- **Test:** `test/trang-con-khung.test.js`.

## Kiểm theo hiến chương

| Nguyên tắc | Ảnh hưởng | Cách giữ |
|---|---|---|
| **I. Học là chính** | Gián tiếp: lối vào game ngắn hơn. | Nút chính «Chơi thử miễn phí» dẫn thẳng vào Bến Phù Sa, Bậc 1 của Hành trình học. |
| **II. Nói thật** | Câu chữ «miễn phí» trên nút, Điều khoản, Hỏi đáp. | «Chơi thử miễn phí» chỉ dẫn tới Bến Phù Sa, thuộc Gói Khám phá. Điều khoản và Hỏi đáp trích đúng chính sách đặc tả 013, không hứa miễn phí cho phần cần mã lớp. Lumina gọi đúng là «cố vấn học tập, chạy theo luật». |
| **III. Trang tĩnh (không thương lượng)** | Menu thả xuống, dữ liệu sơ đồ trang, trang mới. | Toàn bộ là HTML/CSS/JS thuần, không build, không gọi mạng ngoài. Tệp mới vào `sw.js` nên chạy được ngoại tuyến. Kiểm 360–390 px, vùng chạm ≥ 44 px, tương phản ≥ 4,5, VI/EN. |
| **IV. Có test** | Mọi PR. | Mỗi PR có test mới viết trước và thấy hỏng; nâng `CACHE`; html-validate 0 lỗi; `index.html` trùng byte `academia3d-v2.html`. |
| **V. Dữ liệu tối thiểu** | Không có dữ liệu mới. | Không thêm bảng, RPC hay theo dõi người dùng nào. Mạng xã hội chỉ là liên kết, không nhúng mã theo dõi. |
| **Hồ sơ quyền tác giả** | `index.html`, `academia3d-v2.html`, `universe.html`, `doi-ngu.html`, `bang-chung.html`, `thiet-ke-nghien-cuu.html`. | Không đổi tên, xóa, chuyển hướng. Chỉ sửa bố cục và nội dung hiển thị, giữ logic. Không đụng `js/site-nav.js`, `js/engine.js`. Nếu một khối trang chủ cần sửa logic (ví dụ ô nhập mã lớp), em hỏi chị trước. |
| **Tệp sinh tự động** | `css/bizon-clay-chrome.css`. | Sửa `css/bizon-clay.css` rồi chạy `node scripts/build-clay-chrome.mjs`. |

## Cấu trúc dự án

### Tài liệu (tính năng này)

```text
specs/017-kien-truc-trang-quoc-te/
├── spec.md
├── plan.md
├── tasks.md
└── checklists/requirements.md
```

### Mã nguồn

```text
js/bizon-site-map.js        (mới, PR 1)  dữ liệu sơ đồ trang dùng chung
js/bizon-clay-nav.js        (sửa, PR 1)  menu 5 nhóm thả xuống, bảng ☰ theo nhóm, CTA mới
js/bizon-clay-footer.js     (sửa, PR 2)  chân trang 5 cột + mạng xã hội + hàng pháp lý
css/bizon-clay.css          (sửa, PR 1, 2, 3, 5) → sinh lại css/bizon-clay-chrome.css
dieu-khoan.html             (mới, PR 2)
so-do-trang.html            (mới, PR 2)
index.html = academia3d-v2.html  (sửa, PR 3)
games.html, truong-hoc-thuat.html, giai-phap.html (sửa, PR 3: nhận khối dời từ trang chủ)
js/tin-tuc-data.js, tin-tuc.html          (mới, PR 4)
js/hoi-dap-data.js, hoi-dap.html          (mới, PR 4)
huong-dan.html, truong-giang-vien.html    (sửa, PR 4: liên kết sang Hỏi đáp)
js/bizon-breadcrumb.js      (mới, PR 5)  + nạp trên 12 trang chính
sitemap.xml, sw.js          (sửa, mọi PR)
test/menu-nhom.test.js, chan-trang-chuan.test.js, trang-chu-8-khoi.test.js,
test/tin-tuc-hoi-dap.test.js, trang-con-khung.test.js   (mới)
```

## Rủi ro

- **Nhiều test cũ ghi cứng cấu trúc menu và chân trang** (~39 bộ). Mỗi PR chạy lại toàn bộ bộ test chạm nav/footer. Kỳ vọng cũ chỉ sửa khi hành vi mới đúng đặc tả, và ghi lý do trong PR.
- **Trang chủ thuộc hồ sơ quyền tác giả.** Chỉ sắp lại bố cục và nội dung, giữ logic. Có gì phải đổi logic thì hỏi chị.
- **Trang chủ ngắn lại có thể làm mất nội dung chị muốn giữ ở đầu.** PR 3 kèm ảnh trước/sau ở 1 440 và 390 px để chị duyệt.
- **Điều khoản là văn bản pháp lý.** Bản nháp phải chị duyệt câu chữ; PR 2 chỉ gộp khi chị đồng ý nội dung.
- **Bảng thả xuống trên thiết bị cảm ứng lai** (laptop cảm ứng): chỉ mở bằng bấm khi không có `hover:hover`, để tránh mở rồi đóng ngay.
