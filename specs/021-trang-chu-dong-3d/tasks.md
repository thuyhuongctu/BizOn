# Danh sách việc: Địa cầu giao thương + sa bàn «Sông ra biển» 3D cho hero trang chủ, giữ ba nhân vật

**Đầu vào**: [spec.md](spec.md), [plan.md](plan.md)

**Quy ước:**
- `[P]` là việc chạy song song được.
- `[US1]`…`[US3]` là câu chuyện trong đặc tả.
- Mỗi PR viết test trước và thấy hỏng; nâng `CACHE` trong `sw.js`; chạy `html-validate@8.24.1` trên tệp đã đổi; `index.html` trùng byte `academia3d-v2.html`.

## Giai đoạn 0 – Đặc tả (PR 0)

- [X] T000 Khảo sát jemappellehuong.com và trang chủ BizOn. Dựng 3 bản demo; chị chọn A, chỉ máy tính, bấm mở game; sau đó chị duyệt «A và B, giữ Lumina, Tu Phan, Tèo Soi, thêm chi tiết động», em làm bản ghép `demo/ket-hop.*` (04/12/2026). Viết `spec.md`, `plan.md`, `tasks.md`.

## Giai đoạn 1 – Câu chuyện 1: Địa cầu và sa bàn ở hero máy tính, giữ ba nhân vật (P1) – PR 1

- [X] T001 [US1] Viết `test/trang-chu-3d.test.js` và thấy hỏng:
  - 1 440 px có canvas và cảnh vẽ khung;
  - ảnh ba nhân vật cùng chỗ, cùng cỡ (± 1 px) trước và sau;
  - `.hp-sun` và `.hp-base` ẩn khi có cảnh, hiện lại khi không có;
  - 390 px, giảm chuyển động và Tiết kiệm dữ liệu thì không tải three.js;
  - tab ẩn thì ngừng vẽ;
  - đổi giao diện thì đổi màu;
  - không lỗi JS, không tràn ngang;
  - LCP và CLS không kém quá 5 %.
- [X] T002 [US1] `js/trang-chu-3d.js`, tách từ `demo/ket-hop.js`:
  - máy quay trực giao theo điểm ảnh của `.hp-stage`;
  - địa cầu ở chỗ `.hp-sun`;
  - sa bàn (sông, vườn, cảng, tàu, ghe) ở chỗ `.hp-base`;
  - dựng lại khi đổi cỡ cửa sổ;
  - máy quay nghiêng theo con trỏ (không áp cho màn cảm ứng);
  - mật độ điểm ảnh ≤ 2;
  - `IntersectionObserver` và `visibilitychange` để ngừng vẽ;
  - màu lấy từ biến CSS, `MutationObserver` theo `data-theme` và `data-bang-mau`.
- [X] T003 [US1] `index.html`: importmap, đoạn nạp lười theo FR-001 và FR-002, CSS cho canvas nằm sau ảnh và mờ chuyển; chép sang `academia3d-v2.html`.
- [X] T004 Nâng `CACHE`, thêm mô-đun vào danh sách lưu của `sw.js`. Chạy `html-validate` và các test sẵn có của trang chủ. Chụp ảnh trước/sau cho chị.

## Giai đoạn 2 – Câu chuyện 2: Bấm vào chi tiết để vào game (P2) – PR 2

- [ ] T005 [US2] Thêm test và thấy hỏng:
  - 4 nhãn là `<a>` với `href` đúng, có VI/EN;
  - Tab và Enter mở đúng trang;
  - bấm chuột vào mô hình thì điều hướng đúng;
  - rê chuột thì con trỏ thành bàn tay.
- [ ] T006 [US2] Nhãn `<a>` trong lớp nhãn; bắt tia (raycast) khi rê và bấm; nơi được rê nhô lên nhẹ.
- [ ] T007 Nâng `CACHE`; `html-validate`; kiểm tương phản nhãn ở 4 tổ hợp giao diện.

## Giai đoạn 3 – Câu chuyện 3: Chi tiết động cho nhân vật và cảnh (P3) – PR 3

- [ ] T008 [US3] Thêm test và thấy hỏng:
  - rê chuột thì nhân vật dịch ≤ 12 px, địa cầu ≤ 4 px;
  - giảm chuyển động thì không dịch;
  - ở chế độ tối có nguồn sáng đèn.
- [ ] T009 [US3] Thêm các chi tiết động:
  - chiều sâu theo chuột cho ảnh nhân vật, tem, hộ chiếu (chỉ máy có chuột);
  - Lumina và thầy Tu Phan đung đưa rất nhẹ; Tèo Soi vỗ cánh khi rê chuột;
  - cẩu nâng hạ container; tàu ra biển và quay lại;
  - ở chế độ tối: đèn cảng, đèn ghe, thành phố trên địa cầu sáng lên.
- [ ] T010 Nâng `CACHE`; chụp ảnh sáng/tối cho chị.

## Giai đoạn 4 – Câu chuyện 4: Dải «Bến BizOn 3D» chìm, đội C-suite tự dạo (P2) – PR 4

- [X] T011 [US4] Thêm test và thấy hỏng:
  - `hub-3d.html?nen=1` không có bảng chọn vai, nút điều khiển hay âm thanh;
  - có 5 vai đang đi (vị trí đổi theo thời gian, tốc độ ≈ 1,15 đơn vị/giây) và Lumina, thầy Tu Phan đứng yên;
  - trang chủ 1 440 px: iframe tải lười khi cuộn tới, nút «Vào Bến BizOn 3D» mở `hub-3d.html`;
  - 390 px hoặc giảm chuyển động: không có iframe, chỉ ảnh tĩnh;
  - chế độ chơi thường của `hub-3d.html` không đổi (các test `ben-bizon-*` vẫn xanh).
- [X] T012 [US4] `js/ben-bizon.js` cùng một mô-đun nhỏ mới `js/ben-bizon-nen.js`:
  - chế độ `?nen=1`: bỏ giao diện, máy quay tự lướt;
  - năm vai đi theo chặng giữa các điểm, đôi lúc dừng trò chuyện;
  - ngừng vẽ khi tab ẩn hoặc khi trang cha báo khuất.
- [X] T013 [US4] Trang chủ:
  - dải `.hp-ben` dưới hero, giữ sẵn chiều cao;
  - ảnh chờ `assets/covers/ben-bizon-nen-v1.webp` (tệp mới, chụp từ cảnh);
  - iframe tải lười bằng `IntersectionObserver`, chỉ khi đạt điều kiện FR-001;
  - nút «Vào Bến BizOn 3D», song ngữ;
  - chép sang `academia3d-v2.html`.
- [X] T014 Nâng `CACHE`; `html-validate`; chụp ảnh dải và các khung nhân vật đang đi cho chị xem; chạy các test `ben-bizon` và test trang chủ.

## Phụ thuộc

- PR 1 trước. PR 2 và PR 3 cần PR 1 và độc lập với nhau. PR 4 độc lập với PR 1–3, làm được song song. Nếu gộp liền nhau thì đưa main mới vào từng nhánh và lấy `CACHE` lớn nhất + 1.

## Kế hoạch PR

| PR | Câu chuyện | Nhánh | Test hỏng trước | Tệp chính | Chị làm tay |
|---|---|---|---|---|---|
| 0 | Đặc tả 021 + demo ba hướng | `claude/trang-chu-dong-3d` | – | `specs/021-trang-chu-dong-3d/` | Duyệt, «Gộp» |
| 1 | US1: địa cầu + sa bàn ở hero máy tính, giữ ba nhân vật (P1) | `claude/trang-chu-3d-p1` | `test/trang-chu-3d.test.js` | `js/trang-chu-3d.js`, `index.html`, `academia3d-v2.html`, `sw.js` | **Xem ảnh trước/sau**, «Gộp» |
| 2 | US2: bấm vào chi tiết mở game (P2) | `claude/trang-chu-3d-p2` | thêm vào cùng tệp test | `js/trang-chu-3d.js`, `index.html`, `academia3d-v2.html`, `sw.js` | «Gộp» |
| 4 | US4: dải Bến BizOn 3D chìm, đội C-suite tự dạo (P2) | `claude/trang-chu-3d-p4` | thêm vào cùng tệp test | `js/ben-bizon.js`, `js/ben-bizon-nen.js`, `index.html`, `academia3d-v2.html`, ảnh chờ mới, `sw.js` | **Xem ảnh nhân vật đi**, «Gộp» |
| 3 | US3: chiều sâu theo chuột, nhân vật đung đưa, cẩu, tàu, đèn đêm (P3) | `claude/trang-chu-3d-p3` | thêm vào cùng tệp test | `js/trang-chu-3d.js`, `index.html`, `academia3d-v2.html`, `sw.js` | **Xem ảnh sáng/tối**, «Gộp» |

Không có migration Supabase. Không đổi tên, xóa hay chuyển hướng tệp nào. Không sửa ảnh gốc.

## Đối chiếu (04/12/2026)

- Mỗi yêu cầu FR-001 đến FR-008 đều có việc tương ứng: FR-001 và FR-002 ở T003; FR-003 và FR-004 ở T002; FR-005 ở T003; FR-006 ở T006; FR-007 ở T004, T007 và T010; FR-008 áp cho mọi PR.
- Mỗi tiêu chí thành công đều có cách đo: SC-001 và SC-002 ở T001; SC-003 ở T005; SC-004 ở T007.
- Không có mâu thuẫn với hiến chương. Rủi ro còn lại: WebGL trong máy test là SwiftShader (chạy bằng CPU), nên chỉ đo được tác vụ dài lúc dựng; khung hình thật trên máy chị cần xem bằng mắt.
