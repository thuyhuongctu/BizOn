# Kế hoạch triển khai: Hộ Chiếu Sầu Riêng – kể chuyện chuỗi cung ứng

**Nhánh**: `claude/ho-chieu-chuoi-cung-ung` | **Ngày**: 2026-11-30 | **Đặc tả**: [spec.md](spec.md)

## Tóm tắt

Thêm năm lớp kể chuyện, lấy ý từ bản Grok:
- dải hành trình và «Ai ăn trái của bạn»;
- hồ sơ thương vụ;
- phim chạy vụ;
- sa bàn bản đồ cạnh vườn;
- cảnh 3D đổi theo quyết định.

Năm lớp này chỉ **đọc** kết quả vụ engine đã trả về. Không đổi luật, điểm hay ván lưu.

Phần tính dùng chung nằm trong một mô-đun mới, `lab/ho-chieu-sau-rieng-chuoi.js`, viết như `-atlas.js` và `-lo.js`: UMD, chạy được trong Node để test đơn vị. Ba bản giao diện chỉ vẽ.

## Bối cảnh kỹ thuật

- **Ngôn ngữ:** JavaScript thuần (ES2019), HTML/CSS tĩnh. Không bước build (nguyên tắc III).
- **Bản 3D:** gói x-dc. Sửa bằng cách xuất template (`scripts/release/rebundle-ho-chieu-sau-rieng-3d.mjs --extract-template`), sửa, rồi đóng gói lại (`--template`, `--check`). Mô-đun mới thêm vào bảng ASSETS theo uuid, như `-lo.js` ở #1256.
- **Dữ liệu vào:** `history[i]` gồm kết quả vụ (`engine.js` dòng 316–320) và trạng thái sau vụ (`treeHealth`, `assets`, `suspendedUntil`). Thêm `D.channels[].pipeline`, `entryMode`, `D.events`, `D.roles`.
- **Lưu trữ:** không thêm gì. Phim và hồ sơ tính lại từ `history`. Riêng việc «đã xem phim vụ n» là trạng thái giao diện tạm, không lưu.
- **Kiểm thử:** Node cho mô-đun chung, gồm SC-001 (4 vai × 2 hạt giống × 6 vụ) và SC-002. Playwright cho ba bản: 360 px, VI/EN, reduced-motion.
- **Nền tảng:** trình duyệt điện thoại và máy lớp học. Bản 3D phải chạy được trên swiftshader trong CI.
- **Ràng buộc:**
  - bản 3D tăng tổng ≤ 120 KB cho 5 câu chuyện, không thêm âm thanh (SC-005);
  - nhân vật chỉ dùng ảnh có sẵn (hiến chương, ràng buộc thêm; làm rõ 4).

## Thiết kế chi tiết

### Mô-đun chung `DurianChain` (PR 1, mở rộng ở PR 2, PR 3)

- **`STAGES`:** danh sách khâu hành trình: `farm`, `trader`, `pack`, `freeze`, `docs`, `exit`, cửa theo kênh (`CN`, `BORDER`, `FROZEN`, `TW`, `JP`, `DOM`), `eater`. Mỗi khâu có nhãn VI/EN.
- **`taken(res, st, D)`** trả `{ stageId: bool }`:
  - `trader` đi khi doanh nghiệp không tự trồng, hoặc HTX mua thêm;
  - `freeze` đi khi FROZEN có `qty` ≥ 0,5;
  - `docs` đi khi có kênh xuất khẩu chính ngạch (CN, TW, JP, FROZEN) có hàng;
  - mỗi cửa đi khi kênh đó có `qty` ≥ 0,5. Ngưỡng 0,5 lấy theo engine.
- **`eaters(res, D, lang)`:** câu «Ai ăn» theo kênh lớn nhất, rồi các kênh còn lại. Các trường hợp: bị chặn, bị hủy, tiểu ngạch không mang tên Việt Nam.
- **`entryNote(D, lang)`:** đoạn giải thích vì sao cấp phép, nhượng quyền, liên doanh, FDI mới không áp dụng cho trái tươi.
- **`DOSSIER`** (PR 2): 7 nhóm, khoảng 24 khâu. Mỗi khâu có `who`, `paper`, `money`, `risk` (VI/EN), `channels` (danh sách kênh áp dụng), `money(res)` (tùy chọn, lấy số của vụ). Thêm `dealType(res)` (4 loại) và `dossier(res, st, D, lang, onlyTaken)`.
- **`film(res, st, D, lang)`** (PR 3): danh sách khâu, mỗi khâu `{ kind, title, text, nums, cam }`. `cam` là mã góc camera cho bản 3D: `orchard`, `pack`, `cold`, `border`, `port`, `map`, `invest`.
- **`htmlStrip`, `htmlEaters`, `htmlDossier`, `htmlFilmCard`:** trả HTML có `data-en` và class `dc-*`, cùng `injectCss()`. Ba bản dùng chung, như `DurianLots.lotsHtml`.

### Câu chuyện 1 – Dải hành trình (PR 1)

- **Bản 2D:** chèn vào `renderResult()` (`lab/ho-chieu-sau-rieng.html` dòng 942), trên bảng kênh.
- **Bản gọn:** chèn vào `viewResult()` (`js/dp2-ui.js` dòng 239).
- **Bản 3D:** chèn vào thẻ kết quả vụ trong template.
- **Dải:** `ol` cuộn ngang trong khung (`overflow-x:auto`), không tràn trang. Khâu sáng hay mờ theo `taken`; khâu bị chặn hoặc hủy viền đỏ.
- **Phương thức thâm nhập:** một dòng mỗi kênh trong bảng kênh, kèm `details` gập lại chứa `entryNote`.

### Câu chuyện 2 – Hồ sơ thương vụ (PR 2)

- **Nút «Hồ sơ thương vụ»** ở màn kết quả của cả ba bản. Bản 2D và bản gọn mở một `dialog`; bản 3D mở một khung trên cảnh.
- **Bố cục:** mỗi nhóm là một `details`. Mỗi khâu có nhãn «Có đi / Bỏ qua» và bốn mục xếp dọc ở 360 px. Bộ lọc là hai nút `aria-pressed`.
- **Cột Tiền:** lấy `purchase`, `logistics`, thuế TW (`revenue × tariff`, theo đúng cách engine tính), `freezeCost`, `priorityCost`, `intelCost`, `finance`. Làm tròn 0,01 tỷ. Khâu không có số thì để lời mô tả.

### Câu chuyện 3 – Phim chạy vụ (PR 3)

- **Mốc chạy:** sau `commitSeason` và trước màn kết quả. Phim **không chặn** việc ghi kết quả: ván đã lưu xong thì phim mới chạy. Vì vậy «Bỏ qua» hay đóng tab đều không mất gì.
- **Điều khiển:** nút «Khâu tiếp» và «Bỏ qua». Phím → và Enter để sang khâu, Esc để bỏ qua (làm rõ 1).
- **Bản 2D và bản gọn:** thẻ chữ, có thể kèm ảnh chặng sẵn có (`D.chain2` hoặc ảnh pipeline).
- **Bản 3D:** dùng lại hàm bay camera đang có (trạm, «Đi tới») theo `cam`; `prefers-reduced-motion` thì đặt camera thẳng.
- **Chip «nhìn lại»:** ở màn kết quả, mỗi chip mở lại khâu tương ứng.
- **Chế độ đội** (bản gọn 5 máy): phim chỉ chạy ở máy chốt.

### Câu chuyện 4 – Sa bàn bản đồ cạnh vườn (PR 4, chỉ bản 3D)

- **Đặt chỗ:** một nhóm Three.js mới cạnh `orchardGrove` (#1258). Đế đất sét bo tròn; các vùng đất là khối đùn thấp dựng từ đường bờ biển giản lược có sẵn trong `-atlas.js`; tên biển là sprite chữ.
- **Tuyến:** ống cong (`TubeGeometry`) từ Việt Nam tới từng cửa. Màu và độ dày lấy từ cùng hàm trạng thái của Atlas, nên nhất quán với «Bàn chia kênh» (làm rõ 2). Đổi `alloc` hoặc gửi lô thì gọi `update()`.
- **Chạm sa bàn:** camera tới gần, góc `map`. Câu chuyện 3 cũng dùng góc này.
- **Hiệu năng:** gộp hình học (`mergeGeometries`), không thêm texture lớn, không bóng đổ động.

### Câu chuyện 5 – Cảnh đổi theo quyết định, nhân vật chuỗi (PR 5, chỉ bản 3D)

- **Tán vườn 5 mức** theo `treeHealth`: ≥ 85 sum suê, ≥ 65 hơi mỏi, ≥ 45 mỏi, ≥ 25 thưa, còn lại trơ. Đổi bằng cách thu nhỏ tán, thưa lá, bớt trái treo của `durianGrove`. Không dựng lại cả vườn.
- **Bảng mã:**
  - bảng «mã vùng trồng» ở nhà sàn khi `assets.area`;
  - bảng mã ở nhà đóng gói khi `assets.pack`;
  - hầm đông khi `assets.freezer`; khoản đầu tư ở vụ n thì sang vụ n+1 mới có, đúng cách engine chuyển `pending`;
  - băng niêm phong ở cổng chính ngạch khi `suspendedUntil ≥ n`.
- **Nhân vật chuỗi:** sprite tranh từ ảnh có sẵn (`assets/hc/cast/*-cut*.webp`, ảnh CEO đối thủ). Chạm thì hiện bong bóng thoại 1–3 câu (VI/EN), chọn theo biến cố và kết quả vụ trước. Bảng thoại nằm trong `DurianChain.TALK`.
- **Móc kiểm thử:** `window.__hcsrScene()` trả `{ grove, signs, freezer, sealed, talkers }`.

## Kiểm theo hiến chương

| Nguyên tắc | Ảnh hưởng | Cách giữ |
|---|---|---|
| I. Học là chính | Thêm nội dung chứng từ, Incoterms, người ăn, phương thức thâm nhập | Nối SR-1, SR-2, SR-3, SR-6. Nhân vật chỉ kể và hỏi, không chọn giúp. |
| II. Nói thật về luật | Câu kể phải khớp số engine | Mọi số lấy từ kết quả vụ (SC-002). Chỗ minh họa ghi «minh họa». Không gọi nhân vật là AI. |
| III. Trang tĩnh (không thương lượng) | Thêm 1 tệp JS và CSS nội tuyến | Không build, không thư viện ngoài. 360 px không tràn ngang, chạm ≥ 44 px, VI/EN bằng `data-en`. Thêm mô-đun vào `sw.js`. |
| IV. Có test | 5 PR | Mỗi PR có test viết trước và thấy hỏng; html-validate 0 lỗi; nâng `CACHE`. |
| V. Dữ liệu tối thiểu | Không thêm dữ liệu | Không gửi gì mới lên Supabase; không đổi ván lưu. |
| Ràng buộc: tài sản gốc, nhân vật | Câu chuyện 5 dùng ảnh nhân vật | Chỉ dùng ảnh có sẵn; không sửa ảnh gốc. |
| Ràng buộc: hồ sơ quyền tác giả | Hộ Chiếu Sầu Riêng không nằm trong hồ sơ (mục 3c) | Không ảnh hưởng. |

Không có vi phạm cần biện minh.

## Cấu trúc dự án

### Tài liệu (tính năng này)

```text
specs/016-ho-chieu-chuoi-cung-ung/
├── spec.md
├── plan.md
├── tasks.md
└── checklists/requirements.md
```

### Mã nguồn

```text
lab/ho-chieu-sau-rieng-chuoi.js      # mới: DurianChain (PR 1–3, 5)
lab/ho-chieu-sau-rieng.html          # bản 2D: dải, hồ sơ, phim (PR 1–3)
js/dp2-ui.js                         # bản gọn (PR 1–3)
lab/ho-chieu-sau-rieng-v2.html       # nạp mô-đun mới
lab/ho-chieu-sau-rieng-3d.html       # bản 3D (PR 1–5, qua script rebundle)
sw.js                                # CACHE +1 mỗi PR, thêm mô-đun mới
docs/huong-dan-ho-chieu-sau-rieng.md # mục mới cho giảng viên
test/ho-chieu-chuoi-*.test.js        # test mỗi PR
```

## Rủi ro

- **Xung đột bản 3D** với các PR đang chờ (#1256, #1258, #1259, #1260, #1257). PR 1–3 sửa bản 3D ít (chèn khối HTML vào thẻ kết quả). PR 4–5 chờ các PR kia vào main. Gặp xung đột template thì xuất hai bên, gộp tay, rồi đóng gói lại.
- **Câu kể sai số:** test so sánh với engine cho 4 vai × 2 hạt giống (SC-001, SC-002).
- **Hiệu năng 3D trên máy yếu:** gộp hình học. Đo thời gian khung hình trước và sau trên swiftshader; tăng quá 10 % thì giảm chi tiết.
- **Nội dung hồ sơ dài trên điện thoại:** nhóm gập lại, lọc mặc định «Chỉ khâu vụ này».
