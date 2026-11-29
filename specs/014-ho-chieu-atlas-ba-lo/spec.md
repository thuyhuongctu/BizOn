# Đặc tả tính năng: Hộ Chiếu Sầu Riêng – Atlas giao thương, bước «Lấy trái», gửi theo 3 lô, nhìn và nghe vườn

**Nhánh**: `claude/ho-chieu-ban-do-ba-lo` (thư mục đặc tả `014-ho-chieu-atlas-ba-lo`)

**Ngày tạo**: 2026-11-29

**Trạng thái**: Đã làm rõ (29/11/2026), có kế hoạch và danh sách việc; chờ Hương duyệt trước khi làm PR 1.

**Đầu vào**: Ngày 29/11/2026 Hương gửi một bản phối lại Hộ Chiếu Sầu Riêng làm bằng Grok (`gold-crisp-otter-rocket.grok.me`). Hương nhờ em đưa những tính năng và sa bàn hay hơn vào game trên bizonland.com.

Em chơi thử bản Grok và so với bản của mình. Hương chọn cả bốn điểm em đề xuất:
1. Bản đồ giao thương.
2. Bước «Lấy trái».
3. Gửi theo 3 lô.
4. Cận cảnh vườn và tiếng vườn.

Chỉ lấy ý tưởng, **không chép mã** của bản Grok.

## Hiện trạng (đo ngày 29/11/2026, main ở `f6a08fc0`)

**Ba bản giao diện dùng chung ba mô-đun:**

| Tệp | Số dòng | Vai trò |
|---|---|---|
| `lab/ho-chieu-sau-rieng-engine.js` | 374 | Lõi tất định |
| `lab/ho-chieu-sau-rieng-data.js` | 593 | Tham số, biến cố, nguồn tin |
| `lab/ho-chieu-sau-rieng-core.js` | 268 | Chốt vụ, nhật ký kiểm toán |
| `lab/ho-chieu-sau-rieng.html` | 1.212 | Bản lớp học 2D |
| `lab/ho-chieu-sau-rieng-v2.html` + `js/dp2-ui.js` | | Bản gọn |
| `lab/ho-chieu-sau-rieng-3d.html` | 403 dòng, 1,4 MB | Bản 3D, trang x-dc |

Cả ba bản đều có đường vào từ `index.html`.

**Quyết định mỗi vụ** (engine, dòng 6–12):
- `priority`;
- `linked`: tỷ lệ mua từ vùng có mã, 0…1;
- `induce`: ép hoa nghịch vụ, chỉ HTX và chỉ vụ nghịch;
- `alloc`: tỷ trọng kênh, tự chuẩn hóa;
- `intel`: tối đa 2 nguồn tin;
- `option`: phản ứng với biến cố.

**Sáu kênh** (`DurianData.channels`):

| Kênh | Hệ số giá | Hạn mức | Điều kiện |
|---|---|---|---|
| CN chính ngạch | 1,8 | | mã vùng trồng và mã đóng gói |
| BORDER tiểu ngạch | 1,5 | 260 t | |
| FROZEN đông lạnh | 2,6 | 220 t | hầm đông |
| TW Đài Loan | 2,1 | 50 t | |
| JP Nhật Bản | 2,4 | 30 t | kiểm nghiệm |
| DOM nội địa | 1,16 | | |

Engine đã tự xử lý ba trường hợp:
- hàng vượt hạn mức chuyển về nội địa;
- phần chính ngạch vượt tỷ lệ hàng có mã chuyển về nội địa;
- kênh không đủ điều kiện bị loại khỏi `alloc`.

**Bốn doanh nghiệp:**

| Doanh nghiệp | Mã | Tự trồng | Sản lượng |
|---|---|---|---|
| HTX Cai Lậy | `htx` | có | 250 t |
| Nhà đóng gói Đắk Lắk | `packer` | không | 500 t |
| Công ty xuất khẩu TP.HCM | `exporter` | không | 700 t |
| Công ty đông lạnh Tiền Giang | `frozen` | không | 350 t |

**Cách nhập quyết định đang dùng:**
- **Tỷ trọng kênh:** cả ba bản đều dùng **thanh trượt**, 0–100 bước 5 (bản 2D dòng 788, `dp2-ui.js` dòng 207, bản 3D trên «Bàn chia kênh» `board-map`).
- **Tỷ lệ mua vùng có mã:** thanh trượt bước 10.
- **Ép hoa nghịch vụ:** hai nút (bản 2D dòng 779).
- Các thay đổi được ghi nhật ký `CHANGE_ALLOC_<kênh>`, `CHANGE_INDUCE`, và dùng cho chỉ số thích nghi `adaptIdx`.

**Bản 3D đã có sẵn:**
- **Bàn chia kênh** ở `board-map` (phím M).
- **Toàn cảnh sa bàn** bằng ảnh đất sét 8 chặng (`sbOn`).
- **Âm thanh:** nút «Âm thanh», nhạc «Hương Ngọt Phù Sa», `AudioContext` cho tiếng hiệu ứng.
- **Chưa có:** bản đồ thế giới, góc nhìn cận vườn, tiếng nền của vườn.

**Bản Grok** (chơi thử ngày 29/11/2026):
- **Bố cục:** khung bên trái có bốn bước «Biến cố → Lấy trái → Gửi lô → Vốn», phía sau là vườn sầu riêng 3D low-poly.
- **Ba nút trên cùng:** «Bản đồ» đưa camera tới bàn «Atlas giao thương», «Nhìn vườn» đưa camera về vườn, «Nghe vườn» bật tiếng vườn.
- **Gửi lô:** «Ba lô. Lô để trống thì nằm ở chợ trên sông», có nút «Rút lô vừa gửi».
- **Cửa khóa ghi rõ lý do:** «Cần mã vùng trồng và mã đóng gói. Xin hôm nay thì vụ sau mới kịp», «Cần hầm đông», «Cần ít nhất một bậc kiểm nghiệm».
- **Chú giải bản đồ:** «xanh = Việt Nam xuất phát · vàng = vụ này đang đi · nhạt = Singapore, châu Âu đang hỏi».

**Chuẩn đầu ra:** Hộ Chiếu Sầu Riêng không nằm trong hồ sơ quyền tác giả 2026, nên chỉnh tự do được (`docs/chuan-dau-ra-va-rubric.md` mục 3c).

## Kịch bản người dùng và kiểm thử *(bắt buộc)*

### Câu chuyện 1 – Atlas giao thương: xem trái đi đâu trên bản đồ thế giới (Ưu tiên: P1)

**Người dùng:** sinh viên chơi một mình hoặc theo đội (vai CMO chia kênh); giảng viên chiếu bản đồ lên khi thảo luận.

**Hành trình:**
1. Ở bước chia kênh, sinh viên thấy một bản đồ thế giới.
2. Bản đồ có các tuyến từ Việt Nam tới năm cửa xuất khẩu: biên giới (tiểu ngạch), Trung Quốc chính ngạch, Đài Loan, Nhật Bản, đông lạnh. Riêng nội địa ghi thành một ô trong chú giải.
3. Tuyến tô theo trạng thái:
   - **vàng:** có hàng vụ này, nét dày theo tỷ trọng;
   - **nhạt:** đang khóa, vì thiếu điều kiện hoặc cửa đóng;
   - **chấm nhạt:** Singapore và châu Âu «đang hỏi», chưa mở trong game.
4. Khi sinh viên đổi tỷ trọng, tuyến đổi ngay.
5. Bản 3D: bản đồ nằm trên «Bàn chia kênh» (phím M).
6. Bản 2D và bản gọn: bản đồ SVG đặt ở đầu mục chia kênh.

**Vì sao ưu tiên này:**
- Phục vụ SR-2: so sánh các kênh bằng hình, thấy ngay mình đang dồn hàng vào đâu.
- Chỉ thêm hình, không đổi luật nên rủi ro thấp nhất.
- Hương đã đánh dấu «Nên làm».

**Cách thử độc lập:** mở bản 2D, chia 100 % nội địa: không tuyến nào vàng. Chia 50 % tiểu ngạch: tuyến biên giới vàng, mọi tuyến khác nhạt. Bản 3D: bấm M, bàn có bản đồ với cùng trạng thái.

**Kịch bản nghiệm thu:**
1. **Cho** HTX vụ 1, chưa có mã vùng trồng; **khi** mở bước chia kênh; **thì** tuyến chính ngạch hiện nhạt và có nhãn «Cần mã vùng trồng và mã đóng gói».
2. **Cho** tỷ trọng tiểu ngạch 60 % và Đài Loan 40 %; **khi** nhìn bản đồ; **thì** hai tuyến này vàng, tuyến tiểu ngạch dày hơn. Chú giải ghi «Nội địa 0 %».
3. **Cho** màn hình 360 px; **khi** cuộn qua bản đồ; **thì** trang không tràn ngang và nhãn không chồng lên nhau.
4. **Cho** giao diện tiếng Anh; **khi** nhìn bản đồ; **thì** mọi nhãn và chú giải đều bằng tiếng Anh.

### Câu chuyện 2 – Gửi theo 3 lô (Ưu tiên: P2)

**Người dùng:** sinh viên vai CMO, đặc biệt là người mới chơi lần đầu.

**Hành trình:**
1. Sản lượng ước tính của vụ hiện thành **3 lô bằng nhau**, ghi số tấn mỗi lô.
2. Sinh viên chạm một cửa đang mở để gửi lô kế tiếp. Có thể gửi nhiều lô vào cùng một cửa.
3. Lô để trống thì về chợ nội địa.
4. Nút «Rút lô vừa gửi» hoàn tác lô cuối.
5. Cửa khóa ghi rõ lý do và vụ nào mới mở được.
6. Khi lô vượt hạn mức (Đài Loan 50 t, Nhật 30 t…), hiện cảnh báo «phần vượt về nội địa», như engine đang làm.

**Vì sao ưu tiên này:**
- Thanh trượt 6 kênh cộng dồn khó hiểu với người mới. Ba lô buộc sinh viên chọn rõ ràng, nên dễ thảo luận «vì sao lô 2 đi Đài Loan».
- Đây là đổi cách nhập, **không đổi engine**: mỗi lô là 1/3 trong `alloc`.

**Cách thử độc lập:**
- Gửi lô 1 tiểu ngạch, lô 2 Đài Loan, để trống lô 3.
- Chốt vụ.
- Kết quả phải bằng đúng kết quả engine với `alloc = {BORDER: 1/3, TW: 1/3, DOM: 1/3}`.

**Kịch bản nghiệm thu:**
1. **Cho** nhà đóng gói 500 t, hao hụt theo engine; **khi** mở bước gửi lô; **thì** hiện 3 lô, mỗi lô khoảng một phần ba lượng bán được, ghi bằng tấn.
2. **Cho** hai lô gửi Đài Loan (hạn mức 50 t); **khi** xem trước kết quả; **thì** có dòng báo phần vượt hạn mức về nội địa.
3. **Cho** đã gửi 3 lô; **khi** bấm «Rút lô vừa gửi»; **thì** lô 3 trở về «chợ», và tỷ trọng của cửa vừa rút giảm 1/3.
4. **Cho** cùng hạt giống và cùng các quyết định khác; **khi** chơi một lần bằng 3 lô và một lần bằng thanh trượt 33/33/34; **thì** hai kết quả tiền, uy tín, điểm bằng nhau (sai lệch do làm tròn ≤ 0,01 tỷ).
5. **Cho** nhật ký vụ; **khi** gửi một lô; **thì** ghi `CHANGE_ALLOC_<kênh>` như thanh trượt, nên CSV và chỉ số thích nghi không đổi định dạng.

### Câu chuyện 3 – Bước «Lấy trái» trước khi chia hàng (Ưu tiên: P3)

**Người dùng:** sinh viên vai COO.

**Hành trình:** sau bước biến cố và trước bước gửi lô có một bước riêng «Lấy trái».
- **HTX tự trồng, vụ nghịch:** chọn «Ép hoa, lấy trái nghịch vụ» hoặc «Để vườn nghỉ». Thẻ ghi rõ «sản lượng, giá thành, sức vườn» thay đổi thế nào, theo đúng engine (`induce`, `offYieldCut`, `treeHealthCost`). Vụ chính thì bước này chỉ báo «vườn tự cho trái».
- **Doanh nghiệp không tự trồng:** chọn «Mua vườn có mã» (`linked` = 1), «Nửa có mã, nửa thương lái» (`linked` = 0,5), hoặc «Mua tay thương lái» (`linked` = 0).

Mỗi lựa chọn ghi giá mua ước tính và phần hàng đi được chính ngạch. Bước gửi lô (câu chuyện 2) hoặc thanh trượt dùng ngay giới hạn này.

**Vì sao ưu tiên này:** phục vụ SR-1 (hiểu vì sao chỉ hàng có mã mới đi chính ngạch). Biến lựa chọn nguồn hàng thành một quyết định riêng, đặt đúng thứ tự thời gian «lấy trái rồi mới gửi».

**Cách thử độc lập:** với công ty xuất khẩu, chọn «Mua tay thương lái» rồi gửi một lô chính ngạch. Bước gửi lô phải báo «tàu chỉ nhận phần có mã, phần còn lại về chợ», và kết quả bằng engine với `linked` = 0.

**Kịch bản nghiệm thu:**
1. **Cho** HTX vụ chính; **khi** tới bước «Lấy trái»; **thì** không có lựa chọn, chỉ có một dòng giải thích, và đi tiếp được.
2. **Cho** HTX vụ nghịch; **khi** chọn «Để vườn nghỉ»; **thì** sản lượng ước tính giảm còn khoảng 35 % như engine, và sức vườn không bị trừ.
3. **Cho** công ty xuất khẩu chọn «Mua vườn có mã»; **khi** xem giá mua ước tính; **thì** cao hơn «Mua tay» đúng `linkedPremium` của dữ liệu.
4. **Cho** sinh viên chưa chọn cách lấy trái; **khi** bấm sang bước gửi lô; **thì** trang nhắc «Chọn cách lấy trái». Riêng HTX vụ chính không bị chặn.

### Câu chuyện 4 – Nhìn vườn và nghe vườn trong bản 3D (Ưu tiên: P4)

**Người dùng:** sinh viên chơi bản 3D; giảng viên chiếu mở đầu buổi học.

**Hành trình:**
- **«Nhìn vườn»:** camera bay tới một góc thấp sát hàng sầu riêng (có trái treo, có mương). Esc hoặc bấm lại để về chỗ cũ.
- **«Nghe vườn»:** bật tiếng nền tổng hợp bằng Web Audio, gồm gió lá, chim hót thưa, nước mương. Không tải tệp âm thanh mới. Tiếng nhỏ hơn nhạc nền, tắt theo nút «Âm thanh» chung.
- **Giảm chuyển động:** nếu người dùng bật `prefers-reduced-motion`, camera chuyển thẳng, không bay.

**Vì sao ưu tiên này:** tăng không khí «vườn miền Tây», hợp lúc mở đầu lớp. Không ảnh hưởng luật, nên làm sau cùng.

**Cách thử độc lập:** mở bản 3D, bấm «Nhìn vườn» thì camera ở gần vườn. Bấm «Nghe vườn» thì có một `AudioContext` đang chạy với nguồn tiếng nền. Bấm «Âm thanh» tắt thì gain tổng về 0.

**Kịch bản nghiệm thu:**
1. **Cho** bản 3D đã tải; **khi** bấm «Nhìn vườn»; **thì** camera tới vị trí vườn trong ≤ 1,5 giây, không lỗi JS.
2. **Cho** đã bật «Nghe vườn»; **khi** tắt nút «Âm thanh»; **thì** tiếng vườn im. Bật lại thì tiếng vườn trở lại nếu nút «Nghe vườn» vẫn bật.
3. **Cho** `prefers-reduced-motion`; **khi** bấm «Nhìn vườn»; **thì** camera chuyển ngay, không có hoạt cảnh bay.

### Trường hợp biên

- **Kênh bị đóng giữa ván** (biến cố đóng Nhật, cửa khẩu giảm hạn mức, mã chính ngạch bị tạm dừng): lô đã gửi vào cửa đó tự trả về «chợ» và có thông báo. Engine vẫn tự loại kênh không đủ điều kiện.
- **Sản lượng rất thấp** (HTX để vườn nghỉ vụ nghịch, khoảng 85 t): ba lô vẫn bằng nhau; số tấn mỗi lô làm tròn 1 chữ số.
- **Ván lưu dở từ trước** (khóa `durian_class_v2`), có `alloc` lẻ như 25/45/30 hoặc `linked` = 0,3: trang tự mở ở chế độ «Chia chi tiết» và báo một dòng. Không âm thầm đổi quyết định đã lưu.
- **Đối thủ ảo:** vẫn dùng `alloc` và `linked` lẻ như hiện nay. Không đổi.
- **Trình duyệt không có Web Audio:** nút «Nghe vườn» ẩn, không báo lỗi.

## Yêu cầu

### Yêu cầu chức năng

- **FR-001** – Bản đồ Atlas có:
  - Việt Nam làm điểm xuất phát;
  - 5 tuyến cho 5 kênh xuất khẩu và 1 ô nội địa;
  - 2 điểm «đang hỏi» (Singapore, châu Âu);
  - chú giải 3 trạng thái (vàng, nhạt, chấm nhạt).

  Trạng thái tính từ `alloc` đã chuẩn hóa và hàm `eligible` của engine, không tính lại luật.
- **FR-002** – Bản đồ có ở cả ba bản:
  - **2D và bản gọn:** SVG nội tuyến, không tải thư viện bản đồ ngoài;
  - **3D:** vẽ lên «Bàn chia kênh» (`board-map`).

  Nhãn có VI/EN.
- **FR-003** – Chế độ «3 lô» là **mặc định ở cả ba bản**: 3 lô bằng nhau, chạm cửa để gửi, «Rút lô vừa gửi», lô trống về nội địa. Quy thành `alloc` với bội số 1/3 trước khi gọi engine.
- **FR-004** – Cửa khóa ghi lý do theo `needs` của kênh và cờ biến cố:
  - thiếu mã vùng trồng/đóng gói;
  - thiếu hầm đông;
  - thiếu kiểm nghiệm;
  - cửa khẩu đóng;
  - mã bị tạm dừng.

  Đồng thời ghi «xin hôm nay, vụ sau mới mở» khi khoản đầu tư tương ứng chưa có.
- **FR-005** – Bước «Lấy trái» tách riêng:
  - HTX dùng `induce`;
  - doanh nghiệp chọn 1 trong 3 mức `linked`: «Mua vườn có mã» = 1, «Nửa có mã, nửa thương lái» = 0,5, «Mua tay thương lái» = 0;
  - thẻ hiện ước tính sản lượng và giá mua lấy từ engine (chế độ `expected`).
- **FR-006** – Không đổi `ho-chieu-sau-rieng-engine.js` và `-data.js`, trừ khi thêm chuỗi nhãn VI/EN. Mọi test engine hiện có phải đạt nguyên trạng.
- **FR-007** – Không đổi định dạng nhật ký, CSV kiểm toán, ván lưu `durian_class_v2`, và điểm tổng 0–100.
- **FR-008** – Bản 3D có nút «Nhìn vườn» (camera tới vườn) và «Nghe vườn» (tiếng nền Web Audio tổng hợp), theo nút «Âm thanh» chung và `prefers-reduced-motion`.
- **FR-009** – Mọi chữ mới có VI/EN. Ở 360–390 px không tràn ngang. Nút chạm tối thiểu 44 px. `html-validate@8.24.1` báo 0 lỗi trên tệp đã đổi.
- **FR-010** – Nút «Chia chi tiết» chuyển cả bước gửi lô và bước lấy trái về thanh trượt như hiện nay (kênh bước 5, `linked` bước 10). Bấm lại thì về 3 lô và 3 mức; nếu tỷ trọng đang lẻ thì hỏi trước khi quy tròn. Lựa chọn chế độ nhớ theo máy (localStorage, có try/catch), không ghi vào ván lưu.

### Thực thể chính

- **Lô (lot):** chỉ số 1–3, cửa đích (mã kênh hoặc «chợ»), số tấn ước tính. Chỉ là trạng thái giao diện, quy về `alloc`.
- **Tuyến Atlas:** mã kênh, tọa độ đầu/cuối (kinh độ, vĩ độ), trạng thái (đang đi / khóa / đang hỏi), độ dày theo tỷ trọng.
- **Cách lấy trái:** `induce` (HTX) hoặc mức `linked` (doanh nghiệp).

## Tiêu chí thành công

- **SC-001** – Ở cả ba bản, khi đổi tỷ trọng, bản đồ tô đúng 100 % trường hợp kiểm thử (6 kênh × 3 trạng thái).
- **SC-002** – Kết quả một ván 6 vụ chơi bằng 3 lô trùng với kết quả engine khi nhập trực tiếp `alloc` tương ứng, với 4 doanh nghiệp × 2 hạt giống.
- **SC-003** – Người mới hoàn tất bước chia hàng vụ 1 trong ≤ 60 giây ở chế độ 3 lô. Đo bằng kịch bản Playwright mô phỏng 3 lần chạm và 1 lần chốt; ở buổi chơi thử trên lớp đo bằng đồng hồ.
- **SC-004** – Không test hiện có nào của Hộ Chiếu Sầu Riêng bị hỏng (18 tệp `test/durian-*.test.js`, `test/ho-chieu-sau-rieng*.test.js`).
- **SC-005** – Bản 3D không tăng quá 60 KB và không thêm tệp ảnh hay âm thanh mới.

## Giả định

- Singapore và châu Âu chỉ là điểm «đang hỏi» để thảo luận mở rộng thị trường; **không** thêm kênh mới vào engine.
- «Nhìn vườn» và «Nghe vườn» chỉ làm ở bản 3D. Bản 2D và bản gọn không có cảnh 3D để nhìn.
- Bản đồ dùng đường bờ biển giản lược, tự vẽ (SVG path ít điểm, khoảng 15–25 KB), không lấy dữ liệu bản đồ có giấy phép hạn chế.
- Ván lưu và đối thủ ảo giữ nguyên. Chế độ 3 lô chỉ đổi cách người chơi nhập quyết định.

## Làm rõ

Hương trả lời ngày 29/11/2026:

| # | Câu hỏi | Hương chọn | Ảnh hưởng |
|---|---|---|---|
| 1 | 3 lô thay thanh trượt hay là một chế độ | **Mặc định 3 lô, có nút «Chia chi tiết»**, áp cho cả ba bản | FR-003, FR-010: cả ba bản mở sẵn 3 lô; nút «Chia chi tiết» trả lại thanh trượt như cũ. |
| 2 | Số mức của bước «Lấy trái» cho doanh nghiệp | **3 mức**: có mã 100 %, nửa nửa 50 %, thương lái 0 % | FR-005: `linked` ∈ {1; 0,5; 0}. Ở chế độ «Chia chi tiết», thanh trượt `linked` bước 10 trở lại như cũ. |
| 3 | Thứ tự làm | **Atlas trước**, rồi 3 lô, Lấy trái, Nhìn/nghe vườn | Kế hoạch PR theo đúng thứ tự P1 → P4. |
