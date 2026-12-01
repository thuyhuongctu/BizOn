# Kế hoạch triển khai: Hộ Chiếu Sầu Riêng – sa bàn tách lớp, thời tiết theo biến cố, thanh 5 nút

**Đặc tả**: [spec.md](spec.md) · **Nhánh đặc tả**: `claude/ho-chieu-sa-ban-tach-lop` · **Ngày**: 2026-11-30

## Tóm tắt

Ba câu chuyện, ba PR, làm theo thứ tự:
1. **Tách lớp chuỗi giá trị** (P1): mô-đun dùng chung tính 5 tầng từ engine; bản 3D có lớp tách ở toàn cảnh, bản 2D và bản gọn có khối tách lớp ở thẻ kết quả vụ.
2. **Thời tiết và vườn theo biến cố** (P2), chỉ bản 3D: cảnh theo biến cố, vườn thưa khi mất mùa, lớp phủ trên ảnh sa bàn, thẻ «Thời tiết vụ này».
3. **Thanh 5 nút** (P3), chỉ bản 3D máy tính: V · L · T · M · Tab; điện thoại để trong menu ≡.

Không đổi engine, dữ liệu luật, nhật ký, CSV, ván lưu hay điểm tổng.

## Bối cảnh kỹ thuật

- **Trang tĩnh, không bước build.** Bản 3D là trang x-dc đóng gói. Sửa template rồi chạy `node scripts/release/rebundle-ho-chieu-sau-rieng-3d.mjs --template <tệp>`; `--check` để kiểm.
- **Mô-đun mới `lab/ho-chieu-sau-rieng-tang.js`** (UMD `window.DurianTang`, kiểu như `-atlas.js` và `-lo.js` của đặc tả 014):
  - `tiers(D, state, decision, mode, eff)` → 5 tầng `{ id, vi, en, zone, metrics: [{ k, v, unit }], neck: null | { vi, en } }`. `mode`:
    - `plan`: đang quyết định; gọi `playSeason(..., { expected: true })` rồi **chỉ lấy** `volume`, `loss`, `sellable`, `byChannel[].qty` và hạn mức. Không trả giá, doanh thu, lãi, `pBlockCN`;
    - `result`: đọc `state.history[k]` của vụ vừa chốt;
    - `total`: cộng `history` 6 vụ.
  - Luật nút thắt (đọc engine, không tính lại luật):
    - Vườn: thiếu mã vùng trồng khi chính ngạch còn khóa; sức vườn < 50; sản lượng < 80 % mức thường;
    - Đóng gói: thiếu mã đóng gói; hao hụt > mức gốc (`params.baseLoss`);
    - Kho lạnh: chưa có hầm đông, hoặc có biến cố hay nghị định thư đông lạnh mà chưa dùng;
    - Cửa khẩu & cảng: phần vượt hạn mức về nội địa, lô bị chặn (`blockedCN`), lô Nhật bị hủy (`jpDestroyed`), cửa khóa do biến cố (`DurianAtlas.lockReason`);
    - Thị trường: phần nội địa > 60 % sản lượng bán được.

    Ở `total`, nút thắt là tầng có thiệt hại tiền lớn nhất cộng dồn: doanh thu mất vì chặn hoặc hủy, chênh giá phần về nội địa.
  - `tiersHtml(D, data, lang, opts)` cho bản 2D và bản gọn; `injectCss()`.
  - `scene(D, state, decision)` (PR 2) → `{ weather: 'rain' | 'haze' | 'clear', fx: ['pest' | 'queue' | 'alert'], orchard: 0,3…1, vi, en }`. `orchard` = sản lượng dự kiến / `role.volume`, giới hạn trong [0,3; 1].
- **Bản 3D dùng template x-dc**, không chèn HTML thô. Số liệu tầng đưa vào `out.tang = { on, tiers: [...] }` và vẽ bằng `sc-for` (như khối lô của 014). Tách lớp bằng CSS `transform: perspective() rotateX() translateY()` cho từng tầng, có `transition` 0,6 giây. `prefers-reduced-motion` thì không chuyển động.
- **Thời tiết 3D** mở rộng `updateSky`: lấy `weather` từ `DurianTang.scene`, thay cho câu điều kiện đang viết cứng. Hiệu ứng thêm là khối Three.js đất sét dựng một lần, bật tắt bằng `visible`:
  - `pest`: đốm rệp trên nhà đóng gói, chặng 3;
  - `queue`: 6 xe tải xếp hàng trước cổng cửa khẩu;
  - `alert`: biển tam giác ở phòng kiểm nghiệm, chặng 5.
- **Vườn thưa:** đánh dấu cây và trái trên đồi vườn (`x < −38`, `12 < z < 50`) khi dựng trong `trees()`, ẩn theo tỷ lệ `orchard` với hạt giống cố định.
- **Ảnh sa bàn:** lớp phủ CSS trên `img` (mưa bằng `repeating-linear-gradient` động, hanh bằng lớp màu); `prefers-reduced-motion` thì đứng yên.
- **Thanh 5 nút:** markup template ở đáy, chỉ khi `!mobile`. Đặt giữa bản đồ mini và ngăn kéo, phía trên dải 4 chặng, hoặc thay vị trí ghi chú phím ở chân ngăn kéo. Đo chồng lấn bằng Playwright ở 1180, 1280, 1440, 1920 px.
  - `onKey` thêm `l` (`toggleTang`) và `t` (`toggleWx`), cùng điều kiện với `v`: không chạy khi đang gõ hay đang hội thoại.
  - Menu ≡ trên điện thoại thêm 3 mục còn thiếu: Tách lớp, Thời tiết vụ, Văn phòng đội.
- **Kiểm thử:**
  - test Node cho hàm thuần (`tiers` ở 3 chế độ, nút thắt, `scene`);
  - test Playwright cho 3 bản: 360, 390, 1280, 1920 px, EN, không lỗi JS, so số với engine.

## Kiểm theo hiến chương

| Nguyên tắc | Ảnh hưởng | Cách giữ |
|---|---|---|
| I. Học là chính | Tách lớp phục vụ SR-2 và SR-6; thời tiết theo biến cố phục vụ SR-3 | Mỗi tầng có số thật của vụ và một dòng nút thắt để thảo luận; không thêm «Pháo hoa» hay «Trồng cây» |
| II. Song ngữ | Mọi nhãn mới | Bảng chữ VI/EN trong mô-đun; test EN |
| III. Trang tĩnh (không thương lượng) | Không đổi | Không thư viện mới, không máy chủ; Three.js và x-dc đã có sẵn trong bundle |
| IV. Dữ liệu người học | Không đổi | Không ghi thêm gì vào ván lưu hay nhật ký; trạng thái bật/tắt lớp chỉ ở bộ nhớ trang |
| V. Kiểm thử trước | Ba test mới | Viết trước, thấy hỏng, rồi mới gắn vào trang |
| Tiếp cận | Nút ≥ 44 px, tiêu điểm thấy được, `prefers-reduced-motion`, 360 px | Kiểm trong test |
| Không ghi đè ảnh gốc | Không sửa ảnh | Lớp phủ bằng CSS; khối 3D dựng bằng mã |
| Hộ Chiếu Sầu Riêng dùng chung engine, dữ liệu | Không sửa engine hay dữ liệu | Mô-đun chỉ đọc; kiểm cả bản 2D, v2, 3D |

Không chạm tệp thuộc hồ sơ quyền tác giả.

## Cấu trúc dự án

### Tài liệu (tính năng này)

```
specs/015-sa-ban-tach-lop/
├── spec.md
├── plan.md
├── tasks.md
└── checklists/requirements.md
```

### Mã nguồn

```
lab/
├── ho-chieu-sau-rieng-tang.js     (mới, PR 1–2)
├── ho-chieu-sau-rieng.html        (PR 1: khối tách lớp ở thẻ kết quả)
├── ho-chieu-sau-rieng-v2.html     (PR 1: nạp mô-đun)
└── ho-chieu-sau-rieng-3d.html     (PR 1–3, đóng gói lại)
js/dp2-ui.js                        (PR 1: khối tách lớp ở thẻ kết quả)
scripts/release/rebundle-ho-chieu-sau-rieng-3d.mjs   (PR 1: thêm asset)
sw.js                               (mỗi PR tăng CACHE; PR 1 thêm -tang.js)
docs/huong-dan-ho-chieu-sau-rieng.md   (mục mới mỗi PR)
test/
├── ho-chieu-tach-lop.test.js      (PR 1)
├── durian-3d-thoi-tiet-vu.test.js (PR 2)
└── durian-3d-thanh-5-nut.test.js  (PR 3)
```

## Rủi ro

- **Xung đột với #1256 (đặc tả 014, PR 2):** cùng sửa template 3D và `sw.js`. Bản 3D là một dòng JSON rất dài nên khó gộp tay. **Cách giữ:** chờ #1256 gộp rồi mới mở nhánh PR 1 từ main mới; luôn sửa template đã giải nén rồi đóng gói lại, không sửa tay bundle.
- **Khung hình bản 3D ở chế độ phần mềm (CI):** hiệu ứng thêm dựng một lần, chỉ bật tắt `visible`. Hạt mưa giảm khi `low`. Đo trước và sau bằng cùng kịch bản (SC-005).
- **Thanh 5 nút chật ở 1180–1280 px:** dải 4 chặng, bản đồ mini và ngăn kéo đã chiếm đáy. Nếu đo thấy chồng, thanh thu thành chỉ biểu tượng + phím (vẫn ≥ 44 px), chữ hiện khi rê chuột hoặc có tiêu điểm.
- **Nút thắt «cộng dồn» dễ gây tranh cãi:** ghi rõ cách tính trên thẻ («tầng làm mất nhiều tiền nhất trong 6 vụ: … tỷ»), để giảng viên dùng làm câu hỏi thảo luận.
