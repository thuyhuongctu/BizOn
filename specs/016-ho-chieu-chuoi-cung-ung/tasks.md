# Danh sách việc: Hộ Chiếu Sầu Riêng – kể chuyện chuỗi cung ứng

**Đầu vào**: [spec.md](spec.md), [plan.md](plan.md)

**Quy ước:**
- `[P]` = làm song song được (khác tệp, không phụ thuộc).
- `[USn]` = thuộc câu chuyện n.
- Mỗi PR viết test trước, phải thấy test hỏng rồi mới làm.

## Giai đoạn 1 – Nền chung

- [X] T000 Mở nhánh `claude/ho-chieu-chuoi-cung-ung`, thêm thư mục đặc tả (PR đặc tả, đi cùng PR 1 hoặc riêng).
- [X] T001 Tạo `lab/ho-chieu-sau-rieng-chuoi.js` (UMD `window.DurianChain`): `STAGES`, `taken()`, hằng ngưỡng 0,5 t, `injectCss()`.

## Giai đoạn 2 – Câu chuyện 1: Dải hành trình và «Ai ăn» (P1) – PR 1

- [X] T002 [US1] Viết `test/ho-chieu-chuoi-hanh-trinh.test.js` (Node), thấy hỏng. Nội dung:
  - `taken()` khớp `byChannel`, `linked`, `roleId`, với 4 vai × 2 hạt giống × 6 vụ (SC-001);
  - `eaters()` có câu bị chặn và bị hủy, số tấn khớp (SC-002).
- [X] T003 [US1] Thêm vào cùng tệp phần Playwright, thấy hỏng: dải có ở 3 bản; 360 px không tràn; bản tiếng Anh; ván lưu cũ không lỗi.
- [X] T004 [US1] Viết `eaters()`, `entryNote()`, `htmlStrip()`, `htmlEaters()` trong mô-đun chung.
- [X] T005 [P] [US1] Bản 2D: chèn dải và câu «Ai ăn» vào `renderResult()`; thêm dòng phương thức thâm nhập và `details` giải thích.
- [X] T006 [P] [US1] Bản gọn: chèn vào `viewResult()` (`js/dp2-ui.js`); nạp mô-đun trong `lab/ho-chieu-sau-rieng-v2.html`.
- [X] T007 [US1] Bản 3D: thêm mô-đun vào bảng ASSETS; chèn khối vào thẻ kết quả trong template; đóng gói lại, `--check`.
- [X] T008 [US1] `sw.js` +1 và thêm `lab/ho-chieu-sau-rieng-chuoi.js` vào danh sách tải trước. html-validate 0 lỗi. Chạy `test/durian-*`, `test/ho-chieu-*`.

## Giai đoạn 3 – Câu chuyện 2: Hồ sơ thương vụ (P2) – PR 2

- [X] T009 [US2] Viết `test/ho-chieu-chuoi-ho-so.test.js`, thấy hỏng. Nội dung:
  - đủ 7 nhóm, ≥ 22 khâu, mỗi khâu đủ Ai/Giấy/Tiền/Rủi ro VI/EN;
  - vụ chỉ nội địa thì «Giấy tờ xuất» và «Cửa nhập» là Bỏ qua;
  - Tiền khớp `purchase`, `logistics`, thuế TW;
  - `dealType` đúng 4 loại;
  - dialog mở được ở 3 bản, 360 px, Esc đóng.
- [X] T010 [US2] Viết `DOSSIER`, `dealType()`, `dossier()`, `htmlDossier()`. Nội dung viết lại bằng lời mình, gắn mã nguồn dữ kiện (`src`) khi có.
- [X] T011 [P] [US2] Nút «Hồ sơ thương vụ» và dialog ở bản 2D và bản gọn.
- [X] T012 [US2] Khung hồ sơ ở bản 3D, đóng gói lại.
- [X] T013 [US2] Thêm mục «Hồ sơ thương vụ» vào `docs/huong-dan-ho-chieu-sau-rieng.md`, gợi ý câu hỏi debrief về FOB/CIF và C/O. `sw.js` +1.

## Giai đoạn 4 – Câu chuyện 3: Phim chạy vụ và chip «nhìn lại» (P3) – PR 3

- [ ] T014 [US3] Viết `test/ho-chieu-chuoi-phim.test.js`, thấy hỏng. Nội dung:
  - số khâu cửa bằng số kênh có hàng;
  - số tấn khớp kết quả;
  - «Bỏ qua» cho điểm và nhật ký giống hệt khi xem hết phim (SC-003);
  - reduced-motion ở bản 3D không bay camera;
  - chip mở lại đúng khâu;
  - chế độ đội chỉ chạy ở máy chốt.
- [ ] T015 [US3] Viết `film()` và `htmlFilmCard()`. Khâu «Lấy trái» dùng chữ của đặc tả 014 PR 3 nếu đã có, không thì dùng `linked` và `induce`.
- [ ] T016 [P] [US3] Phim thẻ chữ và chip ở bản 2D, bản gọn.
- [ ] T017 [US3] Phim ở bản 3D, gồm camera bay theo `cam` và chip bay lại. Đóng gói lại. `sw.js` +1.

## Giai đoạn 5 – Câu chuyện 4: Sa bàn bản đồ cạnh vườn (P4) – PR 4, chỉ bản 3D

- [ ] T018 [US4] Viết `test/ho-chieu-chuoi-sa-ban.test.js`, thấy hỏng. Nội dung:
  - có nhóm sa bàn cạnh vườn;
  - tuyến tô trùng trạng thái của Atlas trên «Bàn chia kênh» với 3 bộ tỷ trọng;
  - chạm sa bàn thì camera tới góc `map`;
  - đo thời gian khung hình trước và sau.
- [ ] T019 [US4] Dựng sa bàn, tuyến, tên biển trong template. Dùng lại hàm trạng thái của Atlas; đổi `alloc` hoặc gửi lô thì gọi `update()`. Đóng gói lại. `sw.js` +1.

## Giai đoạn 6 – Câu chuyện 5: Cảnh đổi theo quyết định, nhân vật chuỗi (P5) – PR 5, chỉ bản 3D

- [ ] T020 [US5] Viết `test/ho-chieu-chuoi-canh.test.js`, thấy hỏng. Nội dung:
  - 5 mức vườn theo `treeHealth`;
  - bảng mã và hầm đông theo `assets`, hầm đông trễ một vụ;
  - niêm phong khi mã bị tạm dừng;
  - thoại VI/EN, Esc đóng;
  - reduced-motion.
- [ ] T021 [US5] Viết `DurianChain.TALK`: thoại theo khâu và tình hình vụ.
- [ ] T022 [US5] Trong template: các mức vườn, bảng mã, hầm đông, niêm phong, sprite nhân vật từ ảnh có sẵn, bong bóng thoại, `window.__hcsrScene()`. Đóng gói lại. `sw.js` +1.

## Giai đoạn cuối – Hoàn thiện

- [ ] T023 Đo tổng dung lượng bản 3D tăng thêm (SC-005 ≤ 120 KB). Chạy toàn bộ `test/durian-*` và `test/ho-chieu-*`. Cập nhật «Có gì mới».

## Phụ thuộc

- **T001** đứng trước mọi việc.
- **PR 2 và PR 3** cần `taken()` của PR 1.
- **PR 3** đi sau PR 1. Tốt nhất là đi sau cả đặc tả 014 PR 3 («Lấy trái»), nhưng không bắt buộc.
- **PR 4 và PR 5** chờ các PR đang sửa bản 3D vào main: #1256, #1258, #1259, #1260, và đặc tả 015 #1257. PR 4 cần `orchardGrove` của #1258.
- **PR 4 và PR 5** độc lập với PR 2 và PR 3; làm song song được nếu không cùng sửa template một lúc.

## Kế hoạch PR

| PR | Câu chuyện | Nhánh | Test hỏng trước | Tệp chính |
|---|---|---|---|---|
| 0 | Đặc tả 016 | `claude/ho-chieu-chuoi-cung-ung` | | `specs/016-ho-chieu-chuoi-cung-ung/` |
| 1 | US1 Dải hành trình và «Ai ăn» (P1) | `claude/ho-chieu-hanh-trinh` | `test/ho-chieu-chuoi-hanh-trinh.test.js` | `lab/ho-chieu-sau-rieng-chuoi.js` (mới), 3 bản giao diện, `sw.js` |
| 2 | US2 Hồ sơ thương vụ (P2) | `claude/ho-chieu-ho-so-thuong-vu` | `test/ho-chieu-chuoi-ho-so.test.js` | mô-đun chung, 3 bản giao diện, `docs/huong-dan-ho-chieu-sau-rieng.md`, `sw.js` |
| 3 | US3 Phim chạy vụ (P3) | `claude/ho-chieu-phim-vu` | `test/ho-chieu-chuoi-phim.test.js` | mô-đun chung, 3 bản giao diện, `sw.js` |
| 4 | US4 Sa bàn bản đồ cạnh vườn (P4) | `claude/ho-chieu-sa-ban-ban-do` | `test/ho-chieu-chuoi-sa-ban.test.js` | `lab/ho-chieu-sau-rieng-3d.html`, `sw.js` |
| 5 | US5 Cảnh đổi theo quyết định (P5) | `claude/ho-chieu-canh-doi` | `test/ho-chieu-chuoi-canh.test.js` | mô-đun chung, `lab/ho-chieu-sau-rieng-3d.html`, `sw.js` |

Không PR nào cần Hương làm tay ngoài việc duyệt, nói «Gộp», và bấm «Delete branch» sau khi gộp. Không có migration Supabase.
