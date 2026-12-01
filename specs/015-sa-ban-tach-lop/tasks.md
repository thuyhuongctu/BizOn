# Danh sách việc: Hộ Chiếu Sầu Riêng – sa bàn tách lớp, thời tiết theo biến cố, thanh 5 nút

**Đầu vào**: [spec.md](spec.md), [plan.md](plan.md)

**Quy ước**:
- `[P]` = làm song song được (khác tệp, không phụ thuộc nhau).
- `[US1]`…`[US3]` = câu chuyện 1…3 trong spec.
- Mỗi PR:
  - viết test trước và thấy hỏng;
  - tăng `CACHE` trong `sw.js`;
  - `html-validate@8.24.1` 0 lỗi trên tệp đã đổi;
  - `rebundle --check` khớp khi chạm bản 3D.

## Giai đoạn 0 – Điều kiện bắt đầu

- [ ] T000 Chờ #1256 (đặc tả 014, PR 2) gộp vào main, rồi mở nhánh PR 1 từ main mới (xem plan, mục Rủi ro).

## Giai đoạn 1 – Câu chuyện 1: Tách lớp chuỗi giá trị (P1) – PR 1

- [ ] T001 [US1] Viết `test/ho-chieu-tach-lop.test.js` (hỏng trước). Phần Node:
  - `tiers` ở 3 chế độ `plan`, `result`, `total` cho 4 doanh nghiệp;
  - `plan` không có giá, doanh thu, lãi, `pBlockCN`;
  - số tấn tầng Cửa khẩu & cảng trùng `byChannel` (≤ 0,1 t);
  - nút thắt đúng ở 5 vụ mẫu: thiếu mã, vượt hạn mức, bị chặn, Nhật bị hủy, nội địa > 60 %;
  - `total` cộng đúng 6 vụ;
  - HTML VI/EN;
  - ván lưu (`durian_class_v2`, `save_v1`) và nhật ký không thêm trường (FR-008).
- [ ] T002 [US1] Tiếp T001, phần Playwright:
  - bản 3D: toàn cảnh → «Tách lớp» → 5 tầng; bấm tầng Kho lạnh thì tới chặng IQF;
  - bản 2D và bản gọn: khối tách lớp ở thẻ kết quả vụ;
  - 360, 390, 1920 px; EN; `prefers-reduced-motion`; không lỗi JS;
  - 1920×1080 toàn màn hình: nhãn tầng ≥ 18 px (SC-002).
- [ ] T003 [US1] Tạo `lab/ho-chieu-sau-rieng-tang.js`: `tiers`, luật nút thắt, `tiersHtml`, `injectCss`, bảng chữ VI/EN.
- [ ] T004 [P] [US1] Bản 2D `lab/ho-chieu-sau-rieng.html`: nạp tệp; khối tách lớp ở thẻ kết quả vụ (`mode: 'result'`), ở màn cuối ván (`mode: 'total'`).
- [ ] T005 [P] [US1] Bản gọn `js/dp2-ui.js` và `lab/ho-chieu-sau-rieng-v2.html`: như T004.
- [ ] T006 [US1] Bản 3D: nạp asset; nút «🧩 Tách lớp» cạnh hai thẻ toàn cảnh; lớp 5 tầng dựng bằng `sc-for` và CSS 3D; bấm tầng gọi `goZone`. Đang quyết định dùng `plan`; có vụ vừa chốt thì dùng `result`; sau vụ 6 dùng `total`.
- [ ] T007 [US1] Thêm asset vào `scripts/release/rebundle-ho-chieu-sau-rieng-3d.mjs`; đóng gói lại; `sw.js` thêm `-tang.js` và tăng `CACHE`; `docs/huong-dan-ho-chieu-sau-rieng.md` thêm mục «Tách lớp chuỗi giá trị»; `docs/chuan-dau-ra-va-rubric.md` thêm «Tách lớp» cho SR-2 và SR-6.
- [ ] T008 [US1] Chạy `ho-chieu*`, `durian*`, `sau-rieng*`; html-validate 3 trang.

## Giai đoạn 2 – Câu chuyện 2: Thời tiết và vườn theo biến cố (P2) – PR 2

- [ ] T009 [US2] Viết `test/durian-3d-thoi-tiet-vu.test.js` (hỏng trước):
  - `scene` cho 8 biến cố và vụ không biến cố;
  - `orchard` cho HTX vụ nghịch có và không xử lý ra hoa; giới hạn [0,3; 1];
  - Playwright:
    - `rain` thì có lớp phủ mưa trên ảnh sa bàn;
    - `glut` thì hàng xe hiện, vụ sau ẩn;
    - số cây có trái trên đồi vườn giảm theo `orchard`;
    - thẻ «Thời tiết vụ này» VI/EN;
    - `prefers-reduced-motion` không chuyển động;
    - không lỗi JS.
- [ ] T010 [US2] Mở rộng `lab/ho-chieu-sau-rieng-tang.js`: `scene()` và bảng câu giải thích VI/EN.
- [ ] T011 [US2] Bản 3D:
  - `updateSky` lấy thời tiết từ `scene()`;
  - dựng ba khối hiệu ứng (`pest`, `queue`, `alert`);
  - đánh dấu cây đồi vườn trong `trees()` và ẩn theo `orchard`.
- [ ] T012 [US2] Bản 3D: lớp phủ thời tiết trên ảnh sa bàn; thẻ «Thời tiết vụ này» (mở bằng hàm `toggleWx`, PR 3 gắn phím T); tầng Vườn của Tách lớp hiện biểu tượng thời tiết.
- [ ] T013 [US2] Đo khung hình trước và sau ở swiftshader (SC-005), ghi số vào PR; `sw.js` tăng `CACHE`; hướng dẫn thêm mục «Thời tiết theo biến cố».

## Giai đoạn 3 – Câu chuyện 3: Thanh 5 nút (P3) – PR 3

- [ ] T014 [US3] Viết `test/durian-3d-thanh-5-nut.test.js` (hỏng trước):
  - 5 nút có mặt ở 1180, 1280, 1440, 1920 px, không chồng lên dải 4 chặng, bản đồ mini hay ngăn kéo;
  - mỗi nút ≥ 44 px, ghi phím;
  - bấm nút và bấm phím cho cùng kết quả;
  - phím L, T không chạy khi gõ trong ô nhập hay đang hội thoại;
  - 390 px không có thanh, menu ≡ có đủ 5 lệnh;
  - Tab tới được, Enter kích hoạt; EN.
- [ ] T015 [US3] Bản 3D: markup thanh 5 nút; `onKey` thêm `l`, `t`; trạng thái nút bật; bỏ dòng ghi chú phím ở chân ngăn kéo (thanh đã ghi phím).
- [ ] T016 [US3] Bản 3D: menu ≡ trên điện thoại thêm Tách lớp, Thời tiết vụ, Văn phòng đội.
- [ ] T017 [US3] `sw.js` tăng `CACHE`; hướng dẫn cập nhật bảng phím tắt.

## Giai đoạn cuối – Hoàn thiện

- [ ] T020 Mỗi PR chạm bản 3D: ghi kích thước bundle trước và sau; cộng dồn cả 3 PR ≤ +60 KB (FR-010).
- [ ] T018 Chơi thử cả ba bản trên điện thoại 360 px và máy chiếu 1920 px; chụp màn hình gửi Hương.
- [ ] T019 Cập nhật `specs/015-sa-ban-tach-lop/tasks.md` (đánh dấu [X]) sau mỗi PR.

## Phụ thuộc

- PR 1 cần #1256 đã gộp (tránh xung đột template 3D).
- PR 2 cần PR 1, vì thời tiết hiện trên tầng Vườn và dùng chung mô-đun.
- PR 3 cần PR 1 và PR 2, vì nút «Tách lớp» và «Thời tiết vụ» gọi hai tính năng ấy.

## Kế hoạch PR

| PR | Câu chuyện | Nhánh | Test hỏng trước | Tệp chính |
|---|---|---|---|---|
| 0 | Thư mục đặc tả | `claude/ho-chieu-sa-ban-tach-lop` | — | `specs/015-sa-ban-tach-lop/` |
| 1 | US1 Tách lớp chuỗi giá trị (P1) | `claude/ho-chieu-tach-lop` | `test/ho-chieu-tach-lop.test.js` | `lab/ho-chieu-sau-rieng-tang.js` (mới), `lab/ho-chieu-sau-rieng.html`, `js/dp2-ui.js`, `lab/ho-chieu-sau-rieng-3d.html`, `sw.js` |
| 2 | US2 Thời tiết và vườn theo biến cố (P2) | `claude/ho-chieu-thoi-tiet-vu` | `test/durian-3d-thoi-tiet-vu.test.js` | `lab/ho-chieu-sau-rieng-tang.js`, `lab/ho-chieu-sau-rieng-3d.html`, `sw.js` |
| 3 | US3 Thanh 5 nút (P3) | `claude/ho-chieu-thanh-5-nut` | `test/durian-3d-thanh-5-nut.test.js` | `lab/ho-chieu-sau-rieng-3d.html`, `sw.js` |

Không PR nào cần Hương làm tay ngoài việc duyệt, nói «Gộp», và bấm «Delete branch» sau khi gộp.
