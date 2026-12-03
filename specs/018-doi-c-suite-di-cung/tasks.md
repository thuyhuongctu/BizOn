# Việc cần làm: Đội C-suite đi cùng sang các sa bàn 3D còn trống, và mục «Sa bàn 3D & logistics»

**Đầu vào**: [spec.md](./spec.md), [plan.md](./plan.md)

**Quy ước:** `[P]` làm song song được; `[US1]`…`[US4]` là câu chuyện trong spec. Mỗi PR viết test trước, chạy thấy hỏng, rồi mới viết mã.

## Giai đoạn 1 – Nền chung (đi cùng PR 1)

- [X] T001 Viết `test/tranh-dong-co-dien.test.js` (Node, chưa cần trình duyệt), kiểm:
  - `chonTo` đúng ngưỡng `0,27π` / `0,73π`;
  - nhịp khung kẹp 0,6–1,7;
  - chiều cao theo `CAO_TRANH`;
  - giảm chuyển động trả về khung đầu.
- [X] T002 Viết `js/tranh-dong-co-dien.js` (`window.BizOnTranhDong`), không module. Thêm vào `sw.js`.

## Giai đoạn 2 – Câu chuyện 1: Đội trình bày ở phòng pitch 3D (P1) – PR 1

- [X] T003 [US1] Viết `test/pitch-doi-tranh-dong.test.js` (Playwright), kiểm:
  - có đủ 5 nhân vật, xếp một hàng, cùng khoảng cách tới máy quay, quay lưng;
  - chuyển đoạn thì đúng vai bước lên và sáng;
  - «giảm chuyển động» không bước;
  - bản phẳng không đổi; không lỗi JS;
  - VI/EN, 390 px.
- [X] T004 [US1] Thêm hàng đội và `luotVai(vai)` vào `lab/pitch-goi-von-3d.js`.
- [X] T005 [US1] `lab/pitch-goi-von.html`: nạp tệp chung, gọi `p3.luotVai` khi đoạn đổi. Chụp ảnh 6 đoạn để chị xem.
- [X] T006 [US1] Chạy lại các test `pitch-*` cũ, nâng `sw.js`.

## Giai đoạn 3 – Câu chuyện 2: Bàn họp chiến lược (P2) – PR 2

- [X] T007 [US2] Viết `test/ban-hop-doi.test.js`, kiểm:
  - 5 nhân vật sau đúng 5 ghế, có bóng;
  - quay ra sau lưng thì thấy tranh sau;
  - bấm thì hiện nhãn VI/EN;
  - tải hỏng thì về ảnh tĩnh.
- [X] T008 [US2] Sửa `strategy-table-3d.html`: nạp tệp chung, dựng 5 nhân vật, dò tia khi bấm, nhãn. Nâng `sw.js`.

## Giai đoạn 4 – Câu chuyện 3: Mục «Sa bàn 3D & logistics» (P3) – PR 3

- [X] T009 [US3] Viết `test/sa-ban-3d.test.js`, kiểm:
  - `games.html#sa-ban` có ≥ 8 thẻ, liên kết mở được (không 404);
  - có ghi chú «Cần mã lớp từ 04/01/2027» ở game trả phí;
  - menu «Trò chơi» có mục mới;
  - trang chủ có liên kết, vẫn ≤ 6 / ≤ 12 màn;
  - VI/EN, 360/390 px, chạm ≥ 44 px, tương phản tối.
- [X] T010 [US3] Viết mục trong `games.html` (kèm CSS) và ảnh thẻ. Ảnh mới lưu tệp mới, không ghi đè.
- [X] T011 [US3] Thêm mục vào `BZ_SITE` nhóm «Trò chơi», nối liên kết vào `hp-tools-link` (`index.html` = `academia3d-v2.html`). Thêm vào tin tức (`js/tin-tuc-data.js`) nếu chị muốn. Nâng `sw.js`.

## Giai đoạn 5 – Câu chuyện 4: Xưởng gốm (P4) – PR 4

- [X] T012 [US4] Viết `test/xuong-gom-doi.test.js`, kiểm:
  - COO đi hết vòng trong ≤ 40 giây, không trượt (nhịp khung khớp tốc độ);
  - 4 vai đứng ở cửa;
  - «giảm chuyển động» đứng yên.
- [X] T013 [US4] Sửa `clay-factory-3d.html`. Nâng `sw.js`.
  - Ghi chú 03/12/2026: mô hình là đồ chơi thu nhỏ nên hệ số cảnh 0,175 (tốc độ 1,15 × 0,175 ≈ 0,20/giây). COO đi qua lại dọc mép trước tấm nền (z = 0,3), dừng 1,6 giây ở 4 điểm: cửa xưởng, thùng đất sét, cổng đóng gói, cuối băng chuyền; một vòng ≈ 14 giây. Bốn vai đứng thành hàng trước cửa xưởng, quay về băng chuyền; tờ «dung» chỉ vẽ mặt trước nên bốn vai chỉ thở khi máy quay ở trước mặt, các góc khác đứng khung chân khép theo hướng. Giảm chuyển động: COO đứng yên ở cửa (khung chân khép, không phải khung số 0).

## Giai đoạn cuối – Hoàn thiện

- [X] T014 Xác nhận giả định «Phố Thị Trường 3D đã có đội» bằng ảnh chụp. Nếu chưa có thì thêm việc vào PR 2.
  - 03/12/2026: đúng. `bp3d-streets.js` dựng CEO, CMO, COO trước cửa hàng bằng `bp-clay-cast.js`; trang tải ba tờ «dung» (`ceo/cmo/coo-dung-v2`), không lỗi JS. Cảnh này chỉ dành chỗ cho ba vai nên không cần thêm việc.
- [X] T015 Đo `perf-profile` ba cảnh trước và sau (SC-003), ghi vào PR cuối.
  - 03/12/2026, mạng 4G giả lập (1,6 Mb/s, trễ 150 ms), CPU chậm ×4, 390×844, lần mở đầu (không bộ nhớ đệm, không service worker); trung vị 7 lần.
    «Trước» là main tại `db1d95c8` (ngay trước PR 1), «sau» là main tại `95213d69`. Mốc đo: khung hình đầu sau khi `three-d-stage` sẵn sàng;
    phòng pitch: từ lúc bấm «Kết thúc trình bày» tới khung hình đầu của phòng Hội đồng 3D.

    | Cảnh | Trước | Sau | Chênh | Tải thêm |
    |---|---|---|---|---|
    | Bàn họp chiến lược 3D | 4 330 ms | 4 402 ms | +72 ms | +40 KB |
    | Xưởng gốm 3D | 4 299 ms | 4 362 ms | +63 ms | +12 KB |
    | Phòng pitch – Hội đồng 3D | 5 089 ms | 5 224 ms | +135 ms | +15 KB |

    Cả ba tăng dưới 150 ms: **đạt SC-003**. Phòng pitch sát ngưỡng nhất; nếu sau này thêm nhân vật vào phòng này thì đo lại.
- [X] T016 Chụp mỗi cảnh ít nhất hai khung (một khung cả nhóm, một khung quay lưng), gửi chị duyệt. Theo bảng kiểm mục 7 của skill `nhan-vat-di-chuyen`.
  - 03/12/2026: đã gửi chị ảnh Bàn họp (cả nhóm nhìn chéo, máy quay sau lưng CFO và CMO), Xưởng gốm (cả nhóm, COO đi quay lưng) và phòng pitch
    (năm vai đứng trình bày, quay lưng về máy quay, nhìn Hội đồng). Kiểm theo bảng mục 7: chân chạm sàn, có bóng, chiều cao theo `CAO_TRANH`,
    không lơ lửng, không trượt chân (test `xuong-gom-doi`, `pitch-doi-tranh-dong`).

## Phụ thuộc

- **T001–T002** (tệp chung) đi trong PR 1. PR 2 và PR 4 cần tệp này.
- **PR 3** không cần tệp chung, nhưng cần **#1287** đã gộp (dòng `hp-tools-link`) và **#1288** (test menu đếm theo `BZ_SITE`).
- Số phiên bản `sw.js`: lấy số lớn nhất đang có trên main và các PR mở, cộng 1, lúc mở mỗi PR.

## Kế hoạch PR

| PR | Câu chuyện | Nhánh | Test hỏng trước | Tệp chính | Chị làm tay |
|---|---|---|---|---|---|
| 0 | Đặc tả 018 | `claude/dac-ta-018-nhan-vat` | – | `specs/018-doi-c-suite-di-cung/` | Duyệt, «Gộp», Delete branch |
| 1 | Nền chung + US1 Phòng pitch (P1) | `claude/pitch-doi-tranh-dong` | `test/tranh-dong-co-dien.test.js`, `test/pitch-doi-tranh-dong.test.js` | `js/tranh-dong-co-dien.js` (mới), `lab/pitch-goi-von-3d.js`, `lab/pitch-goi-von.html`, `sw.js` | **Xem ảnh 6 đoạn**, «Gộp», Delete branch |
| 2 | US2 Bàn họp chiến lược (P2) | `claude/ban-hop-doi` | `test/ban-hop-doi.test.js` | `strategy-table-3d.html`, `sw.js` | Xem ảnh, «Gộp», Delete branch |
| 3 | US3 Mục Sa bàn 3D & logistics (P3) | `claude/sa-ban-3d-logistics` | `test/sa-ban-3d.test.js` | `games.html`, `js/bizon-clay-nav.js`, `index.html` = `academia3d-v2.html`, ảnh thẻ mới, `sw.js` | **Duyệt danh sách thẻ**, «Gộp», Delete branch |
| 4 | US4 Xưởng gốm (P4) | `claude/xuong-gom-doi` | `test/xuong-gom-doi.test.js` | `clay-factory-3d.html`, `sw.js` | Xem ảnh, «Gộp», Delete branch |

Không có migration Supabase, không đụng cơ sở dữ liệu thật. Không đổi tên, xóa hay chuyển hướng tệp nào.
