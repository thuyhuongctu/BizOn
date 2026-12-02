# Danh sách việc: Kiến trúc thông tin bizonland.com theo chuẩn website quốc tế

**Đầu vào:** [spec.md](spec.md), [plan.md](plan.md)

**Quy ước:**
- `[P]` = làm song song được (khác tệp, không phụ thuộc).
- `[USn]` = thuộc câu chuyện n.
- Mỗi PR viết test trước, thấy test hỏng rồi mới làm.
- Mỗi PR nâng `CACHE` trong `sw.js` (lấy số lớn nhất đang chờ + 1).
- Mỗi PR: html-validate 0 lỗi trên tệp đã đổi; chạy lại mọi bộ test chạm menu và chân trang.

## Giai đoạn 0 – Đặc tả

- [X] T000 Mở nhánh `claude/kien-truc-trang-quoc-te`; viết `spec.md`, `plan.md`, `tasks.md`, bảng kiểm; ghi 4 câu làm rõ ngày 02/12/2026.

## Giai đoạn 1 – Nền chung (đi cùng PR 1)

- [X] T001 Tạo `js/bizon-site-map.js` (`window.BZ_SITE`) với các phần:
  - `groups` (5 nhóm, mỗi trang con có nhãn và mô tả VI/EN);
  - `cta`, `legal`, `social`;
  - hàm `groupOf(path)`, đọc cả `<meta name="bizon-nav-current">`.
- [X] T002 Cho `bizon-clay-nav.js` và `bizon-clay-footer.js` tự nạp `bizon-site-map.js` khi trang chưa có, để không phải sửa tay 59 trang. Thêm tệp vào danh sách tải trước của `sw.js`.

> **Ghi chú khi làm PR 1 (02/12/2026):**
> - **Nơi đặt dữ liệu:** `window.BZ_SITE` nằm ở đầu `js/bizon-clay-nav.js`, không tách ra `js/bizon-site-map.js`. Lý do: tệp menu đã được nạp trên cả 74 trang, luôn trước chân trang, nên không phải tự nạp thêm tệp hay sửa tay từng trang.
> - **Điểm ngắt ☰:** ≤ 1 099 px dùng nút ☰, thay vì ≤ 820 px như kế hoạch. Từ 821 đến 1 099 px, 5 nhóm cộng cụm nút bên phải không vừa một hàng.
> - **Nút chính trên màn ≤ 640 px:** ghi bản ngắn «Chơi thử» / «Try free».

## Giai đoạn 2 – Câu chuyện 1: Menu 5 nhóm (P1) – PR 1

- [X] T003 [US1] Viết `test/menu-nhom.test.js` và chạy cho thấy hỏng. Nội dung kiểm:
  - **Dữ liệu:** ≤ 6 mục cấp 1; mỗi địa chỉ chỉ thuộc một nhóm; mọi địa chỉ trong `BZ_SITE` tồn tại trên đĩa; mọi trang trong `sitemap.xml` có trong `BZ_SITE` hoặc chân trang (≤ 2 lần bấm).
  - **Màn 1 440, 1 280, 1 000 px:** 5 nút nhóm nằm trên một hàng; bấm mở bảng; Esc đóng và trả tiêu điểm; `aria-expanded` đổi; chỉ một bảng mở một lúc.
  - **Màn 390 px:** ☰ mở bảng có 5 tiêu đề nhóm; mục ≥ 44 px; không tràn ngang.
  - **Đánh dấu:** ở `bang-chung.html`, nhóm «Nghiên cứu» là nhóm hiện tại và trang con có `aria-current`.
  - **Tiếng Anh:** nhãn và mô tả bằng tiếng Anh.
  - **CTA:** ghi «Chơi thử miễn phí» / «Try it free» và dẫn tới `ben-phu-sa.html`.
  - Không lỗi JS.
- [X] T004 [US1] Dựng lại `bizon-clay-nav.js`:
  - nút nhóm theo mẫu disclosure, bảng `.cn-drop`;
  - bảng ☰ chia nhóm, CTA mới;
  - bỏ hàng 2 (`.cn-row2`) của #1281.
- [X] T005 [US1] Thêm CSS bảng thả xuống, nhóm hiện tại và bảng ☰ theo nhóm vào `css/bizon-clay.css`; chạy `node scripts/build-clay-chrome.mjs`.
- [X] T006 [US1] Sửa kỳ vọng các test cũ ghi cứng 10 mục hay hàng 2 (`menu-trang-chu`, `menu-dien-thoai`, `menu-du-muc-may-tinh`, `clay-nav-sync`, `vung-cham-44`, `dien-thoai-vung-cham`, …), ghi lý do trong PR. Chạy lại toàn bộ ~23 bộ chạm menu.

## Giai đoạn 3 – Câu chuyện 2: Chân trang và Điều khoản (P2) – PR 2

- [X] T007 [US2] Viết `test/chan-trang-chuan.test.js` và chạy cho thấy hỏng. Nội dung kiểm:
  - **Trên 10 trang:** 5 cột khớp `BZ_SITE.groups`; hàng pháp lý đủ 4 liên kết và dòng ©; mọi liên kết mở được (đọc tệp trên đĩa, không 404).
  - **Mạng xã hội:** có `aria-label` và `rel="noopener"`.
  - **Màn 390 px:** cột thành khối gập/mở; liên kết ≥ 44 px; không tràn ngang.
  - **`dieu-khoan.html`:** đủ h1, ngày hiệu lực, mục lục neo, VI/EN, canonical, có trong sitemap; câu chữ miễn phí khớp trang Chính sách.
- [X] T008 [US2] Dựng lại `bizon-clay-footer.js` từ `BZ_SITE`: khối thương hiệu, 5 cột, mạng xã hội, hàng pháp lý. Thêm CSS và sinh lại chrome.
- [X] T009 [P] [US2] Soạn `dieu-khoan.html` song ngữ (8 mục), theo khung `chinh-sach.html`. **Chị duyệt câu chữ trước khi gộp.**
- [X] T010 [P] [US2] Tạo `so-do-trang.html`, dựng danh sách trang từ `BZ_SITE`, có canonical.
- [X] T011 [US2] Thêm hai trang mới vào `sitemap.xml` và `sw.js`. Sửa kỳ vọng 16 bộ test chạm chân trang.

> **Ghi chú khi làm PR 2 (02/12/2026):**
> - **Cột «Trò chơi» ở chân trang:** giữ đúng 5 bản 3D theo Hành trình 3 bậc, như chị duyệt ngày 12/11/2026. Chân trang là lối vào chơi thẳng. Bốn cột còn lại khớp trang con của nhóm; BizOn Arcade nằm ở cột «Tài nguyên».
> - **Điện thoại (≤ 560 px):** cột chân trang gập lại, bấm tiêu đề để mở, để trang không dài thêm nửa màn hình.
> - **Câu chữ Điều khoản:** chờ chị duyệt trước khi gộp.

## Giai đoạn 4 – Câu chuyện 3: Trang chủ 8 khối (P3) – PR 3

- [X] T012 [US3] Viết `test/trang-chu-8-khoi.test.js` và chạy cho thấy hỏng. Nội dung kiểm:
  - ≤ 6 màn hình ở 1 440 × 900 và ≤ 12 màn hình ở 390 × 844;
  - đúng thứ tự 8 khối (theo mốc `data-khoi`);
  - màn đầu có 1 h1, 2 nút hành động, ≤ 1 viên tin, ≤ 12 phần tử bấm được;
  - mỗi con số trong dải bằng chứng có liên kết nguồn;
  - `index.html` trùng byte `academia3d-v2.html`; logic vào lớp còn nguyên (test `loi-vao-tu-hoc` đạt).
- [X] T013 [US3] Sắp lại `index.html` theo 8 khối. Khối dài dời sang `games.html`, `truong-hoc-thuat.html`, `giai-phap.html` kèm liên kết «Xem thêm»; **không xóa nội dung**. Chép sang `academia3d-v2.html`.
- [X] T014 [US3] Chụp ảnh trước và sau ở 1 440 và 390 px, gửi chị duyệt cùng PR. Sửa kỳ vọng các test trang chủ cũ.

> **Ghi chú khi làm PR 3 (02/12/2026):** làm theo hai lựa chọn của chị ở mục Làm rõ.
> - **Đo được:** trang chủ còn 5,96 màn (1 440 px, trước đây 10,4) và 11,96 màn (390 px, trước đây 19,2).
> - **Mốc khối `data-khoi`:** chưa đặt. Test đo theo khối thật.
> - **Chưa thêm** khối «3 bước cách hoạt động» và «Lời mời cuối trang», để giữ trong 6 màn.
> - **Khối «3 tin mới»:** làm cùng PR 4, khi có nguồn tin `BZ_NEWS`.
> - **Tin UMK:** có khoảng ngày 13–30/11/2026, nên trang chủ còn tối đa 1 viên tin.

## Giai đoạn 5 – Câu chuyện 4: Tin tức và Hỏi đáp (P4) – PR 4

- [X] T015 [US4] Viết `test/tin-tuc-hoi-dap.test.js` và chạy cho thấy hỏng. Nội dung kiểm:
  - **Tin tức:** lọc «Âm nhạc» chỉ còn tin âm nhạc, có «The Symphony of Decisions»; `?loai=` chạy; tin mới nhất đứng đầu.
  - **Hỏi đáp:** `hoi-dap.html#<id>` mở đúng câu và cuộn tới; câu trả lời về miễn phí và mã lớp khớp trang Chính sách.
  - **Trang chủ:** khối 3 tin khớp 3 tin đầu của `BZ_NEWS`.
  - **Chung:** VI/EN, 390 px, canonical, có trong sitemap.
- [X] T016 [P] [US4] Viết `js/tin-tuc-data.js` (10–15 tin, **chị duyệt danh sách**) và `tin-tuc.html`.
- [X] T017 [P] [US4] Viết `js/hoi-dap-data.js` (gom từ `huong-dan.html`, `truong-giang-vien.html`) và `hoi-dap.html`. Thêm liên kết «Xem toàn bộ Hỏi đáp» ở hai trang cũ.
- [X] T018 [US4] Cho khối «Tin mới» trên trang chủ và viên tin đọc từ `BZ_NEWS`. Thêm trang và tệp mới vào `sitemap.xml`, `sw.js`.

> **Ghi chú PR 4 (02/12/2026):**
> - **Danh sách tin:** 15 tin từ 13/11 đến 02/12/2026, lấy từ PR đã gộp và viên tin trên trang chủ. **Chị duyệt trước khi gộp.**
> - **Viên tin ở đầu trang chủ:** vẫn viết sẵn trong HTML (cần chạy khi chưa có JS và giữ test cũ). Test kiểm từng viên có tin cùng địa chỉ và cùng khoảng ngày trong `BZ_NEWS`.
> - **Hỏi đáp:** 19 câu, chép nguyên văn từ trang nguồn. Câu 1–5 nhóm Sinh viên trích từ hướng dẫn Bật Nghiệp; nhóm Trường & giấy phép và Kỹ thuật & dữ liệu chép từ trang Chính sách.
> - **Menu:** nhóm «Tài nguyên» thêm Tin tức và Hỏi đáp, thành 6 trang con.

## Giai đoạn 6 – Câu chuyện 5: Khung trang con (P5) – PR 5

- [ ] T019 [US5] Viết `test/trang-con-khung.test.js` và chạy cho thấy hỏng. Nội dung kiểm:
  - 12 trang chính có đúng 1 h1, breadcrumb khớp nhóm, mục cuối có `aria-current`;
  - JSON-LD `BreadcrumbList` hợp lệ;
  - có khối «Bước tiếp theo», hoặc khối kết sẵn có tương đương;
  - trang chủ không có breadcrumb.
- [ ] T020 [US5] Viết `js/bizon-breadcrumb.js` và nạp trên 12 trang chính. Trang nào có hơn 1 h1 thì sửa về 1.
- [ ] T021 [US5] Thêm khối «Bước tiếp theo» cho trang chưa có khối kết.

## Giai đoạn cuối – Hoàn thiện

- [ ] T022 Đo lại các chỉ số SC-001 đến SC-005, ghi vào PR cuối:
  - số mục menu;
  - số màn hình trang chủ;
  - 404 trên sitemap;
  - số lần bấm tới mọi trang;
  - 12 trang đạt khung.
- [ ] T023 Soạn phiếu thử tìm đường 5 nhiệm vụ (SC-001) để chị cho 5 người mới thử; em tổng hợp kết quả khi có.
- [ ] T024 Cập nhật «Có gì mới» và `docs/` hướng dẫn nếu có nhắc tới menu cũ.

## Phụ thuộc

- **#1281 và #1282** gộp trước mọi PR của đặc tả này.
- **T001–T002** (nền chung) đi trong PR 1, đứng trước mọi việc.
- **PR 2 và PR 5** cần `BZ_SITE` của PR 1.
- **PR 3** độc lập với PR 1 và PR 2. Khối «Tin mới» của PR 3 tạm đọc viên tin hiện có, rồi PR 4 chuyển sang `BZ_NEWS`.
- **PR 4** độc lập; nên đi sau PR 3 để nối khối tin trên trang chủ.
- **PR 5** đi sau PR 1, tốt nhất là sau cả PR 4 (để breadcrumb có trang Tin tức và Hỏi đáp).

## Kế hoạch PR

| PR | Câu chuyện | Nhánh | Test hỏng trước | Tệp chính | Chị làm tay |
|---|---|---|---|---|---|
| 0 | Đặc tả 017 | `claude/kien-truc-trang-quoc-te` | – | `specs/017-kien-truc-trang-quoc-te/` | Duyệt, «Gộp», Delete branch |
| 1 | US1 Menu 5 nhóm (P1) + nền `BZ_SITE` | `claude/menu-5-nhom` | `test/menu-nhom.test.js` | `js/bizon-site-map.js` (mới), `js/bizon-clay-nav.js`, `css/bizon-clay.css`, chrome, `sw.js` | «Gộp», Delete branch |
| 2 | US2 Chân trang + Điều khoản (P2) | `claude/chan-trang-dieu-khoan` | `test/chan-trang-chuan.test.js` | `js/bizon-clay-footer.js`, `dieu-khoan.html` (mới), `so-do-trang.html` (mới), `sitemap.xml`, `sw.js` | **Duyệt câu chữ Điều khoản**, «Gộp», Delete branch |
| 3 | US3 Trang chủ 8 khối (P3) | `claude/trang-chu-8-khoi` | `test/trang-chu-8-khoi.test.js` | `index.html` = `academia3d-v2.html`, `games.html`, `truong-hoc-thuat.html`, `giai-phap.html`, `sw.js` | **Duyệt ảnh trước/sau**, «Gộp», Delete branch |
| 4 | US4 Tin tức + Hỏi đáp (P4) | `claude/tin-tuc-hoi-dap` | `test/tin-tuc-hoi-dap.test.js` | `tin-tuc.html`, `hoi-dap.html`, `js/tin-tuc-data.js`, `js/hoi-dap-data.js` (mới), `huong-dan.html`, `truong-giang-vien.html`, `index.html`, `sitemap.xml`, `sw.js` | **Duyệt danh sách tin**, «Gộp», Delete branch |
| 5 | US5 Khung trang con (P5) | `claude/khung-trang-con` | `test/trang-con-khung.test.js` | `js/bizon-breadcrumb.js` (mới), 12 trang chính, `css/bizon-clay.css`, `sw.js` | «Gộp», Delete branch |

Không có migration Supabase và không đụng cơ sở dữ liệu thật. Không có tệp nào bị đổi tên, xóa hay chuyển hướng.
