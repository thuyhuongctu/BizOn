# Danh sách việc: Phạm vi miễn phí và cấp phép

**Đầu vào**: [spec.md](spec.md), [plan.md](plan.md), [data-model.md](data-model.md), [contracts/kiem-quyen.md](contracts/kiem-quyen.md)

Ký hiệu: `[P]` làm song song được (khác tệp, không phụ thuộc); `[US1]`… là câu chuyện. Mỗi PR: viết test trước, thấy hỏng, rồi mới sửa.

## Giai đoạn 1 – Câu chuyện 1: văn bản và nhãn (P1) · PR 1

- [X] T001 [US1] Viết `test/pham-vi-mien-phi.test.js` (hỏng trước): LICENSE, `chinh-sach.html`, `giai-phap.html`, README có cùng danh sách Gói Khám phá (Arcade, Bến Phù Sa, video, Bằng chứng, Học thuật, CVP Lab); không tệp công khai nào còn «dùng thử một học kỳ» cho mọi cơ sở hay «cả hai ứng dụng miễn phí»; nhãn «Miễn phí»/«Cần mã lớp» (VI/EN) trên thẻ của `games.html`, `vao-lop.html`, `index.html`, `hub-3d.html`; lời mời video chỉ hứa Bến Phù Sa; Playwright 360 px không tràn ngang.
- [X] T002 [US1] Sửa `LICENSE` mục 2 (VI và EN), ghi ngày hiệu lực 04/01/2027 cho phần giới hạn; `README.md`. **Hương duyệt câu chữ LICENSE trước khi gộp.**
- [X] T003 [P] [US1] `chinh-sach.html`, `js/site-ui.js`: mục «Phạm vi miễn phí» theo Gói Khám phá, mã dùng thử một học kỳ do Hương cấp, giấy phép chuyển tiếp đến 30/6/2027.
- [X] T004 [P] [US1] `giai-phap.html`, `dinh-huong.html`, `lien-he.html` (mục «Xin mã dùng thử»).
- [X] T005 [P] [US1] `huong-dan-cai-dat.html`, `docs/huong-dan-ch-play.md`: bỏ lời hứa miễn phí trọn gói; ghi việc Hương tự sửa mô tả trên Google Play.
- [X] T006 [P] [US1] Nhãn thẻ game: `games.html`, `vao-lop.html`, `hub-3d.html`, `index.html` rồi chép trùng byte sang `academia3d-v2.html`.
- [X] T007 [P] [US1] `docs/youtube/giong-kenh.md`, `docs/youtube/ho-so-dang-8-video.md`: lời mời cuối video.
- [X] T008 [US1] `.specify/memory/constitution.md` nguyên tắc II theo chính sách mới, nâng 1.1.0 (`/speckit-constitution`).
- [X] T009 [US1] `sw.js` +1; html-validate 0 lỗi trên các trang đã đổi; chạy test liên quan (`gon-trang-chu`, `loi-vao-tu-hoc`, `don-dieu-huong`).

## Giai đoạn 2 – Câu chuyện 2: giấy phép trên máy chủ (P2) · PR 2

- [X] T010 [US2] Viết `test/sql/giay_phep_smoke.sql` (hỏng trước): bốn kịch bản nghiệm thu của câu chuyện 2, cộng: lớp cũ có giấy phép chuyển tiếp; quá `so_lop_toi_da` bị từ chối; anon không đọc được `bizon_giay_phep`; gọi `bizon_kiem_quyen` quá ngưỡng thì `qua_nhieu_lan`; `DEMO-2026` luôn hợp lệ.
- [X] T011 [US2] Viết `test/giay-phep-sql.test.js` (kiểm tĩnh): RLS bật, `revoke all`, `security definer` có `search_path`, không `drop table`/`delete from`/`truncate`; migration có trong `supabase-migrate.yml`; smoke có trong `supabase-student-login.yml`.
- [X] T012 [US2] `supabase/migrations/20261201000000_giay_phep.sql`: bảng `bizon_giay_phep`, `bizon_cau_hinh`, cột `instructor_class_access.giay_phep_id`, `bizon_kiem_quyen`, bản mới của `bizon_claim_class`, các hàm `bizon_admin_giay_phep_*`, giấy phép chuyển tiếp gắn lớp cũ.
- [X] T013 [US2] Thêm bước smoke vào `.github/workflows/supabase-student-login.yml`; thêm tên migration vào `.github/workflows/supabase-migrate.yml`.
- [X] T014 [US2] `Trang Giang Vien.dc.html`: mục Quản trị «Giấy phép» (danh sách, tạo, mã dùng thử, gắn lớp, đổi ngày bật khóa); câu báo dễ hiểu khi tạo lớp bị từ chối. Test Playwright với RPC giả lập: `test/giay-phep-quan-tri.test.js`.
- [X] T015 [P] [US2] `docs/huong-dan-giang-vien.md` (xin giấy phép, mã dùng thử); kiểm `docs/sao-luu-supabase.md` có cần thêm bảng mới.
- [X] T016 [US2] `sw.js` +1; html-validate 0 lỗi. **Hương làm tay sau khi gộp:** áp migration bằng workflow (gõ APPLY); tạo giấy phép thật cho CTU, UMK, KT330H trước 04/01/2027.

## Giai đoạn 3 – Câu chuyện 3: cổng ở cửa game trả phí (P3) · PR 3 (cần PR 2 đã gộp)

- [X] T017 [US3] Viết `test/cong-giay-phep.test.js` (hỏng trước), RPC giả lập bằng `page.route`, ngày giả bằng `?cong_ngay=`:
  - mọi trang trả phí trong plan: sau ngày bật, không mã thì thấy cổng, không thấy màn chọn vai hay vòng chơi; trước ngày bật chỉ có dải báo;
  - `?lop=` hợp lệ vào thẳng ≤ 3 giây; mã sai và mã hết hạn có câu báo đúng;
  - đã xác nhận rồi ngắt mạng: vẫn vào trong 10 ngày, ngày 11 thì cần mạng;
  - máy chủ lỗi hoặc chậm: có nút «Thử lại», không treo; hàm chưa tồn tại thì coi như trước ngày bật;
  - mọi trang miễn phí trong plan: không có cổng;
  - giả lập app Android: không có giá, không có «Xem gói cho nhà trường»;
  - 360 px, chế độ tối, VI/EN, nút ≥ 44 px, giữ focus trong cổng; không lỗi JS;
  - mỗi tệp khóa bản quyền: `git diff main` chỉ thêm đúng một dòng `<script src="…cong-giay-phep.js"`, không dòng xóa.
- [X] T018 [US3] Hàm thuần nằm ngay trong `js/cong-giay-phep.js` (xuất `core` cho Node) thay vì tệp `-core.js` riêng: trang chỉ được thêm một dòng nạp, tách tệp sẽ thêm một lượt tải. Test Node ở đầu `test/cong-giay-phep.test.js`.
- [X] T019 [US3] `js/cong-giay-phep.js` (tự gắn lại khi trang đóng gói x-dc thay cả `<html>`, như `lab/ho-chieu-sau-rieng-3d.html`; máy thử 127.0.0.1 chỉ chạy cổng khi có `?cong_ngay=`): Shadow DOM, đọc `data-game`, quyền nhớ `bizon-quyen-v1`, đọc mã đã lưu của `js/game3d-login-gate.js`, gọi `bizon_kiem_quyen` (chờ tối đa 5 giây).
- [X] T020 [P] [US3] Thêm một dòng nạp vào Bật Nghiệp: `game.html`, `BizOn Game 3D.html`.
- [X] T021 [P] [US3] Thêm một dòng nạp vào Hộ Chiếu Thương Hiệu: 7 trang.
- [X] T022 [P] [US3] Thêm một dòng nạp vào Hộ Chiếu Sầu Riêng 2D, v2, 3D; kiểm cả ba bản vẫn chạy (engine, data, core không đổi).
- [X] T023 [P] [US3] Thêm một dòng nạp vào `hanh-trinh.html`, 6 Lab, 2 trang pitch, `man-hinh-lop-hoc.html`.
- [X] T024 [US3] `sw.js` +1 và thêm `js/cong-giay-phep*.js` vào bộ nhớ đệm; html-validate 0 lỗi; `docs/huong-dan-giang-vien.md` (gửi `?lop=` cho sinh viên); chạy lại test của các game đã gắn cổng.

- [X] T035 [US3] Migration `20261202000000_giay_phep_demo.sql`: `DEMO-2026` luôn hợp lệ (kiểm trên máy chủ thật 30/11/2026 thấy trả «khong_co» vì lớp mẫu chỉ có trong trình duyệt). **Hương áp bằng workflow.**

## Giai đoạn 3b – Câu chuyện 5: kho riêng tư (P2) · PR 4

- [X] T026 [US5] Viết `test/kho-rieng-tu.test.js` (hỏng trước): quét các trang được deploy, không còn liên kết tới `github.com/thuyhuongctu/BizOn` (ngoại lệ ghi rõ: tệp khóa bản quyền); chạy bước «Chỉ giữ tệp của trang» của `deploy-pages.yml` trên bản sao tạm thì không còn `specs/`, `.specify/`, `CLAUDE.md`; `tests.yml` có `concurrency` và không chạy trên PR nháp.
- [X] T027 [US5] Kiểm lại danh sách tệp thuộc hồ sơ bản quyền (`docs/ip/*/README.md`) để chốt ngoại lệ.
- [X] T028 [P] [US5] Sửa liên kết và câu «khoa học mở» trên 13 trang không thuộc hồ sơ (plan, PR 4); bảng mã engine trên `dinh-huong.html` đổi thành «cấp khi có yêu cầu».
- [X] T029 [P] [US5] Chuẩn bị bộ tài liệu nghiên cứu công khai (CITATION.cff, bộ câu hỏi, kết quả trước–sau, lời thoại Lumina, đối sánh nền tảng) để Hương đưa lên kho tài liệu công khai. **Hương tạo kho `BizOn-nghien-cuu`.**
- [X] T030 [US5] `deploy-pages.yml` bỏ `specs .specify CLAUDE.md`; `tests.yml` chạy khi PR không nháp và mỗi tuần một lượt trên main (bỏ lượt chạy lại sau mỗi lần gộp), có `concurrency`; workflow trùng chuyển `workflow_dispatch`; ghi `docs/BRANCH-POLICY.md`; sửa quy trình gộp trong `CLAUDE.md`.
- [X] T031 [US5] `sw.js` +1; html-validate 0 lỗi. `README.md`, `play-store/listing/*.md`, `android/README.md` không đưa lên web, đi theo kho riêng tư nên giữ nguyên; địa chỉ chính sách quyền riêng tư (`thuyhuongctu.github.io/BizOn/…`) vẫn chuyển về bizonland.com.
- [X] T034 [US5] Cách 2 (Hương chọn 30/11/2026, chưa mua được GitHub Pro): `scripts/release/day-sang-kho-cong-khai.sh` và `deploy-pages.yml` đẩy bản trang sang kho công khai `BizOn-site` khi có secret `SITE_DEPLOY_TOKEN`; hướng dẫn `docs/trien-khai-bizon-site.md`; test `test/trien-khai-kho-cong-khai.test.js`.
- [ ] T032 [US5] **Hương làm tay sau khi gộp PR 4:** mua GitHub Pro nếu chưa có; đổi kho sang Private; kiểm Pages và bizonland.com; đặt hạn mức chi tiêu Actions. Em kiểm lại trang, app, sao lưu Supabase sau khi đổi.

## Giai đoạn 4 – Câu chuyện 4: chơi thử vòng 1 (P4) · PR 5 (sau khi có giấy chứng nhận bản quyền)

- [ ] T025 [US4] Đặc tả lại chi tiết khi hết đợt khóa (cần sửa logic `app.js`, `js/engine.js`, khối mã `brand-passport.html`, `ben-phu-sa*.html`). Không làm trong đợt này.
- [ ] T033 [US6] Đặc tả riêng khi có giấy chứng nhận: game trả phí phục vụ qua máy chủ có kiểm giấy phép (đường dẫn có chữ ký), bỏ khỏi bản deploy công khai.

## Phụ thuộc

PR 1 độc lập, làm trước. PR 2 độc lập với PR 1 về mã nhưng nên gộp sau PR 1 để lời hứa công khai đổi trước. PR 3 cần PR 2 đã gộp **và** Hương đã áp migration (nếu chưa áp, cổng chỉ báo, không chặn). PR 4 (kho riêng tư) độc lập với PR 2, PR 3, có thể làm ngay sau PR 1; Hương chỉ đổi chế độ kho **sau khi** PR 4 đã gộp. PR 5, PR 6 chờ giấy chứng nhận.

## Kế hoạch PR

| PR | Câu chuyện | Nhánh | Test hỏng trước | Tệp chính |
|---|---|---|---|---|
| 1 | P1 – văn bản, nhãn | `claude/mien-phi-giay-phep` (cùng thư mục đặc tả) | `test/pham-vi-mien-phi.test.js` | `LICENSE`, `README.md`, `chinh-sach.html`, `giai-phap.html`, `js/site-ui.js`, `dinh-huong.html`, `lien-he.html`, `huong-dan-cai-dat.html`, `games.html`, `vao-lop.html`, `index.html` = `academia3d-v2.html`, `hub-3d.html`, `docs/youtube/*`, `docs/huong-dan-ch-play.md`, constitution, `sw.js`. **Hương duyệt câu chữ LICENSE.** |
| 2 | P2 – giấy phép máy chủ | `claude/giay-phep-may-chu` | `test/sql/giay_phep_smoke.sql`, `test/giay-phep-sql.test.js` | `supabase/migrations/20261201000000_giay_phep.sql`, 2 workflow, `Trang Giang Vien.dc.html`, `docs/huong-dan-giang-vien.md`, `sw.js`. **Hương áp migration (APPLY) và tạo giấy phép CTU, UMK, KT330H.** |
| 3 | P3 – cổng | `claude/cong-giay-phep` | `test/cong-giay-phep.test.js` | `js/cong-giay-phep.js`, `js/cong-giay-phep-core.js`, một dòng nạp trên 22 trang trả phí, `sw.js`. Cần PR 2 đã gộp. |
| 4 | Câu chuyện 5 – kho riêng tư | `claude/kho-rieng-tu` | `test/kho-rieng-tu.test.js` | 13 trang có liên kết tới kho, `deploy-pages.yml`, `tests.yml` và workflow trùng, `CLAUDE.md`, `docs/BRANCH-POLICY.md`, `sw.js`. **Hương tạo kho tài liệu công khai, mua GitHub Pro, đổi kho sang Private sau khi gộp.** |
| 5 | P4 – chơi thử vòng 1 | (sau) | (sau) | Chờ giấy chứng nhận bản quyền. |
| 6 | Câu chuyện 6 – game trả phí qua máy chủ | (sau) | (sau) | Chờ giấy chứng nhận; đặc tả riêng. |

Sau mỗi lần gộp, Hương bấm «Delete branch» trên GitHub.
