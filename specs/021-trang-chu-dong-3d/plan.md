# Kế hoạch: Địa cầu giao thương + sa bàn «Sông ra biển» 3D cho hero trang chủ, giữ ba nhân vật

**Đặc tả**: [spec.md](spec.md) · **Nhánh**: `claude/trang-chu-dong-3d` · **Ngày**: 04/12/2026

## Tóm tắt kỹ thuật

- Một mô-đun mới `js/trang-chu-3d.js` (ES module) dùng three.js r184 có sẵn, dựng một canvas nằm **sau** ảnh nhân vật trong `.hp-stage`:
  - máy quay trực giao theo điểm ảnh, nên địa cầu khớp đúng chỗ `.hp-sun` và sa bàn khớp đúng chỗ `.hp-base`;
  - ảnh nhân vật giữ nguyên.
  - Mô-đun xuất `khoiDong(stage, opts)` và trả về `{ dung(), tiep(), doiMau() }`.
  - Bản ghép thử `demo/ket-hop.js` (chạy trên trang chủ thật, ảnh `demo/ket-hop.png`) là bản phác. Khi làm thật, mã được tách gọn, sửa và có test.
- Trong `index.html` (và chép sang `academia3d-v2.html`):
  - canvas chèn làm con đầu của `.hp-stage` (nằm dưới ảnh); PR 2 thêm lớp nhãn `<a>`;
  - thêm `importmap` trỏ `three` tới `js/vendor/three.module.min.js`;
  - thêm một đoạn nạp lười khoảng 25 dòng. Đoạn này kiểm FR-001, rồi sau `load` và `requestIdleCallback` mới gọi `import('./js/trang-chu-3d.js')`.
- Khi cảnh vẽ xong khung đầu:
  - `.hp-stage` nhận lớp `co-3d`;
  - `.hp-sun` và `.hp-base` mờ dần đi, canvas mờ dần hiện lên (0,6 s);
  - ảnh nhân vật không đổi;
  - khi giảm chuyển động thì không tải cảnh, sân khấu giữ nguyên.

## Kiểm theo hiến chương

| Nguyên tắc | Ảnh hưởng | Cách giữ |
|---|---|---|
| III Trang tĩnh (không thương lượng) | Thêm JS phía trình duyệt | Không có bước build, không có máy chủ; three.js đã nằm sẵn trong `js/vendor/` |
| Hiệu năng trên điện thoại | Có thể làm trang nặng hơn | Màn < 1 024 px không tải gì thêm; máy tính chỉ tải sau khi trang rảnh |
| Tiếp cận | Canvas không đọc được | Canvas `aria-hidden`; nhãn là `<a>` thật; các nút chữ cũ giữ nguyên |
| Song ngữ | Nhãn mới | `data-en` trên nhãn và qua `bizon-clay-i18n.js` |
| Không ghi đè ảnh gốc | Không đụng ảnh | Chỉ thêm mã; không thêm hay sửa tệp ảnh, mô hình |
| `index.html` ≡ `academia3d-v2.html` | Sửa trang chủ | Sửa một tệp, chép sang tệp kia; 7 test sẵn có kiểm |

## Tệp sẽ chạm

| Tệp | PR | Việc |
|---|---|---|
| `js/trang-chu-3d.js` (mới) | 1, 2, 3 | Dựng cảnh, vòng vẽ, tạm dừng, đổi màu; PR 2 thêm bấm và rê; PR 3 thêm người dẫn, cẩu, đèn đêm |
| `index.html`, `academia3d-v2.html` | 1, 2 | Khung `.hp-3d`, importmap, đoạn nạp lười, CSS; PR 2 thêm nhãn `<a>` |
| `test/trang-chu-3d.test.js` (mới) | 1, 2, 3 | Viết trước, thấy hỏng |
| `sw.js` | 1, 2, 3 | Nâng `CACHE`; thêm `js/trang-chu-3d.js` vào danh sách lưu |
| `specs/021-trang-chu-dong-3d/tasks.md` | 1, 2, 3 | Đánh dấu việc xong |

Không có migration Supabase, không đụng cơ sở dữ liệu thật. Không chạm tệp nào trong hồ sơ quyền tác giả đang thẩm định; trang chủ không nằm trong danh sách đó.

## Cách kiểm

- **Playwright, Chromium chạy WebGL bằng SwiftShader:**
  - 1 440 px: có canvas, cảnh vẽ khung (đếm khung > 20), `.hp-stage` có lớp `co-3d`;
  - 390 px, giảm chuyển động, `navigator.connection.saveData`: không có yêu cầu tới `three.core.min.js`;
  - chuyển tab ẩn thì ngừng đếm khung;
  - đổi `data-theme` thì màu nền cảnh đổi;
  - PR 2 thêm: Tab tới 4 nhãn, `href` đúng; bấm chuột vào tọa độ cảng thì điều hướng đúng.
- **Hiệu năng:** đo LCP và CLS bằng `PerformanceObserver` ở 1 440 px trước và sau, giới hạn +5 %. Tác vụ dài đo bằng `longtask`.
- **Các test sẵn có phải xanh:** `gon-trang-chu`, `ba-cua-trang-chu`, `three-mot-ban`, `aqua-mau-viet-cung`, `ao-moi-aqua`, `giao-dien-toi-tuong-phan`.
