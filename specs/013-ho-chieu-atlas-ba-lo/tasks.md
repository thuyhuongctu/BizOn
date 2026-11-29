# Danh sách việc: Hộ Chiếu Sầu Riêng – Atlas, 3 lô, Lấy trái, nhìn và nghe vườn

**Đầu vào**: [spec.md](spec.md), [plan.md](plan.md)

**Quy ước**:
- `[P]` = làm song song được (khác tệp, không phụ thuộc nhau).
- `[US1]`…`[US4]` = câu chuyện 1…4 trong spec.
- Mỗi PR: viết test trước và thấy hỏng; tăng `CACHE` trong `sw.js`; `html-validate@8.24.1` 0 lỗi trên tệp đã đổi.

## Giai đoạn 1 – Nền chung

- [ ] T001 Ghi ngày đổi cách nhập mặc định vào `docs/huong-dan-ho-chieu-sau-rieng.md` (mục «Lịch sử thay đổi»), để phân tích dữ liệu tách được lớp trước và sau.

## Giai đoạn 2 – Câu chuyện 1: Atlas giao thương (P1) – PR 1

- [ ] T002 [US1] Viết `test/ho-chieu-atlas.test.js` (hỏng trước). Nội dung:
  - `atlasState` cho 6 kênh × 3 trạng thái;
  - `lockReason` cho 5 lý do (thiếu mã, thiếu hầm đông, thiếu kiểm nghiệm, cửa đóng, mã tạm dừng);
  - tuyến khóa có lý do đúng;
  - DOM chỉ nằm ở chú giải;
  - Playwright bản 2D và bản gọn ở 360, 390, 1280 px: SVG có mặt, tuyến vàng khớp `alloc`, đổi thanh trượt thì tuyến đổi, không tràn ngang, không lỗi JS;
  - nhãn tiếng Anh khi bật EN.
- [ ] T003 [US1] Tạo `lab/ho-chieu-sau-rieng-atlas.js`: tọa độ, bờ biển giản lược, `lockReason`, `atlasState`, `atlasSvg` (có `<title>` từng tuyến, VI/EN).
- [ ] T004 [P] [US1] Bản 2D `lab/ho-chieu-sau-rieng.html`: nạp tệp, chèn bản đồ đầu mục chia kênh, vẽ lại khi thanh trượt đổi.
- [ ] T005 [P] [US1] Bản gọn `js/dp2-ui.js` và `lab/ho-chieu-sau-rieng-v2.html`: như T004.
- [ ] T006 [US1] Bản 3D `lab/ho-chieu-sau-rieng-3d.html`: nạp tệp; texture Atlas trên bàn `board-map`; SVG trong bảng của bàn; thêm ca 3D vào test T002.
- [ ] T007 [US1] `sw.js`: thêm `./lab/ho-chieu-sau-rieng-atlas.js` vào `SHELL`, tăng `CACHE`. `docs/chuan-dau-ra-va-rubric.md` mục 3c: SR-2 ghi thêm «Atlas giao thương».
- [ ] T008 [US1] Chạy toàn bộ test `durian-*` và `ho-chieu-sau-rieng*`; html-validate 3 trang.

## Giai đoạn 3 – Câu chuyện 2: Gửi theo 3 lô (P2) – PR 2

- [ ] T009 [US2] Viết `test/ho-chieu-ba-lo.test.js` (hỏng trước). Nội dung:
  - `lotsToAlloc` và `allocToLots` (gồm `null` khi tỷ trọng lẻ);
  - khối lô hiện đúng 5 lý do khóa của `lockReason` (từ PR 1);
  - **so khớp SC-002:** 4 doanh nghiệp × 2 hạt giống, ván 6 vụ chơi bằng lô bằng engine nhập `alloc` trực tiếp;
  - đo SC-003: kịch bản 3 lần chạm và 1 lần chốt vụ 1 xong trong ≤ 60 giây;
  - Playwright 3 bản: gửi, rút lô, cảnh báo vượt hạn mức, «Chia chi tiết» trả lại thanh trượt, ván lưu lẻ tự vào chế độ chi tiết, nhật ký `CHANGE_ALLOC_*`, 360 px.
- [ ] T010 [US2] Tạo `lab/ho-chieu-sau-rieng-lo.js`: `lotsToAlloc`, `allocToLots`, `lotTons` (dùng `expected`).
- [ ] T011 [P] [US2] Bản 2D: khối 3 lô (vùng chạm ≥ 44 px), «Rút lô vừa gửi», nút «Chia chi tiết», nhớ chế độ (try/catch), ghi nhật ký như thanh trượt.
- [ ] T012 [P] [US2] Bản gọn: như T011.
- [ ] T013 [US2] Bản 3D: khối 3 lô trong bảng bàn chia kênh; Atlas vẽ lại theo lô.
- [ ] T014 [US2] `sw.js`: thêm `-lo.js`, tăng `CACHE`. `docs/huong-dan-ho-chieu-sau-rieng.md`: mục «Gửi theo 3 lô» và «Chia chi tiết».

## Giai đoạn 4 – Câu chuyện 3: Lấy trái (P3) – PR 3

- [ ] T015 [US3] Viết `test/ho-chieu-lay-trai.test.js` (hỏng trước). Nội dung:
  - `yardOptions` cho HTX vụ chính, HTX vụ nghịch, doanh nghiệp;
  - `linkedLevel`;
  - ước tính sản lượng và giá mua khớp engine `expected`;
  - chặn «Tiếp» khi chưa chọn;
  - lô chính ngạch với `linked` = 0 báo «tàu chỉ nhận phần có mã»;
  - Playwright 3 bản.
- [ ] T016 [US3] Mở rộng `lab/ho-chieu-sau-rieng-lo.js`: `yardOptions`, `linkedLevel`.
- [ ] T017 [P] [US3] Bản 2D: tách bước «Lấy trái» khỏi khối COO (dòng 778–781); «Chia chi tiết» hiện thanh trượt `linked`.
- [ ] T018 [P] [US3] Bản gọn: bước «Nguồn hàng» thành «Lấy trái» 3 mức.
- [ ] T019 [US3] Bản 3D: thẻ «Lấy trái» trước khối lô.
- [ ] T020 [US3] `sw.js` tăng `CACHE`. `docs/chuan-dau-ra-va-rubric.md` SR-1 ghi «bước Lấy trái»; hướng dẫn thêm mục «Lấy trái».

## Giai đoạn 5 – Câu chuyện 4: Nhìn vườn, nghe vườn (P4) – PR 4

- [ ] T021 [US4] Viết `test/durian-3d-nhin-nghe-vuon.test.js` (hỏng trước). Nội dung:
  - nút có mặt và đủ VI/EN;
  - camera tới vườn ≤ 1,5 giây;
  - `prefers-reduced-motion` thì chuyển ngay;
  - «Nghe vườn» tạo nguồn âm nối vào gain tổng;
  - tắt «Âm thanh» thì gain = 0;
  - không có Web Audio thì nút ẩn;
  - không lỗi JS.
- [ ] T022 [US4] Bản 3D: điểm nhìn vườn và nút «Nhìn vườn» (Esc để về).
- [ ] T023 [US4] Bản 3D: tiếng nền tổng hợp (gió, chim, nước) và nút «Nghe vườn».
- [ ] T024 [US4] `sw.js` tăng `CACHE`; đo kích thước bản 3D (≤ +60 KB so với trước đặc tả, SC-005).

## Giai đoạn cuối – Hoàn thiện

- [ ] T025 Chơi thử cả ba bản trên điện thoại 360 px và máy chiếu 1280 px; chụp màn hình gửi Hương.
- [ ] T026 Cập nhật `specs/013-ho-chieu-atlas-ba-lo/tasks.md` (đánh dấu [X]) sau mỗi PR.

## Phụ thuộc

- PR 1 đứng riêng.
- PR 2 cần PR 1 (vì Atlas vẽ lại theo lô).
- PR 3 cần PR 2 (bước «Lấy trái» đặt trước khối lô, giới hạn chính ngạch hiện trong khối lô).
- PR 4 đứng riêng, chỉ chạm bản 3D, có thể làm song song với PR 2–3 nếu Hương muốn.

## Kế hoạch PR

| PR | Câu chuyện | Nhánh | Test hỏng trước | Tệp chính |
|---|---|---|---|---|
| 1 | US1 Atlas giao thương (P1) | `claude/ho-chieu-ban-do-ba-lo` (kèm thư mục đặc tả) | `test/ho-chieu-atlas.test.js` | `lab/ho-chieu-sau-rieng-atlas.js` (mới), `lab/ho-chieu-sau-rieng.html`, `js/dp2-ui.js`, `lab/ho-chieu-sau-rieng-3d.html`, `sw.js` |
| 2 | US2 Gửi theo 3 lô (P2) | `claude/ho-chieu-ba-lo` | `test/ho-chieu-ba-lo.test.js` | `lab/ho-chieu-sau-rieng-lo.js` (mới), 3 bản giao diện, `sw.js`, `docs/huong-dan-ho-chieu-sau-rieng.md` |
| 3 | US3 Lấy trái (P3) | `claude/ho-chieu-lay-trai` | `test/ho-chieu-lay-trai.test.js` | `lab/ho-chieu-sau-rieng-lo.js`, 3 bản giao diện, `docs/chuan-dau-ra-va-rubric.md` |
| 4 | US4 Nhìn vườn, nghe vườn (P4) | `claude/ho-chieu-nhin-nghe-vuon` | `test/durian-3d-nhin-nghe-vuon.test.js` | `lab/ho-chieu-sau-rieng-3d.html`, `sw.js` |

Không PR nào cần Hương làm tay ngoài việc duyệt, nói «Gộp», và bấm «Delete branch» sau khi gộp.
