# Kế hoạch triển khai: Phạm vi miễn phí và cấp phép

**Nhánh**: `claude/mien-phi-giay-phep` | **Ngày**: 2026-11-29 | **Đặc tả**: [spec.md](spec.md)

## Tóm tắt

Thu hẹp phần miễn phí về **Gói Khám phá**: Arcade, Bến Phù Sa, video, Bằng chứng và Học thuật, CVP Lab. Mọi game và Lab còn lại cần **mã lớp gắn giấy phép còn hạn**. Việc chia làm ba lớp:

1. **Văn bản** (P1): LICENSE, Chính sách, Giải pháp và nhãn trên thẻ game nói cùng một phạm vi.
2. **Máy chủ** (P2): bảng giấy phép, gắn lớp với giấy phép, RPC `bizon_kiem_quyen` có giới hạn số lần gọi, tạo lớp cần giấy phép, giấy phép chuyển tiếp cho lớp đang có.
3. **Cổng trình duyệt** (P3): `js/cong-giay-phep.js`, một dòng `<script>` trên mỗi trang trả phí, có ngày bật và nhớ quyền 10 ngày.

4. **Kho riêng tư** (câu chuyện 5): sửa liên kết tới kho, bỏ `specs/`, `.specify/`, `CLAUDE.md` khỏi bản deploy, cắt CI; rồi Hương đổi kho sang riêng tư.

P4 (chơi thử vòng 1) và câu chuyện 6 (game trả phí phục vụ qua máy chủ) chờ hết đợt khóa bản quyền.

## Bối cảnh kỹ thuật

- **Công nghệ:** trang tĩnh, JavaScript không build. Supabase (Postgres 15, RLS, RPC `SECURITY DEFINER`) ở dự án `ceytblfelodpnudomccn`. Gọi RPC bằng `fetch` tới `/rest/v1/rpc/…` với khóa anon sẵn có trong `backend.js`; cổng **không sửa** `backend.js`, chỉ đọc cấu hình đã công khai.
- **Tệp mới:**
  - `supabase/migrations/20261201000000_giay_phep.sql` (PR 2).
  - `test/sql/giay_phep_smoke.sql` (PR 2): chạy trên Postgres cục bộ qua workflow `supabase-student-login.yml`, dùng `test/sql/supabase_auth_stub.sql`.
  - `js/cong-giay-phep.js` (PR 3): tự chạy khi nạp, phủ màn cổng lên trang trước khi người chơi thao tác.
  - `js/cong-giay-phep-core.js` (PR 3): hàm thuần (đọc `?lop=`, xét hạn nhớ, xét ngày bật, chọn câu báo), test được trong Node.
  - `test/pham-vi-mien-phi.test.js` (PR 1), `test/giay-phep-sql.test.js` (PR 2), `test/cong-giay-phep.test.js` (PR 3).
- **Tệp sửa:** liệt kê theo PR ở mục «Tệp sẽ chạm».
- **Lưu trên máy:** `localStorage['bizon-quyen-v1']` = `{ma, games[], het_han, xac_nhan_luc}`; đọc thêm mã lớp đã lưu bởi `js/game3d-login-gate.js` (khóa sẵn có, chỉ đọc).
- **Nhận diện bản app Android:** dựa vào dấu hiệu TWA đã có (`document.referrer` bắt đầu bằng `android-app://` hoặc tham số `?app=android` của `start_url`). PR 3 dò lại dấu hiệu đang dùng trong `manifest` và tài liệu Android trước khi viết.
- **Hiệu năng:** cổng ≤ 8 KB, không nạp thư viện; một lần gọi RPC (giới hạn chờ 5 giây); có quyền nhớ còn hạn thì không gọi mạng trước khi mở game, chỉ làm mới ngầm.
- **Không chạm:**
  - logic của `js/engine.js`, `app.js`, `backend.js`, `js/aibis/*`, khối `<script>` của `brand-passport.html`, `ben-phu-sa*.html` (FR-011, SC-005);
  - cơ sở dữ liệu thật (Hương áp migration bằng workflow, gõ APPLY);
  - bảng giá trên `giai-phap.html`;
  - chữ «miễn phí» trong luật chơi (vật phẩm, lượt chạy thử).

## Kiểm theo hiến chương

| Nguyên tắc | Ảnh hưởng | Cách giữ |
|---|---|---|
| I. Học là chính | Không đổi luật chơi, điểm số | Cổng đứng trước game, không chen giữa ván. P4 (chặn giữa ván) hoãn. |
| II. Nói thật | **Có**: câu chính sách trong hiến chương («Bật Nghiệp và Hộ Chiếu Thương Hiệu dùng thử một học kỳ») đổi | PR 1 sửa hiến chương bằng `/speckit-constitution` (nâng 1.1.0). Cổng ghi đúng sự thật: «khóa trình duyệt», không hứa điều máy chủ không làm. |
| III. Trang tĩnh (không thương lượng) | Có: thêm một tệp JS và một lần gọi máy chủ | Không có bước build. Cổng chạy ngoại tuyến bằng quyền nhớ 10 ngày. Có trạng thái đang tải, lỗi, mất mạng. Song ngữ `data-en`. Nút ≥ 44 px, không tràn ở 360 px, tương phản ≥ 4,5, chế độ tối. `sw.js` đưa `js/cong-giay-phep*.js` vào bộ nhớ đệm. |
| IV. Có test | Mỗi PR có test hỏng trước | PR 1: test chữ tĩnh. PR 2: test SQL trên Postgres cục bộ và test tĩnh migration. PR 3: Playwright trên toàn bộ danh sách trang, RPC giả lập bằng `page.route`. html-validate 0 lỗi, `sw.js` +1, `index.html` trùng byte `academia3d-v2.html` khi PR 1 đổi nhãn trang chủ. |
| V. Dữ liệu tối thiểu | Có: bảng mới | Bảng `bizon_giay_phep` bật RLS, thu hồi mọi quyền trực tiếp. RPC kiểm quyền chỉ trả về danh sách game và ngày hết hạn, không trả tên đơn vị. Không lưu dữ liệu sinh viên mới; bảng đếm lần gọi dùng lại `key_check_attempts`. |
| II. Nói thật (kho) | Có: các câu «khoa học mở», liên kết tới mã nguồn | PR 4 sửa câu chữ cho đúng kho riêng tư; tài liệu nghiên cứu vẫn công khai ở kho tài liệu riêng. |
| Ràng buộc: hồ sơ bản quyền | Có | Chỉ thêm **một dòng** `<script src="js/cong-giay-phep.js" defer data-game="…"></script>` trước `</body>`, như Hương đã cho phép. Test PR 3 so `git diff` của từng tệp khóa: chỉ đúng một dòng thêm, không dòng xóa. |
| Quy trình | | Mỗi PR một nhánh, PR nháp tiếng Việt, gộp khi Hương nói «Gộp». |

Không có vi phạm cần ghi vào bảng «Độ phức tạp».

## Tệp sẽ chạm

**PR 1 – văn bản và nhãn (P1):**
- `LICENSE` mục 2 (VI và EN), ngày hiệu lực; `README.md`.
- `chinh-sach.html`, `giai-phap.html`, `js/site-ui.js` (chuỗi chính sách dùng chung), `dinh-huong.html`, `lien-he.html` (mục «Xin mã dùng thử»).
- `huong-dan-cai-dat.html`, `docs/huong-dan-ch-play.md`.
- Nhãn thẻ: `games.html`, `vao-lop.html`, `index.html` + `academia3d-v2.html` (trùng byte), `hub-3d.html`.
- `docs/youtube/giong-kenh.md`, `docs/youtube/ho-so-dang-8-video.md`.
- `.specify/memory/constitution.md` (nguyên tắc II).
- `sw.js`, `test/pham-vi-mien-phi.test.js`.

**PR 2 – máy chủ (P2):**
- `supabase/migrations/20261201000000_giay_phep.sql`, `test/sql/giay_phep_smoke.sql`.
- `.github/workflows/supabase-student-login.yml` (chạy smoke), `.github/workflows/supabase-migrate.yml` (thêm tên migration).
- `Trang Giang Vien.dc.html`: mục Quản trị có bảng giấy phép (tạo, gia hạn, mã dùng thử); câu báo khi tạo lớp bị từ chối. Trang `.dc` không thuộc hồ sơ bản quyền.
- `docs/huong-dan-giang-vien.md` (cách xin giấy phép), `docs/sao-luu-supabase.md` (bảng mới vào danh sách sao lưu nếu script liệt kê bảng).
- `sw.js`, `test/giay-phep-sql.test.js`.

**PR 3 – cổng (P3)**, mỗi trang thêm một dòng nạp script:
- Bật Nghiệp: `game.html`, `BizOn Game 3D.html` (gồm Cảng Cái Mép).
- Hộ Chiếu Thương Hiệu: `brand-passport.html`, `brand-passport-v2.html`, `brand-passport-learning.html`, `ho-chieu-thuong-hieu.html`, `Ho Chieu Thuong Hieu 3D.html`, `Ho Chieu Mini.dc.html`, `Ho Chieu Mini 3D.html`.
- Hộ Chiếu Sầu Riêng, **cả 2D, v2, 3D**: `lab/ho-chieu-sau-rieng.html`, `-v2.html`, `-3d.html`. Không sửa `-engine.js`, `-data.js`, `-core.js`.
- `hanh-trinh.html`; Lab: `lab/cmr-lab.html`, `lab/ie-lab.html`, `lab/nha-may-fdi.html`, `lab/khoi-nghiep-tinh-huong.html`, `lab/day-chuyen-sau-rieng.html`, `lab/hanh-trinh-sau-rieng.html`; pitch: `lab/pitch-goi-von.html`, `lab/pitch-quy.html`.
- Công cụ giảng viên: `man-hinh-lop-hoc.html`. Riêng `Trang Giang Vien.dc.html` **không** gắn cổng mã lớp: trang đã cần đăng nhập giảng viên, và quyền tạo lớp do PR 2 kiểm ở máy chủ.
- `js/cong-giay-phep.js`, `js/cong-giay-phep-core.js`, `sw.js`, `test/cong-giay-phep.test.js`, `docs/huong-dan-giang-vien.md`.

**PR 4 – kho riêng tư (câu chuyện 5):**
- Liên kết tới kho trên trang không thuộc hồ sơ: `dinh-huong.html` (bảng mã engine), `truong-hoc-thuat.html`, `thiet-ke-nghien-cuu.html`, `lumina.html`, `truong-giang-vien.html`, `hau-truong.html`, `giai-phap.html` (LICENSE), `lien-he.html`, `du-an.html`, `chinh-sach.html`, `bang-chung.html`, `cham-tinh-huong.html`, `huong-dan-cai-dat.html`. Bảng mã engine trên `dinh-huong.html` đổi thành «mã nguồn cấp cho hội đồng thẩm định và đối tác nghiên cứu khi có yêu cầu».
- Tài liệu nghiên cứu cần công khai chép sang kho tài liệu công khai mới (mặc định `thuyhuongctu/BizOn-nghien-cuu`, **Hương tạo kho**); liên kết trỏ sang đó.
- `play-store/listing/*.md`, `README.md`, `android/README.md`, `docs/*`: sửa liên kết (không bắt buộc, vì không deploy).
- `.github/workflows/deploy-pages.yml`: thêm `specs .specify CLAUDE.md` vào bước «Chỉ giữ tệp của trang».
- `.github/workflows/tests.yml`: chạy khi PR `ready_for_review` / `synchronize` của PR không nháp và khi push main; `concurrency` hủy lượt cũ. Các workflow chạy lại test mà `tests.yml` đã chạy chuyển sang `workflow_dispatch` (theo mục 4 của kế hoạch dọn hệ sinh thái), ghi lại trong `docs/BRANCH-POLICY.md`. Cập nhật quy trình gộp trong `CLAUDE.md`: bỏ nháp trước khi chờ CI.
- `test/kho-rieng-tu.test.js`: quét các trang được deploy, không còn liên kết tới kho (ngoại lệ: tệp khóa bản quyền); bản deploy giả lập không có `specs/`, `.specify/`, `CLAUDE.md`.
- Ngoại lệ còn trỏ về kho cho tới Giai đoạn 3: `game.html`, `doi-ngu.html`, `classic-home.html` (nếu thuộc hồ sơ; PR 4 kiểm lại danh sách hồ sơ).
- **Hương làm tay sau khi gộp:** mua GitHub Pro nếu chưa có; Settings → Change visibility → Private; kiểm Pages vẫn bật và tên miền bizonland.com còn; đặt hạn mức chi tiêu cho Actions.

**Không gắn cổng:** `games.html`, `ben-phu-sa.html`, `-v2`, `-v8`, `-3d`, `hub-3d.html`, `van-phong-*.html`, trang chủ, `bang-chung.html`, `truong-hoc-thuat.html`, `lab/cvp-studio.html`, `lab/bo-do-tien-quyet.html`. Test PR 3 kiểm cả danh sách này.

## Thiết kế máy chủ (PR 2)

Chi tiết ở [data-model.md](data-model.md) và [contracts/kiem-quyen.md](contracts/kiem-quyen.md).

- `bizon_giay_phep`: một dòng là một giấy phép, cấp theo `ten_mien` (trường) hoặc `email` (giảng viên), loại `giay_phep` | `dung_thu` | `chuyen_tiep`.
- `instructor_class_access` thêm cột `giay_phep_id uuid null`, không xóa, không đổi cột cũ.
- `bizon_claim_class`: thay bằng bản kiểm thêm giấy phép (còn hạn, chưa quá `so_lop_toi_da`), gắn `giay_phep_id`. Tài khoản quản trị vẫn tạo được lớp không cần giấy phép.
- `bizon_kiem_quyen(p_ma text)`: gọi được bằng anon, giới hạn qua `key_check_attempts`, trả `{hop_le, games, het_han, ly_do}`. Mã `DEMO-2026` luôn hợp lệ, chỉ mở dữ liệu mẫu.
- **Chuyển tiếp:** migration tạo một giấy phép `chuyen_tiep` hết hạn 30/6/2027 và gắn mọi lớp đang có. Ngày bật 04/01/2027 nằm trong cột `bizon_cau_hinh` để đổi bằng một câu SQL, không cần sửa trang.
- **Kiểm trên Postgres cục bộ:** smoke SQL tạo giấy phép trường, giấy phép giảng viên, mã dùng thử hết hạn, giảng viên không giấy phép, lớp cũ; kiểm từng kịch bản nghiệm thu của câu chuyện 2. Không chạy lệnh nào lên dự án thật.
- **Hương làm tay sau khi gộp:** chạy workflow «Supabase – áp migration lên production» (gõ APPLY); tạo giấy phép thật cho CTU, UMK, KT330H trong Trang Giảng viên trước 04/01/2027.

## Thiết kế cổng (PR 3)

Thứ tự khi trang nạp `js/cong-giay-phep.js`:

1. Đọc `data-game` của thẻ script (ví dụ `bat-nghiep`, `hcth`, `hcsr`, `lab`, `pitch`, `hanh-trinh`, `lop-hoc`).
2. Trước ngày bật: hiện dải báo «Từ 04/01/2027 cần mã lớp», không chặn.
3. Có quyền nhớ còn hạn nhớ (10 ngày) và giấy phép chưa hết hạn, có game này: cho vào, làm mới ngầm.
4. Có `?lop=` hoặc mã lớp đã lưu từ cổng đăng nhập game: gọi `bizon_kiem_quyen`; hợp lệ thì lưu và cho vào.
5. Còn lại: phủ màn cổng (`role="dialog"`, `aria-modal`, khóa cuộn, giữ focus trong cổng). Ô nhập mã, nút «Mở game», nút «Chơi Bến Phù Sa miễn phí», dòng «Xem gói cho nhà trường» (ẩn trong bản app Android).
6. Lỗi mạng hay máy chủ: báo lỗi, nút «Thử lại», không treo.

Cổng là «khóa cửa lịch sự». Kết quả của ván không có mã vẫn bị máy chủ từ chối khi gửi lên lớp, vì RLS hiện có đã đòi mã lớp tồn tại.

## Rủi ro và cách giảm

| Rủi ro | Cách giảm |
|---|---|
| Lớp đang học bị chặn | Giấy phép chuyển tiếp đến 30/6/2027; ngày bật đầu HK II; trước ngày bật chỉ báo. |
| Cổng vỡ trang khóa bản quyền | Cổng dùng Shadow DOM, không đụng biến toàn cục của trang; test Playwright mở từng trang, không lỗi JS. |
| Dò mã lớp | Giới hạn số lần gọi theo IP như `bizon_check_key_gate`; mã lớp đủ dài. |
| Google Play coi mã lớp là «mở khóa nội dung trả phí ngoài» | Bản app không hiện giá, không có đường dẫn mua; Hương đọc lại chính sách trước khi phát hành bản app mới. |
| Kho riêng tư làm vượt số phút CI | Bộ test chỉ chạy khi bỏ nháp và khi gộp; hủy lượt cũ; workflow trùng chạy tay. Ước tính mỗi PR khoảng 2–3 lượt × 21 phút. Hương đặt hạn mức chi tiêu. |
| Đổi kho trước khi sửa liên kết | Thứ tự bắt buộc: gộp PR 4 rồi mới đổi chế độ kho. |
| Hương chưa áp migration mà PR 3 đã gộp | Cổng gặp lỗi «hàm không tồn tại» thì coi như trước ngày bật (chỉ báo, không chặn) và ghi lỗi vào console. |

## Độ phức tạp

Không có.
