# Kế hoạch: Chuẩn học thuật minh bạch và lối khám phá giữ chân khách

**Đặc tả**: [spec.md](spec.md) · **Bản rà**: [danh-gia-tong-the.md](danh-gia-tong-the.md) · **Nhánh**: `claude/chuan-hoc-thuat-kham-pha` · **Ngày**: 05/12/2026

## Tóm tắt kỹ thuật

Bảy câu chuyện gói thành bảy PR, mỗi PR đứng riêng được. Không thêm thư viện ngoài, không có bước build, không đụng Supabase.

1. **Bằng chứng trung thực (US1).** Chỉ sửa chữ và liên kết trên 5 trang: `bang-chung.html`, `truong-hoc-thuat.html`, `thiet-ke-nghien-cuu.html`, `doi-ngu.html`, `dinh-huong.html`.
   - `CITATION.cff` được chép ra gốc trang web, nên `https://bizonland.com/CITATION.cff` mở được công khai (triển khai qua BizOn-Site). Mọi liên kết tới kho riêng tư trỏ sang đó hoặc sang DOI Zenodo.
   - Câu «bốn kho công khai» sửa cho đúng số kho thật sự công khai.
   - Mục 5 «Truyền thông & báo chí» của `bang-chung.html` (khối sinh tự động giữa hai dấu `BAO-CHI:evidence`) đổi thành một dòng dẫn sang `bao-chi.html`, trang đã có đủ bài. Nội dung không mất. Script hoặc test sinh khối này sửa theo.
   - Hồ sơ OSF soạn sẵn ở `docs/nghien-cuu/osf-dang-ky-truoc.md`.
2. **Thử 30 giây (US2).** Mô-đun mới `js/thu-30-giay.js`.
   - Khi khối `#thu-30-giay` cách màn hình 400 px, mô-đun tải `lab/ho-chieu-sau-rieng-data.js` và `-engine.js` (bản UMD, tạo `window.DurianData` và `window.DurianEngine`; khoảng 108 KB chưa nén).
   - Mô-đun dựng một ván mẫu cố định bằng `newGame` với hạt giống cố định, để mọi khách thấy cùng con số.
   - Với mỗi kênh, mô-đun tính `depotPrice × priceMult`, chi phí và tình trạng thiếu giấy tờ theo `needs`.
   - Kết quả hiện trong `aria-live`.
   - Ba trang Hộ Chiếu Sầu Riêng (2D, v2, 3D) đọc `?thu=<kênh>` và đặt sẵn phân bổ 100 % vào kênh đó ở mùa đầu. Phần dùng chung đặt trong `-core.js` nếu có sẵn hàm phân bổ.
   - **Giao diện khối mới đi qua cổng ba hướng:** em dựng 3 bản demo trong `specs/022-…/demo/thu-30-giay.html?huong=a|b|c`, chị chọn rồi mới làm PR.
3. **Trích dẫn và APA 7 (US3).**
   - Dữ liệu trích dẫn của từng trang nằm trong `js/trich-dan-data.js`; `js/trich-dan.js` dựng ô «Trích dẫn trang này» (APA 7 và BibTeX, nút chép, giấy phép, ngày cập nhật).
   - Danh mục tài liệu trên 5 trang chuẩn hóa tay: `https://doi.org/`, theo ABC, đủ trường. Thêm Anderson & Krathwohl (2001), bỏ tài liệu không được trích, hoặc thêm câu trích cho chúng.
   - Test quét `test/apa7-tai-lieu.test.js` giữ cho chuẩn không bị hỏng lại.
   - Trang `doi-ngu.html` thêm danh mục ấn phẩm và lời khai tài trợ và xung đột lợi ích.
4. **Tìm game, chơi tiếp (US4).**
   - Thẻ game trên `games.html` mang `data-thoi-luong`, `data-bac`, `data-vai`, `data-kieu` (2d/3d).
   - Chip lọc dính đầu trang, viết bằng JS thuần, ghi trạng thái vào `?loc=` và đếm số game còn lại trong `aria-live`.
   - Trang chủ: mỗi game một nút «Chơi» chính.
   - Dải «Tiếp tục hành trình» đọc các khóa ván lưu sẵn có trong `localStorage`. Em lập bảng khóa của từng game ở bước T0 của PR này, chỉ đọc, không ghi.
   - CLS: gắn lớp `clay` và giữ chỗ chiều cao hero ngay trong `<head>` (đoạn script đồng bộ sẵn có của giao diện), thay vì chờ JS sau.
5. **Căn chỉnh và Kirkpatrick (US5).** Thêm hai bảng HTML tĩnh vào `truong-hoc-thuat.html`, lấy từ `docs/chuan-dau-ra-va-rubric.md`.
   - Mục lục dính dùng lại kiểu mục lục của `khi-hau-dau-tu.html`, nếu có; nếu không thì là `<nav>` + `<details>` trên điện thoại.
   - Trích Biggs (1996) và một khung thảo luận sau mô phỏng: Lederman (1992), có DOI, em sẽ kiểm qua Crossref.
6. **Bài «Nhưng…» (US6).** Trang mới `container-bi-tra-ve.html`:
   - có trong sitemap, canonical, menu nhóm Nghiên cứu, tin mới, danh sách `sw.js`;
   - các lớp nội dung là `<section>`, thuật ngữ là `<details>`;
   - kết bằng khối tự kiểm tra ba câu chép mẫu `khi-hau-dau-tu.html`, rồi nút sang `lab/ho-chieu-sau-rieng.html`.
   - Nguồn: bộ tài liệu tra cứu đã trích trong `lab/ho-chieu-sau-rieng-data.js` (`sources`) và ICC Incoterms 2020.
   - Lời mời chơi cuối 4 trang dùng chung một đoạn HTML nhỏ.
   - **Đi qua cổng ba hướng** như PR 2.
7. **Một lớp, từng vòng (US7).** Một mục mới trên `bang-chung.html`, chỉ dùng số tổng hợp đã có:
   - biểu đồ SVG viết tay, có bảng dữ liệu thay thế;
   - không tải thư viện biểu đồ.

## Kiểm theo hiến chương

| Nguyên tắc | Ảnh hưởng | Cách giữ |
|---|---|---|
| III Trang tĩnh (không thương lượng) | Thêm JS phía trình duyệt | Không có bước build, không có máy chủ, không thêm thư viện; engine Hộ Chiếu đã có sẵn |
| Không đổi CSDL thật khi chưa hỏi | Lời cam kết đạo đức | Chị chọn «ghi đúng thực tế», nên chỉ sửa chữ, không có migration |
| Hồ sơ quyền tác giả đang thẩm định | Engine và dữ liệu Hộ Chiếu Sầu Riêng | **Không sửa** `-engine.js` và `-data.js`. Chỉ đọc chúng từ trang chủ; tham số `?thu=` đặt trong `-core.js` hoặc trong trang. Nếu buộc phải sửa engine thì em hỏi chị trước |
| Ba bản cùng game | `?thu=` | Test kiểm cả `ho-chieu-sau-rieng.html`, `-v2.html`, `-3d.html` |
| Song ngữ | Chữ mới | `data-en`, `data-en-html`; kiểm bằng skill `localize` |
| Tiếp cận | Khối tương tác, bộ lọc | Nút `type="button"`, `aria-live`, `th scope`, tương phản ≥ 4,5 : 1 ở 4 tổ hợp giao diện |
| Trang chủ trùng byte | PR 2, PR 4 | Chép `index.html` sang `academia3d-v2.html`; 7 test sẵn có kiểm điều này |
| Trung thực học thuật | Toàn bộ | Mọi số mới đều có nguồn; không phân tích lại dữ liệu thô; trích dẫn mới kiểm DOI qua Crossref (`scripts/` đã có script kiểm) |

## Tệp sẽ chạm

| PR | Tệp |
|---|---|
| 1 | `bang-chung.html`, `truong-hoc-thuat.html`, `thiet-ke-nghien-cuu.html`, `doi-ngu.html`, `dinh-huong.html`, `CITATION.cff` (chép ra gốc trang, kèm danh sách triển khai nếu cần), `docs/nghien-cuu/osf-dang-ky-truoc.md`, `sw.js`, `test/bang-chung-trung-thuc.test.js` |
| 2 | `js/thu-30-giay.js` (mới), `index.html`, `academia3d-v2.html`, `lab/ho-chieu-sau-rieng.html`, `lab/ho-chieu-sau-rieng-v2.html`, `lab/ho-chieu-sau-rieng-3d.html`, `lab/ho-chieu-sau-rieng-core.js` (nếu cần), `sw.js`, `test/thu-30-giay.test.js`, `specs/022-…/demo/` |
| 3 | `js/trich-dan.js`, `js/trich-dan-data.js` (mới), 5 trang nghiên cứu, `khi-hau-dau-tu.html`, `doi-ngu.html`, `sw.js`, `test/trich-dan.test.js`, `test/apa7-tai-lieu.test.js` |
| 4 | `games.html`, `index.html`, `academia3d-v2.html`, `js/tiep-tuc.js` (mới), `css/` hoặc `<head>` của trang có hero clay, `sw.js`, `test/games-loc.test.js`, `test/tiep-tuc-hanh-trinh.test.js`, `test/cls-hero.test.js` |
| 5 | `truong-hoc-thuat.html`, `sw.js`, `test/can-chinh-kirkpatrick.test.js` |
| 6 | `container-bi-tra-ve.html` (mới), `sitemap.xml`, `js/bizon-clay-nav.js`, `js/tin-tuc-data.js`, `hoi-dap.html`, `doi-ngu.html`, `bang-chung.html`, `khi-hau-dau-tu.html`, `sw.js`, `test/container-bi-tra-ve.test.js`, các test đếm mục menu |
| 7 | `bang-chung.html`, `sw.js`, `test/mot-lop-tung-vong.test.js` |

## Cách kiểm

- **Mỗi PR:**
  - test viết trước và thấy hỏng;
  - `NODE_PATH=… node scripts/run-tests.mjs <tên>` cho test mới và các test sẵn có của trang bị chạm;
  - `npx --yes html-validate@8.24.1 <tệp>`;
  - Playwright ở 360, 390 và 1 440 px, sáng/tối, Aqua/Đất sét;
  - chụp ảnh trước/sau cho chị.
- **PR 2 và PR 6:** thêm `test/trang-chu-8-khoi.test.js`, `test/gon-trang-chu.test.js`, đo LCP/CLS trên trang chủ, và kiểm nhanh (smoke check) ba bản Hộ Chiếu.
- **PR 1 và PR 3:** chạy script kiểm DOI qua Crossref cho mọi trích dẫn mới.

## Rủi ro

- **Trang chủ cao thêm (PR 2).** `test/trang-chu-8-khoi.test.js` giới hạn 12,6 màn ở 390 px, trong khi hiện đo được 12,4. Khối mới phải gọn (≤ 0,6 màn), hoặc PR 4 gom game trên trang chủ thành một nút mỗi game để lấy lại chỗ. Nếu vẫn vượt thì em hỏi chị như lần trước.
- **Tham số `?thu=` cần nối vào luồng khởi tạo của ba trang Hộ Chiếu.** Nếu luồng này nằm trong engine (hồ sơ quyền tác giả) thì em dừng lại hỏi chị.
- **Mục báo chí khi rút gọn** phải giữ liên kết cũ: giữ neo cũ của mục 5 trên `bang-chung.html`, kèm dòng dẫn sang `bao-chi.html`.
