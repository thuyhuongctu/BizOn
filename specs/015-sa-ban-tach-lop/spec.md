# Đặc tả tính năng: Hộ Chiếu Sầu Riêng – sa bàn tách lớp, thời tiết theo biến cố, thanh 5 nút

**Nhánh**: `claude/ho-chieu-sa-ban-tach-lop` (thư mục đặc tả `015-sa-ban-tach-lop`)

**Ngày tạo**: 2026-11-30

**Trạng thái**: Đã làm rõ (30/11/2026); có kế hoạch và danh sách việc, chờ Hương duyệt trước khi làm PR 1.

**Đầu vào**: Ngày 30/11/2026 Hương gửi trang «Paper Island» (`hanmmanhcuong.io.vn/dao-giay`). Đó là một mô hình đảo giấy 3D để ngắm, có năm nút ở đáy màn hình kèm phím tắt: Ngày/Đêm, Thời tiết, Trồng cây, Pháo hoa, Tách lớp. Em đề xuất mượn ba ý, Hương chọn cả ba:
1. «Tách lớp» để giảng chuỗi giá trị.
2. Thời tiết trên sa bàn gắn với biến cố của vụ.
3. Thanh 5 nút có phím tắt ở cuối màn hình.

Chỉ mượn ý tương tác. Giữ phong cách đất sét của BizOn, **không chép hình hay mã** của trang kia.

## Hiện trạng (đo ngày 30/11/2026, main ở `1611d6ef`, Playwright 1920×1080 và 390×844)

**Bản 3D (`lab/ho-chieu-sau-rieng-3d.html`, trang x-dc, khoảng 1,4 MB):**
- **Thế giới đi lại được** gồm 8 chặng (`Component.Z8POS`), có trạm cho từng kênh, Văn phòng đội, «Bàn chia kênh».
- **Toàn cảnh (phím V)** có hai thẻ:
  - «🧱 Ảnh sa bàn»: một ảnh đất sét `assets/hc/durian/dao-8-chang.webp`, có 8 ghim chặng bấm để đi tới;
  - «🔄 3D xoay 360°»: camera xoay quanh thế giới.

  Đáy toàn cảnh có 4 thẻ doanh nghiệp (HTX Đắk Lắk, HTX Cai Lậy, Cấp đông Tiền Giang, XNK & Cảng TP.HCM). Chưa có cách nào tách các chặng ra thành tầng.
- **Thời tiết đã gắn một phần với biến cố** (`updateSky`, khoảng dòng 2685):
  - biến cố `rain` → mưa hạt, trời xám, sương dày;
  - `salinity` và `thaidrought` → trời hanh vàng, sông đục;
  - 6 biến cố còn lại (`break`, `fake`, `pest`, `glut`, `residue`) → trời quang;
  - vụ nghịch đổi màu trời; ngày và đêm tự quay vòng 4 phút.

  Chỉ thế giới đi lại thấy thời tiết. Ảnh sa bàn không đổi theo vụ. Thời tiết không phụ thuộc phương án đội chọn. Cây trong thế giới (`trees()`, 110–190 cây) luôn đủ, không thưa đi khi mất mùa.
- **Phím tắt đang dùng:**

  | Phím | Việc |
  |---|---|
  | WASD, mũi tên | Đi |
  | E, Enter | Vào trạm |
  | Tab | Văn phòng đội |
  | M | «Bàn chia kênh» |
  | V | Toàn cảnh |
  | Q | Hỏi Tèo Soi |
  | F | Đội đi cùng |
  | R | Việc của tôi |
  | 1–9 | Chọn câu trong hội thoại |
  | Esc | Đóng |

  Ghi chú phím tắt nằm ở chân ngăn kéo Văn phòng đội: «WASD Đi · E Vào · Tab Quyết định · M Bàn chia kênh · V Toàn cảnh».
- **Đáy màn hình (máy tính ≥ 1180 px, đang trong ván, ngoài toàn cảnh)** đã có «dải 4 chặng» (Vườn · Nhà máy · Cảng & kênh · Bán lẻ & kết quả). Dải này ghi tình trạng mã số, kênh lớn nhất và lãi vụ trước. Bên trái có bản đồ mini, bên phải có ngăn kéo Văn phòng đội.
- **Điện thoại (390 px)** không có dải 4 chặng: có cần điều khiển, nút «Hỏi Tèo Soi», thanh trên cùng gồm VI/EN, Quyết định, Bàn chia kênh và ≡.

**Bản lớp học 2D và bản gọn:** không có sa bàn hay thời tiết. Biến cố chỉ là thẻ chữ. Atlas (đặc tả 014) là hình duy nhất về đường đi của trái.

**Engine** đã có đủ số liệu cho từng tầng của chuỗi: `volume`, `loss`, `sellable`, `byChannel` (tấn, giá, doanh thu, chi phí, trạng thái chặn), `purchase`, `logistics`, `pBlockCN`, `pLossJP`, `treeHealth`, tài sản mã số. Chế độ `expected` dùng cho «Nếu – Thì», tối đa 2 lần mỗi vụ.

## Kịch bản người dùng và kiểm thử *(bắt buộc)*

### Câu chuyện 1 – Tách lớp chuỗi giá trị (Ưu tiên: P1)

**Người dùng:** giảng viên chiếu lên máy chiếu để giảng; sinh viên vai SEC và CEO khi đọc kết quả vụ.

**Hành trình:**
1. Ở toàn cảnh bản 3D, bấm «Tách lớp» (hoặc phím tắt). Sa bàn tách thành 5 tầng đất sét xếp chồng, lệch nhau như bản vẽ tách lớp: **Vườn → Đóng gói → Kho lạnh → Cửa khẩu & cảng → Thị trường**.
2. Mỗi tầng có nhãn và 2–3 con số của vụ đang chơi. Ví dụ:
   - Vườn: sản lượng, tỷ lệ vùng có mã, sức vườn;
   - Đóng gói: hao hụt, lượng bán được, mã đóng gói;
   - Kho lạnh: hàng đông lạnh, hầm đông;
   - Cửa khẩu & cảng: tấn qua từng cửa, cửa khóa, hạn mức; sau khi chốt thêm lô bị chặn hay bị hủy;
   - Thị trường: phần về nội địa; sau khi chốt thêm doanh thu theo kênh.

   Trước khi chốt vụ không hiện giá, doanh thu, lãi hay xác suất bị chặn (FR-003).
3. Tầng nào là «nút thắt» vụ này (thiếu mã, vượt hạn mức, bị chặn) thì viền đỏ, kèm một dòng giải thích.
4. Bấm lại thì ghép lớp. Bấm một tầng thì đi tới chặng tương ứng trong thế giới 3D.

**Vì sao ưu tiên này:** Biến cảnh đẹp thành công cụ giảng bài. Sinh viên thấy giá trị và rủi ro nằm ở tầng nào của chuỗi, phục vụ **SR-2** (so sánh kênh) và **SR-6** (nâng cấp chuỗi giá trị).

**Cách thử độc lập:**
- Mở ván cơ sở đóng gói, vụ 1, toàn cảnh, bấm «Tách lớp».
- Thấy 5 tầng, số ở tầng Cửa khẩu & cảng khớp `byChannel`.
- Tầng Đóng gói báo «chưa có mã đóng gói» là nút thắt của chính ngạch.

**Kịch bản nghiệm thu:**
1. **Cho** đang ở toàn cảnh; **khi** bấm «Tách lớp»; **thì** hiện 5 tầng theo đúng thứ tự chuỗi, có hoạt cảnh tách ≤ 0,8 giây; nếu `prefers-reduced-motion` thì hiện ngay.
2. **Cho** vụ 1 đã chốt; **khi** xem tầng Cửa khẩu & cảng; **thì** số tấn từng cửa trùng `history[0].byChannel`, sai lệch do làm tròn ≤ 0,1 t.
3. **Cho** chưa có mã vùng trồng; **khi** xem tầng Vườn; **thì** tầng có viền nút thắt và dòng «chưa có mã vùng trồng: chính ngạch đóng».
4. **Cho** đang tách lớp; **khi** bấm tầng Kho lạnh; **thì** camera tới chặng IQF và đóng toàn cảnh.
5. **Cho** màn hình 390 px; **khi** tách lớp; **thì** 5 tầng xếp dọc, chữ ≥ 12 px, không tràn ngang.
6. **Cho** giao diện tiếng Anh; **khi** tách lớp; **thì** mọi nhãn bằng tiếng Anh.

### Câu chuyện 2 – Thời tiết và vườn theo biến cố của vụ (Ưu tiên: P2)

**Người dùng:** sinh viên đang chơi bản 3D; giảng viên dẫn chuyện trên máy chiếu.

**Hành trình:** Đầu vụ, nhìn sa bàn và thế giới là đoán được vụ này khó ở đâu, trước khi đọc thẻ biến cố.

| Biến cố | Trên sa bàn và thế giới |
|---|---|
| `rain` | Mưa (đã có) |
| `salinity`, `thaidrought` | Hanh khô, sông đục (đã có) |
| `pest` | Đốm rệp trên nhà đóng gói |
| `glut` | Xe xếp hàng dài ở cửa khẩu |
| `residue` | Biển cảnh báo ở phòng kiểm nghiệm |
| `break`, `fake` | Không có hiệu ứng thời tiết; trời quang |

- **Vườn thưa khi mất mùa:** sản lượng vụ (theo engine) thấp hơn mức thường thì một phần cây và trái trên đồi vườn ẩn đi theo tỷ lệ. Ví dụ HTX để vườn nghỉ vụ nghịch, hoặc biến cố làm giảm sản lượng.
- **Một ô «Thời tiết vụ này»** giải thích bằng một câu vì sao trời như vậy và nối tới thẻ biến cố.

**Vì sao ưu tiên này:** Biến cố đang chỉ là chữ. Thấy bằng mắt giúp sinh viên nhớ mối nối «thời tiết → sản lượng → giá», phục vụ **SR-3**.

**Cách thử độc lập:** Đặt vụ có biến cố `glut`, thấy xe xếp hàng ở cửa khẩu. Đặt HTX vụ nghịch không xử lý ra hoa, thấy đồi vườn thưa.

**Kịch bản nghiệm thu:**
1. **Cho** vụ có biến cố `rain`; **khi** mở toàn cảnh ảnh sa bàn; **thì** ảnh có lớp mưa phủ, và ô «Thời tiết vụ này» ghi «Mưa trái mùa».
2. **Cho** vụ có `glut`; **khi** đi tới cửa khẩu; **thì** thấy hàng xe chờ; vụ sau không có `glut` thì hàng xe biến mất.
3. **Cho** HTX, vụ nghịch, không xử lý ra hoa (sản lượng 35 %); **khi** nhìn đồi vườn; **thì** số cây có trái giảm theo tỷ lệ sản lượng, ít nhất còn 30 %.
4. **Cho** máy yếu (`low`) hoặc `prefers-reduced-motion`; **khi** có mưa; **thì** hạt mưa giảm hoặc thay bằng lớp màu tĩnh; khung hình không tụt dưới mức hiện nay.

### Câu chuyện 3 – Thanh 5 nút có phím tắt ở đáy màn hình (Ưu tiên: P3)

**Người dùng:** giảng viên điều khiển trên máy chiếu; sinh viên dùng bàn phím.

**Hành trình:** Một thanh gọn ở đáy màn hình máy tính có 5 nút, mỗi nút ghi phím tắt (Hương duyệt 30/11/2026):

| Nút | Phím |
|---|---|
| Toàn cảnh | V |
| Tách lớp | L |
| Thời tiết vụ | T |
| Bàn chia kênh | M |
| Văn phòng đội | Tab |

Nút đang bật có màu nổi. Thanh không che dải 4 chặng hay ngăn kéo Văn phòng đội.

**Vì sao ưu tiên này:** Gom các lệnh đang rải rác: phím chỉ ghi ở chân ngăn kéo, nút Toàn cảnh nằm trong «⋯ Thêm». Trên máy chiếu, giảng viên bấm một chỗ là đủ.

**Cách thử độc lập:** Bấm từng nút và từng phím, thấy cùng một kết quả. Ở 1280 và 1920 px không chồng lên phần khác.

**Kịch bản nghiệm thu:**
1. **Cho** máy tính 1280 px đang trong ván; **khi** nhìn đáy màn hình; **thì** thấy thanh 5 nút; mỗi nút cao ≥ 44 px và ghi phím tắt.
2. **Cho** đang gõ trong ô nhập (phiếu, nhật ký); **khi** gõ L hoặc T; **thì** không kích hoạt nút.
3. **Cho** điện thoại 390 px; **khi** mở trang; **thì** không có thanh (không che cần điều khiển); 5 lệnh nằm trong menu ≡.
4. **Cho** bàn phím; **khi** Tab tới thanh; **thì** mỗi nút có tiêu điểm thấy được, Enter kích hoạt.

### Trường hợp biên

- **Chưa vào ván** (chọn vai, đội): Tách lớp hiện chuỗi trống với chữ «Chốt vụ 1 để thấy số liệu».
- **Sau vụ 6 (tổng kết):** Tách lớp hiện số **cộng dồn 6 vụ** (sản lượng, tấn qua từng cửa, doanh thu). Tầng nút thắt là tầng làm mất nhiều tiền nhất trong 6 vụ (hàng bị chặn, bị hủy, vượt hạn mức về nội địa).
- **Biến cố không có trong bảng** (biến cố mới thêm sau): trời quang, không lỗi.
- **Trình duyệt không có WebGL** (bản 3D đã có màn báo): Tách lớp là HTML nên vẫn dùng được ở bản 2D và bản gọn.
- **Đang ở chế độ «Chia chi tiết»** (đặc tả 014): Tách lớp đọc `alloc` như thường.

## Yêu cầu

### Yêu cầu chức năng

- **FR-001** – «Tách lớp» gồm 5 tầng theo thứ tự chuỗi:
  - Vườn: sản lượng, nguồn có mã, sức vườn;
  - Đóng gói: hao hụt, bán được, mã đóng gói, truy xuất;
  - Kho lạnh: hàng đông lạnh, hầm đông;
  - Cửa khẩu & cảng: tấn và trạng thái từng cửa xuất khẩu, hạn mức; sau khi chốt: lô bị chặn, bị hủy;
  - Thị trường: phần nội địa; sau khi chốt: doanh thu, giá theo kênh.

  Số lấy từ engine, không tính lại luật.
- **FR-002** – Tầng là nút thắt (thiếu điều kiện, vượt hạn mức, bị chặn, bị hủy) có viền đỏ và một dòng lý do. Lý do khóa dùng lại `DurianAtlas.lockReason` (đặc tả 014).
- **FR-003** – Số liệu theo thời điểm (Hương duyệt 30/11/2026):
  - **đang quyết định:** chỉ số lượng và điều kiện của vụ đang chơi (tấn dự kiến qua từng tầng, mã, hạn mức, cửa khóa), **không** hiện giá, doanh thu, lãi hay xác suất bị chặn, để giữ giới hạn «Nếu – Thì» 2 lần;
  - **sau khi chốt** (thẻ kết quả, toàn cảnh trước khi sang vụ sau): đủ kết quả thật của vụ vừa chốt;
  - **sau vụ 6:** cộng dồn 6 vụ.
- **FR-004** – Thời tiết và cảnh theo biến cố như bảng ở câu chuyện 2. Thấy ở thế giới 3D, ở ảnh sa bàn (lớp phủ) và ở tầng Vườn khi tách lớp. Không đổi engine.
- **FR-005** – Vườn thưa: tỷ lệ cây có trái trên đồi vườn = sản lượng dự kiến của vụ / sản lượng thường của doanh nghiệp, giới hạn trong [0,3; 1].
- **FR-006** – Thanh 5 nút ở đáy màn hình máy tính: Toàn cảnh (V), Tách lớp (L), Thời tiết vụ (T), Bàn chia kênh (M), Văn phòng đội (Tab). Không trùng phím đang dùng (WASD, E, Q, F, R, 1–9, Esc). Phím mới không chạy khi đang gõ trong ô nhập hay đang hội thoại. Điện thoại không có thanh; 5 lệnh nằm trong menu ≡. Thanh thay cho dòng ghi chú phím tắt ở chân ngăn kéo Văn phòng đội.
- **FR-007** – Mọi chữ mới có VI/EN. Ở 360–390 px không tràn ngang. Nút chạm ≥ 44 px. Tôn trọng `prefers-reduced-motion`. `html-validate@8.24.1` 0 lỗi trên tệp đã đổi.
- **FR-008** – Không đổi engine, dữ liệu luật, nhật ký, CSV, ván lưu (`durian_class_v2`, `save_v1` của bản 3D) và điểm tổng.
- **FR-009** – Hình mới vẽ theo phong cách đất sét của BizOn: khối bo tròn, màu ấm. Dùng tài sản có sẵn hoặc vẽ bằng Three.js và CSS. Không dùng hình hay mã của trang Paper Island.
- **FR-010** – Bản 3D tăng không quá 60 KB sau khi đóng gói (không kể ảnh mới lưu ngoài bundle).

### Thực thể chính

- **Tầng chuỗi:** mã tầng (`vuon`, `donggoi`, `kholanh`, `cuakhau`, `thitruong`), nhãn VI/EN, danh sách số liệu `{nhãn, giá trị, đơn vị}`, cờ nút thắt và lý do, chặng 3D tương ứng (`goZone`).
- **Cảnh vụ:** mã biến cố → `{thời tiết, hiệu ứng cảnh, câu giải thích VI/EN}`; tỷ lệ vườn.

## Tiêu chí thành công

- **SC-001** – Ở 5 vụ mẫu (4 doanh nghiệp, có vụ chặn hàng, vượt hạn mức, thiếu mã), số trên các tầng trùng engine (sai lệch do làm tròn ≤ 0,1 t hoặc ≤ 0,01 tỷ) và đúng tầng nút thắt.
- **SC-002** – Trên máy chiếu 1920×1080, một người đứng cách 4 m đọc được nhãn tầng (chữ ≥ 18 px khi toàn màn hình).
- **SC-003** – Mỗi biến cố trong bảng có hiệu ứng phân biệt được trên ảnh chụp, kiểm bằng so ảnh Playwright ở cùng góc camera.
- **SC-004** – Thanh 5 nút: mọi lệnh làm được bằng một lần bấm hoặc một phím; Playwright không thấy phần tử nào chồng lên nhau ở 1280, 1440, 1920 px.
- **SC-005** – Khung hình bản 3D ở chế độ phần mềm (swiftshader, như CI) không giảm quá 10 % so với trước, đo cùng kịch bản.

## Giả định

- Tách lớp là lớp HTML/CSS 3D đặt trên toàn cảnh, không tách các khối Three.js của thế giới. Lý do: các khối không được nhóm theo chặng, và cách HTML dùng lại được ở bản 2D và bản gọn.
- Bản 2D và bản gọn có «Tách lớp» như một khối HTML ở thẻ kết quả vụ (dùng chung mô-đun), không có ở bước quyết định. Thời tiết và thanh 5 nút chỉ có ở bản 3D (Hương duyệt 30/11/2026).
- Ngày và đêm vẫn tự quay vòng như hiện nay, không thành nút; «Pháo hoa» và «Trồng cây» của trang kia không hợp việc học nên không làm.
- Phím L (Lớp) và T (Thời tiết) hiện chưa dùng.

## Làm rõ

Hỏi một lượt 4 câu, Hương trả lời ngày 30/11/2026, chọn cả 4 phương án đề xuất:

| # | Câu hỏi | Trả lời | Sửa ở |
|---|---|---|---|
| 1 | Trước khi chốt vụ, tầng hiện số gì? | **Lượng trước, lãi sau**: đang quyết định chỉ hiện tấn, mã, hạn mức, cửa khóa; chốt xong mới hiện doanh thu, lãi thật | FR-003 |
| 2 | Tách lớp đặt ở đâu? | **Bản 3D (toàn cảnh) + thẻ kết quả vụ của bản 2D và bản gọn**; thời tiết và thanh 5 nút chỉ ở 3D | Giả định, câu chuyện 1 |
| 3 | Thanh 5 nút gồm gì? | **Toàn cảnh (V) · Tách lớp (L) · Thời tiết vụ (T) · Bàn chia kênh (M) · Văn phòng đội (Tab)**; chỉ máy tính, điện thoại để 5 lệnh trong menu ≡ | Câu chuyện 3, FR-006 |
| 4 | Sau vụ 6 hiện số nào? | **Cộng dồn 6 vụ**; tầng nút thắt là tầng làm mất nhiều tiền nhất | Trường hợp biên, FR-003 |
