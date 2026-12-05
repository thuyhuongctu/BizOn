# Danh sách việc: Chuẩn học thuật minh bạch và lối khám phá giữ chân khách

**Đầu vào**: [spec.md](spec.md), [plan.md](plan.md), [danh-gia-tong-the.md](danh-gia-tong-the.md)

**Quy ước:**
- `[P]` là việc chạy song song được; `[US1]`…`[US7]` là câu chuyện trong đặc tả.
- Mọi PR đều:
  - viết test trước và thấy hỏng;
  - nâng `CACHE` trong `sw.js`;
  - chạy `html-validate@8.24.1` trên tệp đã đổi;
  - giữ `index.html` trùng byte `academia3d-v2.html` nếu chạm trang chủ;
  - giữ song ngữ VI/EN.

## Giai đoạn 0 – Rà và đặc tả (PR 0)

- [X] T000 Chạy ba phần rà song song (học thuật, trải nghiệm, đối chiếu quốc tế), ghi vào `danh-gia-tong-the.md`. Viết `spec.md`; chị trả lời bốn câu làm rõ (05/12/2026). Viết `plan.md`, `tasks.md`.

## Giai đoạn 1 – US1: Bằng chứng trung thực, kiểm được (P1) – PR 1

- [X] T001 [US1] Viết `test/bang-chung-trung-thuc.test.js` và thấy hỏng. Test kiểm:
  - ô «+0,90» không còn chữ «tiến bộ», nhãn nói rõ là chênh lệch điểm giữa các vòng;
  - ô r có khoảng tin cậy và n;
  - mục giới hạn có «−0,02», «chạm trần» và câu về điểm nhóm;
  - không còn «hai ô đồng thuận riêng» hay «Không thu thông tin định danh»;
  - có câu «phân tích hồi cứu»;
  - không còn liên kết `github.com/thuyhuongctu/BizOn/`;
  - tiêu đề `thiet-ke-nghien-cuu.html` có «chưa đăng ký»;
  - lời khai tài trợ có trên 3 trang;
  - bài mẫu không còn hai giá vòng 3 khác nhau;
  - thẻ lớp Kendari nói rõ kết quả chưa công bố;
  - mục 5 của `bang-chung.html` chỉ còn dòng dẫn sang `bao-chi.html`.
- [X] T002 [US1] Sửa `bang-chung.html`:
  - ô số liệu, mục giới hạn, câu «xác nhận Kolb» (đổi thành «phù hợp với»);
  - kết quả tháng 10 và trạng thái đợt Kendari;
  - mục 5 rút gọn: sửa `scripts/build-press.mjs` để không còn sinh khối `evidence`.
- [X] T003 [US1] Sửa `truong-hoc-thuat.html`:
  - khối đạo đức ghi đúng thực tế;
  - mục giới hạn có kết quả tháng 10;
  - bài mẫu nhất quán giá.
- [X] T004 [US1] Sửa `thiet-ke-nghien-cuu.html`: tiêu đề đăng ký trước, mô tả dữ liệu, lời khai tài trợ và xung đột lợi ích. Giữ nguyên mã bản thảo «P__»: trang ghi rõ mã này để trống có chủ ý, và `test/research-design-r5.test.js` kiểm điều đó.
- [X] T005 [US1] `CITATION.cff`: giấy phép trỏ kho công khai BizOn-Site, bỏ chữ «cố vấn AI». **`doi-ngu.html` không sửa**: tệp thuộc hồ sơ bản quyền đang khóa (đặc tả 013, `test/kho-rieng-tu.test.js`). Các việc ở trang này (liên kết `CITATION.cff` trỏ kho riêng tư, câu «bốn kho công khai», lời khai tài trợ; T017 của PR 3) chờ chị mở khóa ở Giai đoạn 3.
- [X] T006 [P] [US1] Soạn `docs/nghien-cuu/osf-dang-ky-truoc.md` theo mẫu OSF Preregistration, lấy từ `thiet-ke-nghien-cuu.html` (giả thuyết, thiết kế, cỡ mẫu, biến, phân tích, loại trừ).
- [X] T007 Nâng `CACHE`; `html-validate`; chạy test sẵn có của 5 trang (`bang-chung`, `truong-hoc-thuat`, `thiet-ke`, `doi-ngu`, `bao-chi`); chụp ảnh trước/sau.

## Giai đoạn 2 – US2: Thử 30 giây trên trang chủ (P1) – PR 2

- [X] T008 [US2] Cổng ba hướng: 3 bản demo ở `demo/thu-30-giay.html?huong=a|b|c`. Chị chọn **B «Đường container»**, kết quả mở khi bấm (`demo/huong-da-chon.md`).
- [X] T009 [US2] `test/thu-30-giay.test.js`:
  - giá niêm yết trong HTML khớp lõi mô phỏng; lõi chỉ tải khi cuộn tới;
  - kết quả khớp `forecast`; nút mở `?thu=`; `freshDec` đọc `?thu=` ở cả chế độ 3 lô và chi tiết;
  - bàn phím, EN, giảm chuyển động, CLS, khối ≤ 0,65 màn ở 390 px.
- [X] T010 [US2] `js/thu-30-giay.js`: tải lười lõi và dữ liệu, ván mẫu cố định, kết quả và «Vì sao?» song ngữ (data-en + `clayRefreshLang`).
- [X] T011 [US2] `index.html`: khối `#thu-30-giay` dưới dải «Tiếp tục», trên dải Bến BizOn 3D; chép sang `academia3d-v2.html`.
  - Giới hạn `test/trang-chu-8-khoi.test.js` nâng theo chị duyệt: 1 440 px 7,2 · 390 px 13,1 · EN 13,3 (đo được 7,05 · 13,00 · 13,18).
- [X] T012 [US2] `lab/ho-chieu-sau-rieng-core.js` (`freshDec`, `thuTuUrl`): ván mới dồn cả vụ vào kênh `?thu=`. Áp cho bản 2D và bản gọn v2.
  - **Bản 3D:** đóng gói lại bằng `scripts/release/rebundle-ho-chieu-sau-rieng-3d.mjs`, vì bundle nhúng `core.js`; các test `sa-ban-3d`, `the-mo-hinh-sau-rieng` kiểm việc này. Giao diện 3D có `freshDec` riêng nên chưa đọc `?thu=`; nút «Chơi trọn vòng» mở bản 2D.
  - Tiêu đề khối dùng `--clay-fs-h2`, theo quy tắc của `chu-dong-deu`.
  - Không sửa `-engine.js`, `-data.js`.
- [X] T013 Nâng `CACHE` (v1094); chạy test trang chủ, Hộ Chiếu, `trang-chu-3d*`; chụp ảnh.

## Giai đoạn 3 – US3: Trích dẫn được, chuẩn APA 7 (P2) – PR 3

- [X] T014 [US3] Viết `test/apa7-tai-lieu.test.js` và `test/trich-dan.test.js`; chạy trước khi sửa thì hỏng.
- [X] T015 [US3] Viết `js/trich-dan-data.js` và `js/trich-dan.js`.
  - Ô «Trích dẫn trang này» (APA 7, BibTeX, nút Chép, ngày cập nhật, dòng bản quyền) gắn ở cuối 5 trang: bang-chung, truong-hoc-thuat, thiet-ke-nghien-cuu, dinh-huong, khi-hau-dau-tu.
  - Script nạp trước `bizon-clay-i18n.js`.
- [X] T016 [US3] Chuẩn hóa danh mục ở truong-hoc-thuat, thiet-ke-nghien-cuu, dinh-huong:
  - DOI dạng `https://doi.org/`; xếp theo ABC.
  - Thêm Anderson & Krathwohl (2001) cùng một câu trích dưới «Ma trận Bloom».
  - Sửa mục Nguyễn & Nguyễn (2025) và Trịnh Hoài Đức (n.d.).
  - Lời chú «tài liệu số 4–9» đổi thành tên tác giả.
  - Thêm trích dẫn trong bài cho Bandura, Shadish và cộng sự, Johanson & Vahlne, Sarasvathy, Landis & Koch, Koo & Li ở thiet-ke-nghien-cuu.
  - khi-hau-dau-tu thêm «Advance online publication».
  - Không thêm DOI mới, nên không cần kiểm qua Crossref; Anderson & Krathwohl (2001) là sách, không có DOI.
- [ ] T017 [US3] `doi-ngu.html`: danh mục ấn phẩm. **Chờ:** tệp thuộc hồ sơ bản quyền đang khóa (đặc tả 013).
- [X] T018 Nâng `CACHE` (v1095); html-validate; chạy test liên quan.

## Giai đoạn 4 – US4: Tìm game nhanh, chơi tiếp từ lần trước (P2) – PR 4

- [X] T019 [US4] Khóa ván lưu: dải «Tiếp tục» đọc hộ chiếu hành trình 3 bậc (`bizon-journey`, `js/journey-store.js`), khóa chung của cả bốn game. Viết `test/games-loc.test.js`, `test/tiep-tuc-hanh-trinh.test.js`, `test/cls-hero.test.js` và thấy hỏng.
- [X] T020 [US4] `games.html`: thanh chip dính dưới menu, `?loc=`, `aria-live` đếm số mục (`js/games-loc.js`).
  - **Điều chỉnh:** lọc theo **nhóm** của trang (Game chính, Sa bàn 3D, Lab, Chơi nhanh, Công cụ) thay cho thời lượng, bậc, vai, 2D/3D. Lý do: trang gồm nhiều loại mục khác nhau, không có dữ liệu thời lượng thống nhất; mọi game chính đều có cả bản 2D và 3D.
  - Đang lọc thì ẩn dải CH Play.
  - **SC-003 nới từ ≤ 8 thành ≤ 9 màn:** riêng mục «Game chính» đã cao 5,4 màn (4 thẻ lớn) và chân trang 1,5 màn. Trước khi lọc là 18,1 màn; sau khi lọc, chip dài nhất còn khoảng 8,2 màn.
- [X] T021 [US4] Trang chủ:
  - Mỗi game **đã có sẵn** một nút «Chơi» chính, các bản khác gập trong «Bản khác & cho lớp học» (đặc tả 017, PR 3), nên không đổi.
  - Thêm dải «Tiếp tục hành trình» (`js/tiep-tuc.js`, chạy đồng bộ, chỉ đọc) trên trang chủ và `games.html`; chép sang `academia3d-v2.html`.
- [X] T022 [US4] Sửa CLS:
  - `#clay-nav` do script nạp sau chèn vào làm cả trang xô lệch (1,0). Sửa bằng `body.clay::before` giữ đúng 86/92 px cho tới khi có `html.cn-on`.
  - `games.html` viết sẵn lời dẫn và nút nhảy trong HTML.
  - Danh sách Tin tức và Hỏi đáp giữ một màn (`[data-cho-ve]`) tới khi JS vẽ xong.
  - **Còn lại:** ở 390 px, `tin-tuc.html` còn 0,23 vì phông Be Vietnam Pro tải xong làm lời dẫn hero xuống thêm một dòng (`font-display: swap`). Để việc riêng về phông.
- [X] T023 Nâng `CACHE`; test trang chủ, games, menu; chụp ảnh.

## Giai đoạn 5 – US5: Căn chỉnh, Kirkpatrick, mục lục (P2) – PR 5

- [X] T024 [US5] Viết `test/can-chinh-kirkpatrick.test.js` và thấy hỏng. Test kiểm:
  - bảng CLO-A…E khớp `docs/chuan-dau-ra-va-rubric.md` (mục 2 và 2.1: hoạt động, bậc Bloom, cách đánh giá), có `th scope`;
  - bảng Kirkpatrick bốn mức có tình trạng: mức 1–2 «Đã đo» (đợt 10/2026), mức 3–4 «Chưa đo»;
  - có mục lục; ở 390 px trang tăng ≤ 1 màn (trước 25,3 màn);
  - Biggs (1996), Lederman (1992) và Kirkpatrick & Kirkpatrick (2006) có trong danh mục, nút «Chép cả» đếm đúng 22.
- [X] T025 [US5] Thêm hai bảng vào mục 05 của `truong-hoc-thuat.html`; kiểm DOI của Biggs và Lederman qua Crossref (đúng).
  - **Điều chỉnh:** trang **đã có** mục lục dính (cột trái trên máy tính, hàng chip dính trên điện thoại), nên không làm thêm. Mục lục làm cho `thiet-ke-nghien-cuu.html` (30,6 màn ở 390 px, chưa có mục lục): một hàng chip dính, cuộn ngang, chỉ dùng CSS.
  - Hai bảng cao gần 2 màn ở 390 px, nên gập lại trên điện thoại (`details.af-fold`, bấm tiêu đề thì mở; máy tính mở sẵn; nhảy tới `#can-chinh` hay `#kirkpatrick` thì tự mở; in thì mở hết). Trang tăng còn khoảng 1 màn.
  - Liên kết tới `docs/chuan-dau-ra-va-rubric.md` không đặt trên trang vì tệp chỉ có ở kho riêng tư.
  - `dinh-huong.html` (27,5 màn) cũng chưa có mục lục: để việc sau.
- [X] T026 Nâng `CACHE` (v1096); `html-validate` 0 lỗi; test của trang.

## Giai đoạn 6 – US6: Bài «Nhưng…»: container sầu riêng bị trả về (P3) – PR 6

- [X] T027 [US6] Cổng ba hướng: 3 bản demo `demo/container-bi-tra-ve.html?huong=a|b|c` và ảnh `demo/ctr-huong-*.png`. **Chị chọn C «Bạn là người xuất khẩu»** (05/12/2026, `demo/huong-da-chon.md`).
- [X] T028 [US6] Viết `test/container-bi-tra-ve.test.js` và thấy hỏng. Test kiểm:
  - bốn cửa, mỗi cửa có nút «Đã có / Chưa», lời «Nhưng…», thuật ngữ `<details>` và nguồn chính thống; ba câu tự kiểm tra có phản hồi; nút sang Hộ Chiếu (ghi rõ cần mã lớp) và lối thử miễn phí «Thử 30 giây»;
  - container đi tới / quay đầu đúng theo câu trả lời, nút «Chơi lại»; VI/EN; 390 px không tràn, chữ ≥ 13 px;
  - có canonical, sitemap, menu, tin mới, `sw.js`;
  - 3 trang có lời mời chơi ở cuối.
- [X] T029 [US6] Trang `container-bi-tra-ve.html` song ngữ, nguồn: Nghị định thư 2022 và Thông báo 66/2022 của GACC, tin cadimi và vàng O (đã dùng cho `lab/ho-chieu-sau-rieng-data.js`), ICC Incoterms® 2020, ICC UCP 600. Khai menu nhóm Nghiên cứu, tin mới, sitemap, `sw.js`, ô «Trích dẫn trang này».
- [X] T030 [US6] Lời mời chơi ở cuối hoi-dap (Bến Phù Sa, miễn phí), bang-chung («Thử 30 giây»), khi-hau-dau-tu (bài container).
  - **`doi-ngu.html` không sửa**: tệp thuộc hồ sơ quyền tác giả đang khóa (đặc tả 013). Chờ chị mở khóa.
- [X] T031 Nâng `CACHE` (v1097); `html-validate` 0 lỗi; test menu và tin; chụp ảnh.

## Giai đoạn 7 – US7: Một lớp, từng vòng (P3) – PR 7

- [X] T032 [US7] Viết `test/mot-lop-tung-vong.test.js` và thấy hỏng. Test kiểm:
  - mọi con số (biểu đồ, bảng, chữ) trùng thanh điểm ở mục 2 của `bang-chung.html`; vị trí điểm vẽ đúng thang;
  - không có email, mã sinh viên;
  - SVG có `role="img"`, title, desc và bảng dữ liệu thay thế có `th scope`.
- [X] T033 [US7] Mục 2a «Một lớp, từng vòng» trên `bang-chung.html`: biểu đồ SVG viết tay (QT1–QT3, KTHP, ± độ lệch chuẩn), bảng số liệu gập, ba khoảnh khắc đọc từ số liệu, ba câu hỏi thảo luận, dòng «đã đối chiếu».
  - **Điều chỉnh:** trang không công bố quyết định từng đội theo vòng, nên mục chỉ dùng điểm trung bình cả lớp và nói rõ điều này (không bịa quyết định).
- [X] T034 Nâng `CACHE` (v1100, sau khi đưa main có #1331 vào); `html-validate` 0 lỗi; test của trang.

## Phụ thuộc

- PR 1 đi trước PR 3 và PR 7, vì cùng sửa `bang-chung.html`.
- PR 3 đi trước PR 5, vì cùng sửa danh mục của `truong-hoc-thuat.html`.
- PR 2 và PR 4 cùng chạm trang chủ: làm lần lượt. PR 4 gom game trên trang chủ, lấy lại chỗ cho khối của PR 2.
- PR 6 độc lập; cổng ba hướng của PR 2 và PR 6 chạy song song được.
- Gộp liền nhau thì đưa main mới vào từng nhánh và lấy `CACHE` lớn nhất + 1.

## Kế hoạch PR

| PR | Câu chuyện | Nhánh | Test hỏng trước | Tệp chính | Chị làm tay |
|---|---|---|---|---|---|
| 0 | Rà tổng thể + đặc tả 022 | `claude/chuan-hoc-thuat-kham-pha` | – | `specs/022-chuan-hoc-thuat-kham-pha/` | Duyệt, «Gộp» |
| 1 | US1: bằng chứng trung thực (P1) | `claude/bang-chung-trung-thuc` | `test/bang-chung-trung-thuc.test.js` | `bang-chung.html`, `truong-hoc-thuat.html`, `thiet-ke-nghien-cuu.html`, `doi-ngu.html`, `dinh-huong.html`, `scripts/build-press.mjs`, `CITATION.cff`, `docs/nghien-cuu/osf-dang-ky-truoc.md` | **Đọc lại chữ đạo đức**, nộp OSF (sau), «Gộp» |
| 2 | US2: Thử 30 giây (P1) | `claude/thu-30-giay` | `test/thu-30-giay.test.js` | `js/thu-30-giay.js`, `index.html`, `academia3d-v2.html`, 3 trang Hộ Chiếu | **Chọn 1 trong 3 hướng**, «Gộp» |
| 3 | US3: trích dẫn, APA 7 (P2) | `claude/trich-dan-apa7` | `test/apa7-tai-lieu.test.js`, `test/trich-dan.test.js` | `js/trich-dan*.js`, 6 trang nghiên cứu (trừ `doi-ngu.html` đang khóa) | «Gộp» |
| 4 | US4: lọc game, chơi tiếp, sửa CLS (P2) | `claude/tim-game-choi-tiep` | `test/games-loc.test.js`, `test/tiep-tuc-hanh-trinh.test.js`, `test/cls-hero.test.js` | `games.html`, `index.html`, `academia3d-v2.html`, `js/tiep-tuc.js` | «Gộp» |
| 5 | US5: căn chỉnh, Kirkpatrick, mục lục (P2) | `claude/can-chinh-kirkpatrick` | `test/can-chinh-kirkpatrick.test.js` | `truong-hoc-thuat.html` | «Gộp» |
| 6 | US6: bài «Nhưng…» + lời mời chơi (P3) | `claude/container-bi-tra-ve` | `test/container-bi-tra-ve.test.js` | `container-bi-tra-ve.html`, menu, tin, sitemap, 4 trang | **Chọn 1 trong 3 hướng**, «Gộp» |
| 7 | US7: Một lớp, từng vòng (P3) | `claude/mot-lop-tung-vong` | `test/mot-lop-tung-vong.test.js` | `bang-chung.html` | «Gộp» |

Không có migration Supabase. Không xóa hay đổi tên tệp nào. Không sửa ảnh gốc. Không sửa `lab/ho-chieu-sau-rieng-engine.js` và `-data.js` (hồ sơ quyền tác giả).

## Đối chiếu (05/12/2026)

- **Yêu cầu ↔ việc:** FR-001 ở T001–T002; FR-002 ở T003–T004; FR-003 ở T010 và T012; FR-004 ở T015; FR-005 ở T020–T021; FR-006 và FR-008 áp cho mọi PR; FR-007 kiểm ở mọi PR (không thêm thư viện).
- **Tiêu chí thành công ↔ cách đo:** SC-001 ở T001; SC-002 ở T009; SC-003 và SC-004 ở T019; SC-005 ở T014; SC-006 ở T028.
- **Hiến chương:** không có mâu thuẫn. Nguyên tắc III giữ được nhờ không có build, không có thư viện mới, engine đã có sẵn.
- **Mức trung bình, đã ghi vào rủi ro của kế hoạch:** trang chủ còn 0,2 màn trước giới hạn 12,6 ở 390 px; PR 2 có thể phải chờ PR 4 gom game lại để lấy chỗ.
- **Giả định chưa hỏi chị:** «một nút Chơi mỗi game» (ghi trong spec). Chị không muốn thì PR 4 bỏ T021 phần nút.
