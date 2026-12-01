# Đặc tả tính năng: Hộ Chiếu Sầu Riêng – kể chuyện chuỗi cung ứng (dải hành trình, hồ sơ thương vụ, phim chạy vụ, bản đồ kế vườn, cảnh đổi theo quyết định)

**Nhánh**: `claude/ho-chieu-chuoi-cung-ung` (thư mục đặc tả `016-ho-chieu-chuoi-cung-ung`)

**Ngày tạo**: 2026-11-30

**Trạng thái**: Đã làm rõ (30/11/2026); có kế hoạch và danh sách việc; chờ Hương duyệt trước khi làm PR 1.

**Đầu vào**: Ngày 30/11/2026 Hương nói: «Chưa mang hết nội dung của game hộ chiếu bên Grok qua».

Em cho chơi lại bản Grok (`gold-crisp-otter-rocket.grok.me`): đủ 6 vụ với cả 4 doanh nghiệp, có chụp màn hình. Kết luận:
- **Luật chơi của bản Grok không có gì mới.** Bản Grok phối lại từ một bản cũ của chính game mình: cùng 6 vụ, 8 biến cố, 4 doanh nghiệp, 6 kênh và trọng số điểm. Tham số của nó còn cũ hơn bản mình, ví dụ chính ngạch ×1,6 so với ×1,8 của mình.
- **Phần còn thiếu là cách kể chuyện chuỗi cung ứng.**

Ngoài hai phần đã có trong đặc tả 014 («Lấy trái», «Nhìn/Nghe vườn»), Hương chọn:
1. hồ sơ thương vụ;
2. phim chạy vụ sau khi chốt;
3. dải hành trình kèm khách cuối;
4. cảnh 3D đổi theo quyết định;
5. «có bản đồ các nước kế vườn».

Chỉ lấy ý, **không chép mã** của bản Grok.

## Hiện trạng (đo ngày 30/11/2026, main ở `a707c520`)

**Mô-đun dùng chung** (bản 2D `lab/ho-chieu-sau-rieng.html`, bản gọn `lab/ho-chieu-sau-rieng-v2.html` + `js/dp2-ui.js`, bản 3D `lab/ho-chieu-sau-rieng-3d.html`):

| Tệp | Số dòng | Vai trò |
|---|---|---|
| `lab/ho-chieu-sau-rieng-engine.js` | 374 | Lõi tất định |
| `lab/ho-chieu-sau-rieng-data.js` | 593 | Tham số, biến cố, kênh |
| `lab/ho-chieu-sau-rieng-core.js` | 268 | Chốt vụ, nhật ký |
| `lab/ho-chieu-sau-rieng-atlas.js` | 192 | Bản đồ giao thương (đặc tả 014, PR 1) |
| `js/dp2-ui.js` | 410 | Giao diện bản gọn |

Bản 2D có 1.219 dòng. Bản 3D có 404 dòng nhưng là một gói x-dc khoảng 1,4 MB, sửa qua `scripts/release/rebundle-ho-chieu-sau-rieng-3d.mjs`.

**Kết quả vụ do engine trả về** (`engine.js` dòng 316–320) đã đủ dữ liệu để kể chuyện, không cần đổi engine. Gồm:
- `eventId`, `option`;
- `decision`: `linked`, `induce`, `alloc`, `priority`;
- `volume`, `loss`, `sellable`, `purchase`, `logistics`, `priorityCost`;
- `byChannel[]` với `qty`, `revenue`, `cost`, `status`; `status` có thể là `ok`, `blocked` (CN bị chặn) hoặc `destroyed` (lô Nhật bị hủy);
- `audit`, `blockedCN`, `jpDestroyed`, `notes`, ví dụ `suspended`, `jp_destroyed`;
- trạng thái kế tiếp: `treeHealth`, `assets`, `suspendedUntil`.

**Mô tả chuỗi đã có, nhưng còn rời rạc:**
- **Mỗi kênh có `pipeline`** 3–5 khâu (`data.js` dòng 170–213): contract, customs, transport, distribute, retail.
- **Mỗi kênh có `entryMode`** (dòng 155–160): gián tiếp, trực tiếp, trực tiếp rào cản cao, qua chế biến, nội địa. Chưa có đoạn giải thích vì sao cấp phép, nhượng quyền, liên doanh, FDI mới không áp dụng cho trái tươi.
- **Quy trình 8 bước xuất khẩu chính ngạch** (dòng 454) và ảnh chuỗi.

**Còn thiếu so với bản Grok:**
- **Chứng từ và dòng tiền:** chưa có hợp đồng FOB/CIF, invoice, packing list, C/O, đặt cọc, phiếu cân, đối soát.
- **Người ăn cuối chuỗi:** không có «khách cuối», «người ăn» hay «tới tay» trong các tệp Hộ Chiếu Sầu Riêng.
- **Màn kết quả:** chỉ có bảng kênh, báo cáo và cột 3D lợi nhuận; không có hồi kể từng khâu.
- **Cảnh 3D:** template chỉ dùng `treeHealth` và `assets` để viết chữ, không đổi cảnh.
- **Nhân vật:** có Tèo Soi, đội 5 vai, Lumina, Tu Phan và 7 CEO đối thủ (Wei Ming Tan ở Singapore, Stefan Weber ở châu Âu; `data.js` dòng 365, 373), nhưng chưa có thoại theo khâu chuỗi.
- **Bản đồ:** Atlas giao thương chỉ nằm trên «Bàn chia kênh» (phím M) của bản 3D và ở đầu mục chia kênh của bản 2D/gọn. Cạnh vườn không có bản đồ nào.

**Ảnh có sẵn có thể dùng làm nhân vật chuỗi:** 50 ảnh trong `assets/hc/cast/`, ví dụ Bác Ba, Anh Tư HTX, Bà Sáu Lành, An Nhiên QA, chị nhân viên quét mã, Minh Khang. Ảnh CEO đối thủ nằm ở `assets/…/rivals-global/`.

**Bản đối chiếu Grok** (bảng đầy đủ, 127 ảnh chụp) nằm ngoài kho, ở thư mục tạm của phiên làm việc. Những điểm chính đã chép vào đặc tả này.

**Chuẩn đầu ra:** Hộ Chiếu Sầu Riêng không nằm trong hồ sơ quyền tác giả 2026 (`docs/chuan-dau-ra-va-rubric.md` mục 3c), nên chỉnh tự do được. Các câu chuyện dưới đây phục vụ SR-1, SR-2, SR-3, SR-6.

## Kịch bản người dùng và kiểm thử *(bắt buộc)*

### Câu chuyện 1 – Dải hành trình và «ai ăn trái của bạn» ở màn kết quả vụ (Ưu tiên: P1)

**Người dùng:** sinh viên, hoặc đội chơi chung một máy, xem kết quả vừa chốt; giảng viên chiếu lên khi debrief.

**Hành trình:**
1. Màn kết quả vụ có thêm một **dải hành trình**: Vườn → Thương lái → Đóng gói → Cấp đông → Giấy tờ → Ra cửa → các cửa → Khách cuối.
2. Khâu nào lô vụ này có đi qua thì **sáng**; khâu không đi thì mờ. Ví dụ: không gửi đông lạnh thì «Cấp đông» mờ; HTX tự trồng thì «Thương lái» mờ.
3. Dưới dải có một câu **«Ai ăn trái của bạn»** theo kênh lớn nhất và các kênh còn lại. Ví dụ:
   - «Phần lớn trái vụ này tới tay người mua ở siêu thị Thượng Hải, qua nhà nhập chính ngạch».
   - «60 t đi tiểu ngạch: không có nhà nhập chính thức, trái bán lại ở chợ biên, không mang tên Việt Nam».
   - «Lô Nhật bị tiêu hủy tại cửa: không ai ăn».
4. Mỗi kênh có một dòng **«Phương thức thâm nhập»** lấy từ `entryMode`. Một đoạn gập lại được giải thích vì sao cấp phép, nhượng quyền, liên doanh, FDI mới không áp dụng cho trái tươi.

**Vì sao ưu tiên này:**
- Phục vụ SR-2: thấy mỗi kênh dẫn trái tới đâu, ai giữ giá trị.
- Phục vụ SR-6: tiểu ngạch không mang tên Việt Nam, đặt cạnh chuỗi giá trị chính ngạch hay đông lạnh.
- Nhỏ nhất, chỉ đọc kết quả có sẵn, rủi ro thấp. Câu chuyện 2 và 3 dùng lại phần «khâu nào có đi».

**Cách thử độc lập:** chơi vụ 1 bằng nhà đóng gói, chia 100 % nội địa rồi chốt. Dải hành trình chỉ sáng Thương lái, Đóng gói, Ra cửa (nội địa) và Khách cuối. Câu «Ai ăn» nói chợ đầu mối TP.HCM.

**Kịch bản nghiệm thu:**
1. **Cho** HTX vụ chính gửi 2 lô tiểu ngạch và 1 lô nội địa; **khi** xem kết quả; **thì** «Thương lái» và «Cấp đông» mờ, «Đóng gói», «Ra cửa», «Tiểu ngạch», «Nội địa», «Khách cuối» sáng.
2. **Cho** vụ có `blockedCN`; **khi** xem câu «Ai ăn»; **thì** có dòng phần chính ngạch bị chặn tại cửa và phải bán nội địa, kèm số tấn lấy từ `byChannel`.
3. **Cho** lô Nhật `destroyed`; **khi** xem dải; **thì** cửa Nhật hiện màu đỏ, ghi «bị tiêu hủy», và câu «Ai ăn» nói không ai ăn lô này.
4. **Cho** cả ba bản và giao diện tiếng Anh, màn hình 360 px; **khi** xem dải; **thì** mọi nhãn là tiếng Anh, dải xuống dòng hoặc cuộn ngang bên trong khung, trang không tràn ngang.

### Câu chuyện 2 – Hồ sơ thương vụ: Ai / Giấy / Tiền / Rủi ro của từng khâu (Ưu tiên: P2)

**Người dùng:** sinh viên, nhất là vai SEC (thư ký hồ sơ) và CFO; giảng viên dạy chứng từ xuất khẩu và Incoterms.

**Hành trình:**
1. Từ màn kết quả vụ, hoặc nút «Hồ sơ» ở bước chia kênh, sinh viên mở **«Hồ sơ thương vụ»**.
2. Hồ sơ có **7 nhóm, khoảng 24 khâu**:

   | Nhóm | Các khâu |
   |---|---|
   | Chốt thương vụ | khảo vườn, chào giá, đặt cọc |
   | Tại vườn | thu hoạch, cân tại vườn, thương lái gom |
   | Nhà đóng gói | chở về xưởng, phân loại, lấy mẫu, đóng thùng, làm mát, cấp đông |
   | Giấy tờ xuất | hợp đồng ngoại FOB/CIF, invoice và packing list, giấy kiểm dịch, C/O, hải quan xuất |
   | Lên đường | xe lạnh ra cửa, tàu lạnh hoặc xe biên |
   | Cửa nhập | thông quan nhập, thuế và phí, nhà nhập nhận hàng |
   | Tới tay khách | chợ đầu mối, quầy lẻ, người ăn, đối soát |

3. Mỗi khâu ghi bốn mục: **Ai** làm, **Giấy** gì, **Tiền** đi đâu, **Rủi ro** gì.
   - Mục «Tiền» ghi **số của chính vụ này** khi kết quả vụ có số đó (làm rõ 3): tiền mua trái (`purchase`), logistics (`logistics`), thuế 17 % Đài Loan, phí cấp đông, khoản ưu tiên đầu tư (`priorityCost`), tiền mua tin (`intelCost`), lãi vay (`finance`).
   - Khâu không có số riêng thì ghi ai trả, trả lúc nào, theo chứng từ gì.
4. Mỗi khâu gắn nhãn **«Có đi»** hoặc **«Bỏ qua»** theo cách chia lô vụ này, dùng chung phần tính của câu chuyện 1. Bộ lọc «Chỉ khâu vụ này / Mọi khâu».
5. Đầu hồ sơ có một đoạn tóm tắt **loại thương vụ** của vụ: ở lại nội địa, tiểu ngạch, chính ngạch, hoặc chế biến/đông lạnh.

**Vì sao ưu tiên này:**
- Phục vụ SR-1: mã vùng trồng, kiểm dịch, lấy mẫu nằm đúng chỗ trong chuỗi.
- Phục vụ SR-3: chi phí tuân thủ đặt cạnh rủi ro.
- Bổ sung kiến thức chứng từ và dòng tiền xuất khẩu mà game còn thiếu: FOB/CIF, C/O, «trả nhà vườn tiền mặt, thu nhà nhập theo chứng từ».

**Cách thử độc lập:** vụ chỉ gửi nội địa thì nhóm «Giấy tờ xuất» và «Cửa nhập» đều «Bỏ qua». Thêm một lô chính ngạch thì các khâu đó chuyển sang «Có đi».

**Kịch bản nghiệm thu:**
1. **Cho** vụ có lô đông lạnh; **khi** mở hồ sơ; **thì** «Cấp đông» là «Có đi»; nếu chưa có hầm đông thì «Rủi ro» ghi rõ kênh này chưa mở.
2. **Cho** vụ chỉ tiểu ngạch; **khi** lọc «Chỉ khâu vụ này»; **thì** không có hợp đồng FOB/CIF hay C/O, và tóm tắt ghi «Tiểu ngạch: không hợp đồng ngoại thương, rủi ro bị siết cửa».
3. **Cho** giao diện tiếng Anh; **khi** mở hồ sơ; **thì** mọi khâu có bản tiếng Anh; thuật ngữ FOB, CIF, C/O, invoice, packing list giữ nguyên.
4. **Cho** điện thoại 360 px; **khi** mở một khâu; **thì** bốn mục xếp dọc, không tràn ngang, nút chạm ≥ 44 px.

### Câu chuyện 3 – Phim chạy vụ sau khi chốt và chip «nhìn lại» (Ưu tiên: P3)

**Người dùng:** sinh viên vừa chốt vụ; giảng viên dùng làm nhịp kể chuyện trước khi xem số.

**Hành trình:**
1. Bấm chốt vụ thì **trước** màn kết quả là một chuỗi «Khâu n/k», khoảng 6–8 khâu:
   1. Biến cố, kèm «Bạn chọn: …».
   2. Lấy trái: tự trồng, ép hoa, vườn nghỉ, mua vườn có mã, hoặc mua tay. Kèm số tấn.
   3. Đóng gói: «Hao khoảng X % trước khi lên xe».
   4. Mỗi cửa có hàng một khâu: X tấn thông quan, bị chặn, hoặc bị hủy; thuế 17 % ở Đài Loan.
   5. Tới tay người ăn, dùng câu của câu chuyện 1.
   6. Khoản đầu tư: «Bạn chi … cho vụ sau. Không cứu được lô vừa đi».
2. Bản 2D và bản gọn hiện mỗi khâu thành một **thẻ chữ** (có thể kèm ảnh chặng sẵn có).
3. Bản 3D: **camera bay** tới nơi tương ứng (vườn, nhà đóng gói, kho lạnh, cửa khẩu, cảng, bản đồ) và thẻ hiện trên cảnh.
4. Màn kết quả có **chip «nhìn lại»** cho từng khâu: bấm chip thì mở lại thẻ đó, bản 3D thì bay camera lại.

**Vì sao ưu tiên này:**
- Phục vụ SR-1 và SR-3: hậu quả hiện ra đúng thứ tự thời gian, ví dụ đầu tư mã hôm nay không cứu được lô đã đi.
- Tạo nhịp kể chuyện.
- Cần phần «khâu nào có đi» của câu chuyện 1.

**Cách thử độc lập:** chốt vụ 4 của công ty xuất khẩu có đoàn kiểm tra. Phim có khâu «Kiểm tra qua» hoặc «Hồ sơ yếu, mã bị tạm dừng», khớp `audit` của kết quả.

**Kịch bản nghiệm thu:**
1. **Cho** kết quả có 3 kênh có hàng; **khi** chạy phim; **thì** có đúng 3 khâu cửa, số tấn khớp `byChannel[].qty` (làm tròn 1 chữ số).
2. **Cho** đang xem phim; **khi** bấm «Bỏ qua»; **thì** tới ngay màn kết quả, không lỗi, và điểm, nhật ký y như khi xem hết phim.
3. **Cho** `prefers-reduced-motion`; **khi** chạy phim ở bản 3D; **thì** camera chuyển thẳng, không bay.
4. **Cho** màn kết quả; **khi** bấm chip «Đóng gói»; **thì** mở lại đúng thẻ «Đóng gói» của vụ này.

### Câu chuyện 4 – Bản đồ các nước đặt kế vườn trong cảnh 3D (Ưu tiên: P4)

**Người dùng:** sinh viên chơi bản 3D; giảng viên mở đầu buổi học.

**Hành trình:**
1. Trong cảnh 3D, **cạnh vườn sầu riêng** có một sa bàn bản đồ. Sa bàn gồm:
   - Việt Nam, Trung Quốc, Đài Loan, Nhật Bản, Singapore, châu Âu (ở góc, thu nhỏ);
   - tên các biển: Biển Đông, biển Hoa Đông, Thái Bình Dương…
2. Tuyến từ Việt Nam tới các cửa tô theo vụ:
   - **vàng** là có hàng vụ này, nét dày theo tỷ trọng;
   - **nhạt** là đang khóa;
   - **chấm** là đang hỏi (Singapore, châu Âu).

   Dùng lại dữ liệu và phép tính của `lab/ho-chieu-sau-rieng-atlas.js`.
3. Đổi tỷ trọng hoặc gửi lô thì tuyến đổi ngay.
4. Chạm vào sa bàn thì camera tới gần.

**Vì sao ưu tiên này:**
- Hương yêu cầu trực tiếp.
- Đặt «vườn miền Tây» cạnh «thế giới» trong cùng một khung nhìn, nối SR-2 với cảnh.
- Chỉ ở bản 3D, không đổi luật.

**Cách thử độc lập:** mở bản 3D, bấm «Nhìn vườn» hoặc nhìn toàn cảnh. Có sa bàn cạnh vườn. Chia 50 % Đài Loan thì tuyến Đài Loan vàng.

**Kịch bản nghiệm thu:**
1. **Cho** HTX vụ 1 chưa có mã vùng trồng; **khi** nhìn sa bàn; **thì** tuyến chính ngạch nhạt, giống Atlas trên «Bàn chia kênh».
2. **Cho** tỷ trọng tiểu ngạch 60 %, Đài Loan 40 %; **khi** nhìn sa bàn; **thì** hai tuyến này vàng, tuyến tiểu ngạch dày hơn.
3. **Cho** máy yếu (swiftshader); **khi** tải cảnh; **thì** bản 3D không chậm thêm quá 10 % thời gian khung hình, và không thêm tệp ảnh lớn hơn 60 KB.

### Câu chuyện 5 – Cảnh 3D đổi theo quyết định, nhân vật chuỗi có thoại (Ưu tiên: P5)

**Người dùng:** sinh viên chơi bản 3D nhiều vụ.

**Hành trình:**
1. **Tán vườn** đổi theo `treeHealth`, 5 mức: sum suê, hơi mỏi, mỏi, thưa, trơ. Ép hoa nghịch vụ nhiều thì vườn thưa dần.
2. **Nhà sàn** treo bảng «mã vùng trồng» khi `assets.area`. Nhà đóng gói gắn bảng mã khi `assets.pack`.
3. **Hầm đông** dựng lên khi có `assets.freezer`. Nếu đầu tư ở vụ này thì vụ sau mới dựng.
4. Khi `suspendedUntil ≥ n`: dấu «mã bị tạm dừng», ví dụ băng niêm phong ở cổng cửa khẩu chính ngạch.
5. **Nhân vật chuỗi** đứng ở đúng khâu: thương lái ở bến, người bán ở chợ nổi, người giữ hồ sơ ở nhà đóng gói, Wei Ming Tan ở hub Singapore, Stefan Weber ở cổng châu Âu.
6. Chạm một nhân vật thì hiện **bong bóng thoại 1–3 câu** theo khâu và theo tình hình vụ. Ví dụ, thương lái nói «Hà Khẩu đang siết…» khi có biến cố siết cửa.

**Vì sao ưu tiên này:**
- Phục vụ SR-1 và SR-6: thấy hậu quả tích lũy (vườn kiệt, mã bị dừng) mà không phải đọc số.
- Làm sau cùng vì nặng nhất về đồ họa.

**Cách thử độc lập:** đặt `treeHealth = 20` trong ván lưu thử thì vườn ở mức «thưa». Đặt `assets.freezer = true` thì có hầm đông.

**Kịch bản nghiệm thu:**
1. **Cho** `treeHealth` lần lượt là 95, 75, 55, 35, 15; **khi** tải cảnh; **thì** vườn ở đúng 5 mức tương ứng (đọc qua móc kiểm thử).
2. **Cho** vừa đầu tư hầm đông ở vụ 2; **khi** xem cảnh vụ 2; **thì** chưa có hầm; sang vụ 3 thì có.
3. **Cho** chạm thương lái; **khi** bong bóng hiện; **thì** câu thoại có bản VI/EN, đóng được bằng Esc hoặc chạm ra ngoài.
4. **Cho** `prefers-reduced-motion`; **khi** cảnh đổi; **thì** đổi ngay, không có hoạt cảnh lớn.

### Trường hợp biên

- **Vụ không có biến cố:** phim bỏ khâu biến cố.
- **Ván lưu cũ** (`durian_class_v2`) có kết quả vụ trước khi có mô-đun này: dải, hồ sơ và chip «nhìn lại» tính lại từ `history[]`. Thiếu trường thì ẩn phần đó, không báo lỗi.
- **Đối thủ ảo:** không có phim, không có hồ sơ; chỉ đội người chơi có.
- **Kênh có `qty` < 0,5 tấn:** coi như không đi. Cùng ngưỡng với engine (dòng 307, 353).
- **Bản gọn ở chế độ đội** (5 vai trên 5 máy): phim chỉ chạy ở máy chốt; máy khác thấy màn kết quả và chip «nhìn lại».

## Yêu cầu

### Yêu cầu chức năng

- **FR-001** – Một mô-đun dùng chung mới, `lab/ho-chieu-sau-rieng-chuoi.js` (UMD, `window.DurianChain`), tính từ **một kết quả vụ** và trạng thái:
  - khâu nào có đi;
  - câu «Ai ăn» theo kênh;
  - danh sách khâu phim.

  Không đổi `engine.js`, `data.js`, `core.js`, trừ khi thêm chuỗi nhãn VI/EN. Mọi test engine hiện có đạt nguyên trạng.
- **FR-002** – Có dải hành trình và câu «Ai ăn» ở màn kết quả vụ của cả ba bản, cùng một nội dung.
- **FR-003** – Có dòng «Phương thức thâm nhập» cho từng kênh, kèm đoạn giải thích vì sao cấp phép, nhượng quyền, liên doanh, FDI mới không áp dụng cho trái tươi. Có VI/EN.
- **FR-004** – Hồ sơ thương vụ có 7 nhóm, khoảng 24 khâu; mỗi khâu có Ai / Giấy / Tiền / Rủi ro (Tiền ghi số của vụ khi có); có nhãn Có đi / Bỏ qua, bộ lọc và tóm tắt loại thương vụ. Có ở cả ba bản.
- **FR-005** – Phim chạy vụ: 2D/gọn bằng thẻ chữ, 3D có camera bay. Có nút «Khâu tiếp», «Bỏ qua» và chip «nhìn lại». Phim **không tự chạy**: sinh viên bấm «Khâu tiếp» qua từng khâu, lúc nào cũng có «Bỏ qua» (làm rõ 1). Phim không đổi điểm, nhật ký hay ván lưu.
- **FR-006** – Bản 3D có sa bàn bản đồ cạnh vườn, tô tuyến bằng cùng hàm trạng thái của Atlas. Đây là **sa bàn mới**; «Bàn chia kênh» (phím M) giữ nguyên để chia hàng (làm rõ 2).
- **FR-007** – Bản 3D đổi cảnh theo `treeHealth` (5 mức), `assets.area`, `assets.pack`, `assets.freezer` và `suspendedUntil`. Nhân vật chuỗi có thoại khi chạm, **dùng ảnh sẵn có** trong `assets/hc/cast/` và ảnh CEO đối thủ, không vẽ ảnh mới (làm rõ 4).
- **FR-008** – Mọi chữ mới có VI/EN. Ở 360–390 px không tràn ngang. Nút chạm ≥ 44 px. `html-validate@8.24.1` báo 0 lỗi trên tệp đã đổi. Tôn trọng `prefers-reduced-motion`.
- **FR-009** – Không đổi định dạng nhật ký, CSV kiểm toán, ván lưu `durian_class_v2` và điểm 0–100.

### Thực thể chính

- **Khâu hành trình (stage):** mã, nhãn VI/EN, điều kiện «có đi». Điều kiện là hàm của kết quả vụ: kênh có `qty`, `linked`, `induce`, `roleId`, `assets`.
- **Khâu hồ sơ (dossier step):** nhóm, mã, Ai, Giấy, Tiền, Rủi ro (VI/EN), danh sách kênh áp dụng, nguồn dữ kiện khi có.
- **Khâu phim (film beat):** loại (biến cố, lấy trái, đóng gói, cửa, người ăn, đầu tư), câu kể, số liệu, góc camera của bản 3D.
- **Cảnh trạng thái (scene state):** mức tán vườn, các bảng mã, hầm đông, dấu tạm dừng. Suy từ trạng thái, không lưu thêm.

## Tiêu chí thành công

- **SC-001** – Với 4 doanh nghiệp × 2 hạt giống × 6 vụ, dải hành trình và nhãn Có đi / Bỏ qua khớp 100 % với `byChannel`, `linked`, `induce`, `assets`. Đo bằng test đơn vị trên mô-đun chung.
- **SC-002** – Số tấn trong phim và câu «Ai ăn» khớp `byChannel[].qty`, sai lệch ≤ 0,1 t.
- **SC-003** – Điểm, nhật ký, CSV một ván 6 vụ giống hệt trước và sau khi có tính năng (so từng byte JSON bỏ trường thời gian).
- **SC-004** – Không test Hộ Chiếu Sầu Riêng nào đang có bị hỏng (`test/durian-*.test.js`, `test/ho-chieu-*.test.js`).
- **SC-005** – Bản 3D không tăng quá 120 KB tổng cho cả 5 câu chuyện, và không thêm âm thanh mới.

## Giả định

- Chỉ lấy ý từ bản Grok. Nội dung hồ sơ (Ai / Giấy / Tiền / Rủi ro) em viết lại bằng lời của mình, dựa trên nguồn dữ kiện đã có trong `data.js` (GACC, Nghị định thư 2022, JETRO…). Chỗ nào là minh họa thì ghi rõ «minh họa».
- Không thêm kênh mới vào engine. Singapore và châu Âu vẫn chỉ là điểm «đang hỏi».
- Câu chuyện 4 và 5 chỉ ở bản 3D. Bản 2D và bản gọn không có cảnh 3D.
- Câu chuyện 3 đặt sau đặc tả 014 PR 3 («Lấy trái») là tốt nhất, vì khâu «Lấy trái» của phim dùng đúng chữ của bước đó. Nếu 014 PR 3 chưa gộp, phim tự dùng `linked` và `induce` hiện có.
- Các PR đang chờ gộp cùng sửa bản 3D (#1256, #1258, #1259, #1260; đặc tả 015 #1257). Câu chuyện 4 và 5 bắt đầu sau khi các PR này đã vào main, để khỏi xung đột template.

## Làm rõ

Hương trả lời ngày 30/11/2026, cả bốn câu đều chọn phương án em đề xuất:

| # | Câu hỏi | Hương chọn | Ảnh hưởng |
|---|---|---|---|
| 1 | Phim chạy vụ chạy thế nào | **Bấm «Khâu tiếp» từng khâu**, luôn có «Bỏ qua» | FR-005, câu chuyện 3: không tự chạy; giảng viên dừng giảng được ở từng khâu. |
| 2 | Bản đồ các nước kế vườn và «Bàn chia kênh» | **Sa bàn mới cạnh vườn, giữ Bàn chia kênh** | FR-006, câu chuyện 4: hai nơi dùng chung một phép tô tuyến; không dời chỗ chia hàng. |
| 3 | Cột «Tiền» của hồ sơ thương vụ | **Số của chính vụ này khi có** | FR-004, câu chuyện 2: lấy từ kết quả vụ; khâu không có số thì mô tả ai trả, lúc nào. |
| 4 | Ảnh nhân vật chuỗi | **Dùng ảnh sẵn có đóng vai** | FR-007, câu chuyện 5: không thêm ảnh mới; SC-005 giữ được. |
