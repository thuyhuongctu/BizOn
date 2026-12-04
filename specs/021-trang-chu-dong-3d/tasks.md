# Danh sách việc: Sa bàn 3D «Sông ra biển» cho hero trang chủ

**Đầu vào**: [spec.md](spec.md), [plan.md](plan.md)

**Quy ước:**
- `[P]` là việc chạy song song được.
- `[US1]`…`[US3]` là câu chuyện trong đặc tả.
- Mỗi PR viết test trước và thấy hỏng; nâng `CACHE` trong `sw.js`; chạy `html-validate@8.24.1` trên tệp đã đổi; `index.html` trùng byte `academia3d-v2.html`.

## Giai đoạn 0 – Đặc tả (PR 0)

- [X] T000 Khảo sát jemappellehuong.com và trang chủ BizOn. Dựng 3 bản demo, chị chọn A, chỉ máy tính, bấm mở game (04/12/2026). Viết `spec.md`, `plan.md`, `tasks.md`.

## Giai đoạn 1 – Câu chuyện 1: Sa bàn hiện ở hero máy tính (P1) – PR 1

- [ ] T001 [US1] Viết `test/trang-chu-3d.test.js` và thấy hỏng:
  - 1 440 px có canvas và cảnh vẽ khung;
  - 390 px, giảm chuyển động và Tiết kiệm dữ liệu thì không tải three.js;
  - tab ẩn thì ngừng vẽ;
  - đổi giao diện thì đổi màu;
  - không lỗi JS, không tràn ngang;
  - LCP và CLS không kém quá 5 %.
- [ ] T002 [US1] `js/trang-chu-3d.js`:
  - đất, sông, vườn, nhà, cảng, tàu, ghe;
  - máy quay nghiêng theo con trỏ (không áp cho màn cảm ứng);
  - mật độ điểm ảnh ≤ 2;
  - `IntersectionObserver` và `visibilitychange` để ngừng vẽ;
  - màu lấy từ biến CSS, `MutationObserver` theo `data-theme` và `data-bang-mau`.
- [ ] T003 [US1] `index.html`: khung `.hp-3d`, importmap, đoạn nạp lười theo FR-001 và FR-002, CSS mờ chuyển; chép sang `academia3d-v2.html`.
- [ ] T004 Nâng `CACHE`, thêm mô-đun vào danh sách lưu của `sw.js`. Chạy `html-validate` và các test sẵn có của trang chủ. Chụp ảnh trước/sau cho chị.

## Giai đoạn 2 – Câu chuyện 2: Bấm vào chi tiết để vào game (P2) – PR 2

- [ ] T005 [US2] Thêm test và thấy hỏng:
  - 4 nhãn là `<a>` với `href` đúng, có VI/EN;
  - Tab và Enter mở đúng trang;
  - bấm chuột vào mô hình thì điều hướng đúng;
  - rê chuột thì con trỏ thành bàn tay.
- [ ] T006 [US2] Nhãn `<a>` trong lớp nhãn; bắt tia (raycast) khi rê và bấm; nơi được rê nhô lên nhẹ.
- [ ] T007 Nâng `CACHE`; `html-validate`; kiểm tương phản nhãn ở 4 tổ hợp giao diện.

## Giai đoạn 3 – Câu chuyện 3: Chi tiết sống động (P3) – PR 3

- [ ] T008 [US3] Thêm test và thấy hỏng: có 2 tấm tranh người dẫn có bóng dưới chân; ở chế độ tối có nguồn sáng đèn.
- [ ] T009 [US3] Chị Hương và thầy Tú đứng ở Bến Phù Sa: tranh động, quay mặt về máy quay, chiều cao theo `CAO_TRANH`. Cẩu nâng hạ container. Ở chế độ tối: đèn cảng, đèn ghe, đom đóm.
- [ ] T010 Nâng `CACHE`; chụp ảnh sáng/tối cho chị.

## Phụ thuộc

- PR 1 trước. PR 2 và PR 3 cần PR 1 và độc lập với nhau. Nếu gộp liền nhau thì đưa main mới vào từng nhánh và lấy `CACHE` lớn nhất + 1.

## Kế hoạch PR

| PR | Câu chuyện | Nhánh | Test hỏng trước | Tệp chính | Chị làm tay |
|---|---|---|---|---|---|
| 0 | Đặc tả 021 + demo ba hướng | `claude/trang-chu-dong-3d` | – | `specs/021-trang-chu-dong-3d/` | Duyệt, «Gộp» |
| 1 | US1: sa bàn ở hero máy tính (P1) | `claude/trang-chu-3d-p1` | `test/trang-chu-3d.test.js` | `js/trang-chu-3d.js`, `index.html`, `academia3d-v2.html`, `sw.js` | **Xem ảnh trước/sau**, «Gộp» |
| 2 | US2: bấm vào chi tiết mở game (P2) | `claude/trang-chu-3d-p2` | thêm vào cùng tệp test | `js/trang-chu-3d.js`, `index.html`, `academia3d-v2.html`, `sw.js` | «Gộp» |
| 3 | US3: người dẫn, cẩu, đèn đêm (P3) | `claude/trang-chu-3d-p3` | thêm vào cùng tệp test | `js/trang-chu-3d.js`, `sw.js` | **Xem ảnh sáng/tối**, «Gộp» |

Không có migration Supabase. Không đổi tên, xóa hay chuyển hướng tệp nào. Không sửa ảnh gốc.

## Đối chiếu (04/12/2026)

- Mỗi yêu cầu FR-001 đến FR-008 đều có việc tương ứng: FR-001 và FR-002 ở T003; FR-003 và FR-004 ở T002; FR-005 ở T003; FR-006 ở T006; FR-007 ở T004, T007 và T010; FR-008 áp cho mọi PR.
- Mỗi tiêu chí thành công đều có cách đo: SC-001 và SC-002 ở T001; SC-003 ở T005; SC-004 ở T007.
- Không có mâu thuẫn với hiến chương. Rủi ro còn lại: WebGL trong máy test là SwiftShader (chạy bằng CPU), nên chỉ đo được tác vụ dài lúc dựng; khung hình thật trên máy chị cần xem bằng mắt.
