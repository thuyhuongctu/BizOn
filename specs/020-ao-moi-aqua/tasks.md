# Danh sách việc: Áo mới Aqua Splash 2027 cho bizonland.com, giữ Đất sét làm tùy chọn

**Đầu vào**: [spec.md](spec.md), [plan.md](plan.md)

**Quy ước:**
- `[P]` là việc chạy song song được.
- `[US1]`…`[US5]` là câu chuyện trong đặc tả.
- Mỗi PR viết test trước và thấy hỏng; nâng `CACHE` trong `sw.js`; chạy `html-validate@8.24.1` trên tệp đã đổi.

## Giai đoạn 0 – Đặc tả (PR 0)

- [X] T000 Đo hiện trạng, viết `spec.md`, làm rõ 4 câu với chị (04/12/2026), viết `plan.md` và `tasks.md`

## Giai đoạn 1 – Nền chung (đi cùng PR 1)

- [X] T001 Đối chiếu danh sách tệp hồ sơ quyền tác giả (`docs/roadmap/KE-HOACH-DON-HE-SINH-THAI-2026-11.md`, Giai đoạn 3) với các tệp sẽ chạm; ghi kết quả vào mô tả PR 1
- [X] T002 (đổi cách, PR 1) Thay ảnh chụp bằng so đúng giá trị biến :root ở Đất sét với bảng cũ trên 5 trang (ổn định hơn ảnh vì trang có hoạt cảnh); ảnh mốc vẫn chụp ở PR 3 khi đổi màu viết cứng. Ý gốc: Chụp ảnh mốc Đất sét của 10 trang chính, sáng và tối, ở 1 440 và 390 px, vào `test/fixtures/ao-moi-aqua/` (chụp trên main **trước** khi đổi)
- [X] T003 [US1] Viết `test/ao-moi-aqua.test.js` phần P1 và thấy hỏng:
  - mặc định Aqua;
  - game giữ màu;
  - axe-core tương phản ở 10 trang chính;
  - 360 px không tràn ngang.

## Giai đoạn 2 – Câu chuyện 1 + 2: Aqua mặc định và bộ chọn Đất sét (P1) – PR 1

- [X] T004 [US1] Thêm khối biến Aqua sáng vào `css/bizon-clay.css`, có mốc chú thích; giữ cam, nghệ, chữ cam và `--clay-c2..c4`
- [X] T005 [US1] Sửa `scripts/build-clay-chrome.mjs` để chép thêm khối Aqua; chạy lại để sinh `css/bizon-clay-chrome.css`; test build hiện có phải xanh
- [X] T006 [US2] Viết thêm test phần Đất sét và thấy hỏng:
  - gắn thuộc tính, lưu khóa;
  - khung đầu đúng màu;
  - đồng bộ hai tab;
  - giá trị lạ hoặc `localStorage` bị chặn thì về Aqua;
  - so ảnh với mốc T002 (≤ 1 %).
- [X] T007 [US2] `js/bizon-boot.js`: khóa `bizon-bang-mau`, `clayApplyPalette`, `clayCurrentPalette`, sự kiện `storage`
- [X] T008 [US2] `js/bizon-clay-nav.js`: nhóm «Giao diện: Aqua / Đất sét» trong `.cn-panel`, có `aria-pressed`, cao ≥ 44 px, VI/EN; CSS của nhóm nằm trong phần nav của `bizon-clay.css`; sinh lại chrome
- [X] T009 [P] [US2] `tiep-can.html`: một câu VI/EN về cách đổi giao diện
- [X] T010 Nâng `CACHE`; chạy `html-validate` trên tệp đã đổi; chạy test `ao-moi-aqua`, `clay-nav-sync`, `assets-clay-light`; chụp ảnh trước/sau cho chị

## Giai đoạn 3 – Câu chuyện 3: Bản tối Aqua (P2) – PR 2

- [X] T011 [US3] Thêm ca `colorScheme: 'dark'` cho bốn tổ hợp vào test và thấy hỏng
- [X] T012 [US3] Thêm khối Aqua tối vào `css/bizon-clay.css`, đổi ánh nâu sang ánh xanh ở các luật tối riêng; sinh lại chrome
- [X] T013 Nâng `CACHE`; chạy `html-validate`; axe-core 0 lỗi tương phản ở bốn tổ hợp

## Giai đoạn 4 – Câu chuyện 4: Màu viết cứng ở 10 trang chính (P3) – PR 3

- [X] T014 [US4] Viết test quét màu nền và thấy hỏng: Aqua thì không còn bảng màu Đất sét; Đất sét thì khớp mốc T002
- [X] T015 [US4] Đổi màu viết cứng trong 10 trang chính sang biến; thêm biến mới cho màu nhận diện có chủ ý (dải sông, thẻ hồng…); ghi danh sách ngoại lệ có lý do
- [X] T016 [US4] Giữ `index.html` trùng byte `academia3d-v2.html`
- [X] T017 Nâng `CACHE`; chạy `html-validate` trên 11 tệp; ảnh trước/sau cho chị

## Giai đoạn 5 – Câu chuyện 5: Trang công cụ và chữ không rớt (P3) – PR 4

- [X] T018 [US5] Viết test và thấy hỏng: không dòng cuối một từ ở 10 trang chính; 3 trang công cụ có bộ chọn và nền Aqua
- [X] T019 [US5] Thêm `text-wrap` bằng `:where` vào `css/bizon-clay.css`; sinh lại chrome
- [X] T020 [US5] Rà màu viết cứng trong `css/clay-legacy.css` và `css/clay-tool-skin.css`; trang công cụ không nạp boot thì thêm đoạn gắn `data-bang-mau` trong `<head>`
- [X] T021 Nâng `CACHE`; chạy `html-validate`; chạy các bộ test liên quan trên máy (Actions bị chặn vì thanh toán, xem `docs/BRANCH-POLICY.md`)

## Phụ thuộc

- PR 1 trước, vì cần khối biến và khóa lưu.
- PR 2, PR 3, PR 4 đều cần PR 1 và độc lập với nhau. Gộp liền nhau thì đưa main mới vào từng nhánh và lấy `CACHE` lớn nhất + 1.
- T002 (ảnh mốc) phải chụp trước khi gộp PR 1.

## Kế hoạch PR

| PR | Câu chuyện | Nhánh | Test hỏng trước | Tệp chính | Chị làm tay |
|---|---|---|---|---|---|
| 0 | Đặc tả 020 | `claude/ao-moi-aqua` | – | `specs/020-ao-moi-aqua/` | Duyệt, «Gộp», Delete branch |
| 1 | US1 + US2: Aqua mặc định, bộ chọn Đất sét (P1) | `claude/aqua-mac-dinh` | `test/ao-moi-aqua.test.js` (P1) | `css/bizon-clay.css`, `scripts/build-clay-chrome.mjs`, `css/bizon-clay-chrome.css`, `js/bizon-boot.js`, `js/bizon-clay-nav.js`, `tiep-can.html`, `test/fixtures/ao-moi-aqua/`, `sw.js` | **Duyệt ảnh trước/sau**, «Gộp», Delete branch |
| 2 | US3: Bản tối Aqua (P2) | `claude/aqua-ban-toi` | ca tối trong `test/ao-moi-aqua.test.js` | `css/bizon-clay.css`, chrome, `sw.js` | «Gộp», Delete branch |
| 3 | US4: Màu viết cứng 10 trang chính (P3) | `claude/aqua-mau-viet-cung` | test quét màu | 10 trang chính + `academia3d-v2.html`, `css/bizon-clay.css`, `sw.js` | **Duyệt ảnh trước/sau**, «Gộp», Delete branch |
| 4 | US5: Trang công cụ + chữ không rớt (P3) | `claude/aqua-trang-cong-cu` | test dòng cuối + trang công cụ | `css/bizon-clay.css`, `css/clay-legacy.css`, `css/clay-tool-skin.css`, trang công cụ, chrome, `sw.js` | «Gộp», Delete branch |

Không có migration Supabase và không đụng cơ sở dữ liệu thật. Không đổi tên, xóa hay chuyển hướng tệp nào. Không sửa ảnh gốc.
