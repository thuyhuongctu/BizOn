# Kế hoạch triển khai: Hộ Chiếu Sầu Riêng – Atlas, 3 lô, Lấy trái, nhìn và nghe vườn

**Nhánh**: `claude/ho-chieu-ban-do-ba-lo` | **Ngày**: 2026-11-29 | **Đặc tả**: [spec.md](spec.md)

## Tóm tắt

Engine và dữ liệu giữ nguyên. Đặc tả này chỉ thêm **cách nhìn** và **cách nhập** lên trên ba bản giao diện:

1. **Atlas giao thương** (P1): bản đồ SVG vẽ từ `alloc` và `eligible`; bản 3D vẽ cùng SVG lên «Bàn chia kênh».
2. **Gửi theo 3 lô** (P2): mặc định cả ba bản; nút «Chia chi tiết» trả lại thanh trượt.
3. **Lấy trái** (P3): bước riêng; HTX chọn ép hoa hay để vườn nghỉ, doanh nghiệp chọn 3 mức `linked`.
4. **Nhìn vườn, nghe vườn** (P4): camera và tiếng nền Web Audio trong bản 3D.

## Bối cảnh kỹ thuật

- **Công nghệ:** JavaScript chạy thẳng trên trình duyệt, không build. Hàm thuần đặt ở tệp riêng, export kiểu UMD giống `-engine.js`, để test được trong Node.
- **Tệp mới:**
  - `lab/ho-chieu-sau-rieng-atlas.js` (PR 1). Gồm:
    - tọa độ (kinh độ, vĩ độ) của Việt Nam, 5 cửa và 2 điểm «đang hỏi»;
    - đường bờ biển giản lược;
    - `lockReason(D, state, ch, ev)`: lý do một cửa đang khóa (dùng chung cho Atlas và khối lô);
    - `atlasState(D, state, alloc, ev)`: trả về trạng thái từng tuyến (đang đi / khóa / đang hỏi), độ dày, lý do khóa;
    - `atlasSvg(stateList, lang)`: trả về chuỗi SVG có `<title>` cho từng tuyến, để đọc màn hình đọc được.
  - `lab/ho-chieu-sau-rieng-lo.js` (PR 2, mở rộng ở PR 3). Gồm:
    - `lotsToAlloc(lots, okIds)` và `allocToLots(alloc)` (trả `null` khi tỷ trọng không phải bội số 1/3);
    - `lotTons(D, state, decision)`: dùng `playSeason` ở chế độ `expected`, không chạy lại luật;
    - (PR 3) `yardOptions(D, state, role)` và `linkedLevel(x)` (trả `null` khi không thuộc {0; 0,5; 1}).
- **Tệp sửa:**
  - `lab/ho-chieu-sau-rieng.html` (bản lớp học 2D): bản đồ ở đầu mục chia kênh; khối 3 lô và nút «Chia chi tiết»; bước «Lấy trái» tách ra từ khối COO (dòng 778–781).
  - `js/dp2-ui.js` (bản gọn): cùng ba phần ở bước «Chia kênh», «Nguồn hàng».
  - `lab/ho-chieu-sau-rieng-3d.html` (trang x-dc): nạp hai tệp mới; vẽ SVG Atlas thành texture trên bàn `board-map`; khối 3 lô và «Lấy trái» trong bảng của bàn; hai nút «Nhìn vườn», «Nghe vườn» trên thanh trên cùng (PR 4).
  - `sw.js`: thêm `./lab/ho-chieu-sau-rieng-atlas.js` và `./lab/ho-chieu-sau-rieng-lo.js` vào `SHELL`; tăng `CACHE` mỗi PR.
  - `docs/huong-dan-ho-chieu-sau-rieng.md`: mục «Gửi theo 3 lô», «Chia chi tiết», «Lấy trái».
  - `docs/chuan-dau-ra-va-rubric.md` mục 3c: SR-1 thêm «bước Lấy trái»; SR-2 thêm «Atlas giao thương».
- **Không chạm:**
  - `ho-chieu-sau-rieng-engine.js`;
  - `-data.js`, trừ chuỗi nhãn nếu cần;
  - `-core.js`;
  - khóa ván lưu `durian_class_v2`;
  - định dạng nhật ký và CSV;
  - đối thủ ảo;
  - Supabase. Không có migration.
- **Kiểm thử:**
  - test Node cho hàm thuần (trạng thái Atlas, quy đổi lô ↔ `alloc`, lý do khóa, 3 mức `linked`);
  - test Playwright cho từng bản ở 360, 390, 1280 px;
  - test so khớp: một ván 6 vụ chơi bằng 3 lô cho kết quả bằng engine nhập thẳng (SC-002).
- **Ràng buộc hiệu năng:** bản 3D không tăng quá 60 KB (SC-005). SVG Atlas khoảng 15–25 KB. Không thêm ảnh, âm thanh hay thư viện.

## Thiết kế chi tiết

### Atlas (PR 1)

- **Phép chiếu:** equirectangular cắt khung kinh độ −15…150, vĩ độ −10…62. Vẽ Việt Nam, Trung Quốc, Đông Nam Á, Nhật, Đài Loan, châu Âu, Trung Đông vừa đủ để thấy tuyến châu Âu.
- **Tuyến:** đường cong bậc hai từ Việt Nam tới đích.

  | Kênh | Đích trên bản đồ |
  |---|---|
  | BORDER | Lạng Sơn – Bằng Tường |
  | CN | Quảng Châu |
  | FROZEN | Thượng Hải (hàng đông lạnh đi biển) |
  | TW | Cao Hùng |
  | JP | Tokyo |
  | DOM | không vẽ tuyến; ô «Nội địa x %» trong chú giải |
  | «đang hỏi» | Singapore, Rotterdam (chấm tròn rỗng) |

- **Màu:** dùng biến màu sẵn của trang (vàng `#F2B53A` như bản 3D). Tuyến khóa vẽ nét đứt, độ đậm 35 %. Đạt tương phản ≥ 3:1 với nền cho phần đồ họa.
- **Độ dày:** 1,5 px + 6 px × tỷ trọng.
- **Cập nhật:** vẽ lại mỗi khi `alloc` đổi (thanh trượt hoặc lô); không hoạt cảnh khi `prefers-reduced-motion`.
- **Bản 3D:** SVG gắn thành ảnh `<img src="data:image/svg+xml…">` (thuộc tính `src` gắn dữ liệu, không chèn HTML thô) ở hai chỗ: tấm bảng «Bàn chia kênh» (`board-map`, cao 700 px thay 520 px) và thẻ «Kênh» trong Văn phòng đội. Ảnh dựng lại mỗi lần giao diện vẽ lại, nên đổi tỷ trọng là bản đồ đổi theo. Chữ thay thế (`alt`) liệt kê tỷ trọng từng tuyến.

### 3 lô (PR 2)

- **Trạng thái giao diện:** `lots = [kênh|null, kênh|null, kênh|null]`. Đổi thành `alloc` bằng cách đếm số lô của mỗi kênh, rồi × 100/3. Kênh không có lô = 0; lô trống cộng vào `DOM`.
- **Ghi nhật ký:** khi gửi hoặc rút lô thì ghi `CHANGE_ALLOC_<kênh>`, giá trị cũ → mới, giống thanh trượt. Nhờ vậy `adaptIdx` và CSV không đổi định dạng.
- **Chế độ:** nhớ bằng `localStorage['durian_mode']` = `lo` | `chitiet`, có try/catch. Mở ván có `alloc` không phải bội số 1/3, hoặc `linked` ∉ {0; 0,5; 1}, thì tự vào `chitiet` và báo một dòng.
- **Tấn mỗi lô:** lấy `sellable` từ `playSeason(..., {expected: true})`, chia 3, làm tròn 1 chữ số. Nếu `byChannel` cho thấy phần vượt hạn mức, hiện «x t về nội địa».
- **Cửa khóa:** hiện lý do từ `lockReason` (định nghĩa ở `-atlas.js` từ PR 1):
  - thiếu `area` / `pack`: «Cần mã vùng trồng và mã đóng gói»;
  - thiếu `freezer`: «Cần hầm đông»;
  - thiếu `test`: «Cần ít nhất một bậc kiểm nghiệm»;
  - biến cố `closeJP`, `borderCut` = 1: «Cửa đóng vụ này»;
  - mã bị tạm dừng: «Mã chính ngạch đang tạm dừng».

  Nếu khoản đầu tư đang chọn vụ này sẽ mở kênh, ghi thêm «mở từ vụ sau».

### Lấy trái (PR 3)

- **Thứ tự bước:** 2D và bản gọn: Biến cố → Lấy trái → Gửi lô → Đầu tư → Chốt. Bản 3D: thêm một thẻ trong bảng của bàn, trước khối lô.
- **Thẻ HTX vụ nghịch:** hai nút, mỗi nút ghi sản lượng ước tính, giá thành, sức vườn sau vụ (tính bằng `expected`).
- **Thẻ HTX vụ chính:** chỉ một dòng giải thích.
- **Thẻ doanh nghiệp:** ba nút {1; 0,5; 0}, mỗi nút ghi giá mua ước tính và «phần đi được chính ngạch».
- **Chặn đi tiếp:** chưa chọn thì nút «Tiếp» bị khóa, có lý do. HTX vụ chính không bị chặn.
- **«Chia chi tiết»:** hiện lại thanh trượt `linked` bước 10 như cũ.

### Nhìn vườn, nghe vườn (PR 4, chỉ bản 3D)

- **«Nhìn vườn»:** dùng lại hàm bay camera sẵn có (`focusOn`) với một điểm nhìn mới ở rìa vườn HTX. Esc để về. Khi `prefers-reduced-motion` thì đặt camera ngay.
- **«Nghe vườn»:** nhánh gain riêng nối vào `this.master` sẵn có. Gồm:
  - gió: noise hồng lọc thông thấp, biên độ chậm;
  - chim: dao động sin quét tần số, ngẫu nhiên thưa, có hạt giống cố định;
  - nước: noise lọc dải.

  Âm lượng ≤ 0,25 so với nhạc. Tắt theo `state.mute`. Không tải tệp.

## Kiểm theo hiến chương

| Nguyên tắc | Cách giữ |
|---|---|
| I. Học là chính | Atlas phục vụ SR-2; Lấy trái phục vụ SR-1; 3 lô làm rõ một quyết định để thảo luận. Không đổi luật giữa học kỳ, vì engine giữ nguyên và chế độ «Chia chi tiết» cho lớp nào cần so dữ liệu cũ. |
| II. Nói thật | Điểm «đang hỏi» ghi rõ «chưa mở trong game». Mọi con số ước tính lấy từ engine ở chế độ `expected`, ghi «ước tính». |
| III. Trang tĩnh (không thương lượng) | Không build, không thư viện ngoài. Thêm tệp vào `SHELL` của `sw.js` để chạy ngoại tuyến. Kiểm 360–390 px, vùng chạm ≥ 44 px, VI/EN qua `data-en` hoặc `L()` / `tr2()` sẵn có. |
| IV. Có test | Mỗi PR có test viết trước và thấy hỏng; `html-validate@8.24.1` 0 lỗi (bản 3D giữ các chỉ thị tắt luật đã có); tăng `CACHE`. |
| V. Dữ liệu tối thiểu | Không gửi thêm dữ liệu. Chế độ hiển thị lưu ở localStorage của máy. |

Hộ Chiếu Sầu Riêng **không** thuộc hồ sơ quyền tác giả 2026 (`docs/chuan-dau-ra-va-rubric.md` mục 3c), nên không có tệp cần xin phép.

## Cấu trúc dự án

### Tài liệu (tính năng này)

```text
specs/013-ho-chieu-atlas-ba-lo/
├── spec.md
├── plan.md
├── tasks.md
└── checklists/requirements.md
```

### Mã nguồn

```text
lab/
├── ho-chieu-sau-rieng-atlas.js   (mới, PR 1)
├── ho-chieu-sau-rieng-lo.js      (mới, PR 2–3)
├── ho-chieu-sau-rieng.html       (sửa, PR 1–3)
├── ho-chieu-sau-rieng-3d.html    (sửa, PR 1–4)
js/dp2-ui.js                      (sửa, PR 1–3)
test/
├── ho-chieu-atlas.test.js        (PR 1)
├── ho-chieu-ba-lo.test.js        (PR 2)
├── ho-chieu-lay-trai.test.js     (PR 3)
└── durian-3d-nhin-nghe-vuon.test.js (PR 4)
```

## Rủi ro

| Rủi ro | Cách giảm |
|---|---|
| Bản 3D là trang x-dc lớn, dễ vỡ khi sửa | Sửa bằng script Python thay chuỗi có kiểm số lần khớp, như các PR 3D trước. Chạy lại cả 9 test `durian-3d-*`. |
| Lớp đang chơi dở bằng thanh trượt | Tự vào «Chia chi tiết» khi ván lưu có giá trị lẻ, không đổi quyết định đã lưu. |
| Dữ liệu nghiên cứu giữa các lớp | Engine và CSV giữ nguyên; ghi vào `docs/huong-dan-ho-chieu-sau-rieng.md` ngày đổi cách nhập mặc định, để phân tích tách được nhóm trước và sau. |
