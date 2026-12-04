# Đặc tả tính năng: Địa cầu giao thương và sa bàn «Sông ra biển» 3D cho hero trang chủ bizonland.com, giữ ba nhân vật

**Nhánh**: `claude/trang-chu-dong-3d`

**Ngày tạo**: 04/12/2026

**Trạng thái**: Bản nháp, đã làm rõ, chờ chị duyệt

**Đầu vào**: Chị nhắn ngày 04/12/2026: «Thêm các chi tiết động 3d cho trang chủ bizonland hiện đại, đột phá như bên jemappellehuong.com». Sau đó chị hỏi thêm: «Có thể thiết kế trang chủ có bến bizon3d chìm? Nhân vật đi lại?»

**Hướng thiết kế đã duyệt.**
- Em dựng ba bản demo chạy thật trong `demo/index.html?huong=a|b|c`; ảnh chụp nằm ở `demo/ba-huong.png`:
  - A «Sông ra biển»: sa bàn đồng bằng;
  - B «Địa cầu giao thương»: quả cầu hạt, giống jemappellehuong.com;
  - C «Đảo đội ngũ»: đảo nổi có 5 vai C-suite và 4 ngôi nhà game.
- Ngày 04/12/2026, chị chọn **A**, **chỉ trên máy tính**, và **bấm vào chi tiết thì mở game** (xem mục «Làm rõ»).
- Cùng ngày, sau khi xem ảnh, chị nhắn: «Tôi thấy a và b ổn. Cần giữ lumina, tuphan và tèo soi như ban đầu và thêm chi tiết động».
- Em làm bản ghép thử trên trang chủ thật, ảnh ở `demo/ket-hop.png`, mã ở `demo/ket-hop.js`:
  - Lumina, thầy Tu Phan, Tèo Soi, tem «Vietnam» và cuốn hộ chiếu giữ nguyên ảnh và chỗ đứng như hiện nay;
  - **B**: địa cầu giao thương thay chỗ mặt trời trống đồng phía sau hai người, cùng tâm, cùng cỡ;
  - **A**: sa bàn sông ra biển thay bệ tròn dưới chân, có ghe chạy theo sông, cảng, cẩu, tàu.
- Đây là hướng làm từ đây.

## Hiện trạng (đo ngày 04/12/2026, main ở `8c0fe3ca`)

**Trang chủ BizOn.**
- `index.html` dài 650 dòng, 89 KB, trùng từng byte với `academia3d-v2.html`. Có 7 test kiểm điều này, trong đó có `test/gon-trang-chu.test.js:13`.
- Hero `.hp-hero` có cột chữ (H1, ba cửa vào theo vai, nút phim và bài hát) và sân khấu `.hp-stage` vẽ bằng ảnh và CSS: chị Hương, thầy Tú, Tèo Soi (tờ sprite qua `js/tranh-dong-2d.js`), tem hộ chiếu, mặt trời trống đồng. Dưới hero là dải sông `.hp-river` với sóng CSS và ghe chở nông sản.
- Chuyển động hiện có chỉ là CSS:
  - các keyframe `bzFloat`, `bzBob`, `bzRock`, `bzSpin`, `bzWave`, `bzWaveR`, `bzDrift`;
  - nhấc thẻ khi rê chuột;
  - nhịp sóng của nút bài hát.
- Có quy tắc chung `*{animation:none!important}` khi `prefers-reduced-motion: reduce`.
- Không có WebGL hay three.js trên trang chủ.
- Ràng buộc của `test/gon-trang-chu.test.js`:
  - chữ ≥ 13 px ở 360, 390 và 1 280 px;
  - trang cao ≤ 24 màn ở 360 px;
  - không tràn ngang, không lỗi JS.
- Ngân sách trong `docs/design/BIZON_ACADEMIA_3D_SPEC.md:55-63`:
  - LCP < 2,5 s, CLS < 0,1, INP < 200 ms;
  - hero < 1,5 MB, lượt tải đầu trang chủ < 3 MB;
  - 3D và video tải lười;
  - tắt hiệu ứng theo con trỏ trên màn cảm ứng.

**three.js có sẵn trong kho.**
- Bản chuẩn là r184 `js/vendor/three.module.min.js` + `three.core.min.js`, được giữ đúng một bản bởi `test/three-mot-ban.test.js`.
- Dung lượng 365 KB + 384 KB, tức khoảng 87 KB + 101 KB sau gzip.
- Không cần tải thư viện mới.

**Mẫu tham chiếu: jemappellehuong.com.** Địa cầu dữ liệu ở `assets/js/dia-cau-3d.js` dùng những cách sau, và trang BizOn sẽ dùng lại đúng các cách ấy:
- chỉ hiện ở màn ≥ 1 024 px;
- bỏ qua khi máy bật Tiết kiệm dữ liệu, mạng 2G/3G hoặc không có WebGL;
- chỉ tải three.js sau sự kiện `load` và `requestIdleCallback` (chờ tối đa 2,5 s);
- khi giảm chuyển động: không tự xoay, không chạy hạt;
- giới hạn mật độ điểm ảnh ≤ 2;
- ngừng vẽ khi khuất màn hình hoặc khi tab ẩn;
- đổi màu theo biến CSS và theo dõi `data-theme`, `data-bang-mau`, `lang`.

## Câu chuyện người dùng

### Câu chuyện 1: Sân khấu hero sống động mà vẫn giữ ba nhân vật (P1)

Một khách (sinh viên, giảng viên, lãnh đạo khoa) mở trang chủ trên máy tính và thấy sân khấu hero quen thuộc: Lumina, thầy Tu Phan, Tèo Soi. Có hai thay đổi:
- Phía sau hai người, mặt trời trống đồng thành **địa cầu giao thương** quay chậm. Các tuyến cam chạy từ Cần Thơ tới 7 thị trường Go Global (Singapore, Tokyo, Seoul, Berlin, New York, Dubai, Nairobi), có chấm hàng chạy dọc tuyến.
- Dưới chân, bệ tròn thành **sa bàn sông ra biển**: vườn, sông có ghe chở trái, cảng có container và cẩu, tàu ra biển. Sa bàn nghiêng nhẹ theo con trỏ.

Cảnh kể đúng câu «từ Việt Nam ra thế giới» của tiêu đề.

**Vì sao P1**: đây là điều chị yêu cầu, và tự nó đã là một phần dùng được.

**Cách thử độc lập**: mở `index.html` ở 1 440 px, chờ trang tải xong. Ba nhân vật vẫn ở chỗ cũ, địa cầu quay, ghe chạy. Ở 390 px không có canvas, không tải three.js.

**Kịch bản nghiệm thu**:
1. **Cho** máy tính 1 440 px có WebGL, **khi** trang tải xong và trình duyệt rảnh, **thì**:
   - địa cầu và sa bàn hiện dần;
   - mặt trời trống đồng và bệ tròn cũ ẩn đi;
   - ảnh ba nhân vật, tem và hộ chiếu không đổi chỗ, không đổi cỡ, vẫn nằm trên cảnh 3D.
2. **Cho** màn < 1 024 px, hoặc Tiết kiệm dữ liệu, mạng 2G/3G, không có WebGL, **khi** mở trang, **thì** không tải three.js và sân khấu giữ nguyên như hiện nay.
3. **Cho** `prefers-reduced-motion: reduce`, **khi** mở trang trên máy tính, **thì** không tải cảnh 3D, sân khấu đứng yên như hiện nay.
4. **Cho** cảnh đang chạy, **khi** cuộn qua khỏi hero hoặc chuyển tab, **thì** ngừng vẽ; quay lại thì vẽ tiếp.
5. **Cho** giao diện Aqua, Đất sét, sáng hay tối, **khi** đổi giao diện hoặc chế độ, **thì** màu cảnh đổi theo mà không cần tải lại trang.
6. **Cho** lượt tải đầu, **thì**:
   - LCP và CLS ở 1 440 px không kém bản trước quá 5 % (đo bằng Playwright);
   - không có tác vụ dài quá 300 ms lúc dựng cảnh;
   - không làm xê dịch bố cục (CLS từ cảnh = 0).

---

### Câu chuyện 2: Bấm vào chi tiết để vào game (P2)

Khách bấm vào một nơi trên cảnh. Nhãn nhỏ hiện khi rê chuột; nhãn là liên kết thật, dùng được bằng bàn phím và trình đọc màn hình. Các nút chữ hiện có ở hero không đổi.

| Nơi trên cảnh | Mở trang |
|---|---|
| Vườn trên sa bàn | `lab/ho-chieu-sau-rieng.html` |
| Bến sông trên sa bàn | `ben-phu-sa.html` (miễn phí) |
| Cảng Cái Mép trên sa bàn | `BizOn Game 3D.html` (Bật Nghiệp 3D có Cảng Cái Mép) |
| Địa cầu | `global.html` (Go Global, 7 thị trường) |

**Vì sao P2**: biến cảnh đẹp thành lối vào. Phụ thuộc câu chuyện 1.

**Cách thử độc lập**: Tab qua 4 nhãn, Enter mở đúng trang. Bấm chuột vào cảng hay địa cầu cũng mở đúng trang.

**Kịch bản nghiệm thu**:
1. **Cho** cảnh hiện, **khi** rê chuột vào cảng, **thì** cảng nhô lên nhẹ, con trỏ thành bàn tay, nhãn «Cảng Cái Mép» hiện.
2. **Cho** bàn phím, **khi** Tab tới nhãn «Bến Phù Sa» và Enter, **thì** mở `ben-phu-sa.html`.
3. **Cho** tiếng Anh, **thì** nhãn đọc «Durian orchard», «Phù Sa Wharf», «Cái Mép Port», «Go Global: 7 markets».
4. **Cho** con trỏ đứng trên ảnh nhân vật, **thì** không mở gì; nhân vật không chặn việc bấm vào cảnh ở chỗ trống.

---

### Câu chuyện 3: Nhân vật và cảnh có thêm chi tiết động (P3)

Thêm các chi tiết sau:
- **Theo chuột:** ba nhân vật, tem và hộ chiếu dịch rất nhẹ theo con trỏ, mỗi lớp một độ sâu. Địa cầu ở xa nên dịch ít, nhân vật ở gần nên dịch nhiều hơn, tạo cảm giác chiều sâu. Màn cảm ứng không có hiệu ứng này.
- **Nhân vật:**
  - Lumina và thầy Tu Phan đung đưa rất nhẹ, theo quy tắc «cố vấn không nhún nhảy» của skill nhân vật;
  - Tèo Soi giữ tờ tranh động đang có, thêm cái vỗ cánh nhẹ khi rê chuột vào Tèo.
- **Cảnh:**
  - cẩu cảng nâng hạ container;
  - tàu rời cảng ra biển rồi quay lại;
  - ở chế độ tối có đèn cảng, đèn ghe và các thành phố trên địa cầu sáng lên.

**Vì sao P3**: làm sân khấu «đột phá» hơn nhưng vẫn giữ nhân vật. Không bắt buộc cho P1, P2.

**Kịch bản nghiệm thu**:
1. **Cho** máy tính có chuột, **khi** rê từ trái sang phải, **thì** nhân vật dịch ≤ 12 px, địa cầu ≤ 4 px, không tràn khỏi khung.
2. **Cho** chế độ tối, **thì** cảng, ghe và các thành phố trên địa cầu có đèn ấm.
3. **Cho** giảm chuyển động, **thì** không có hiệu ứng theo chuột, không có đung đưa (như hiện nay).

### Câu chuyện 4: Dải «Bến BizOn 3D» chìm dưới hero, đội C-suite tự dạo (P2)

Ngay dưới hero là một dải rộng hết bề ngang màn hình. Trong dải, Bến BizOn 3D chạy làm nền với máy quay lướt chậm quanh bến: ghe chợ nổi, trụ sở, con tàu, vườn sầu riêng. Năm vai C-suite (CEO Minh Long, CFO Thu Hà, CMO Mạnh Chi, COO Bảo Ngọc, Thư ký Gia Hân):
- tự đi dạo giữa các điểm;
- đôi lúc dừng lại đứng cạnh nhau như đang trao đổi.

Lumina và thầy Tu Phan đứng ở sân bến như trong game. Trên dải có một dòng chữ ngắn và nút «Vào Bến BizOn 3D» (mở `hub-3d.html`).

**Vì sao P2**: đưa thế giới 3D có sẵn của BizOn ra trang chủ, cho khách thấy nhân vật đi lại thật trước khi vào chơi. Không phụ thuộc câu chuyện 1–3.

**Cách thử độc lập**: mở trang chủ ở 1 440 px, cuộn xuống dưới hero. Dải bắt đầu tải khi sắp vào tầm nhìn; năm vai đi lại; bấm nút thì mở Bến BizOn 3D.

**Kịch bản nghiệm thu**:
1. **Cho** máy tính ≥ 1 024 px có WebGL, **khi** cuộn tới gần dải, **thì** cảnh tải lười, hiện dần và không làm xê dịch bố cục (dải giữ sẵn chiều cao, có ảnh tĩnh làm nền chờ).
2. **Cho** cảnh đang chạy, **thì**:
   - năm vai đi bằng tranh động đúng hướng (trước, ngang, sau) theo góc nhìn;
   - tốc độ 1,15 đơn vị/giây, khớp bước chân (skill `nhan-vat-di-chuyen`);
   - không đi xuyên vật, không rơi khỏi bến;
   - Lumina và thầy Tu Phan đứng yên, có bóng dưới chân.
3. **Cho** màn < 1 024 px, giảm chuyển động, Tiết kiệm dữ liệu hay 2G/3G, **thì** dải chỉ hiện ảnh tĩnh của bến và nút «Vào Bến BizOn 3D», không tải three.js.
4. **Cho** cảnh khuất màn hình hoặc tab ẩn, **thì** ngừng vẽ.
5. **Cho** cảnh nền, **thì** không có bảng nhiệm vụ, nút điều khiển hay âm thanh; khách không điều khiển nhân vật được. Bấm vào dải chỉ mở game qua nút.

## Yêu cầu

- **FR-001** Sa bàn chỉ dựng ở màn ≥ 1 024 px, có WebGL, không bật Tiết kiệm dữ liệu, mạng không phải 2G/3G, và không giảm chuyển động.
- **FR-002** three.js (r184 có sẵn) và mã cảnh chỉ tải sau `load` cộng `requestIdleCallback` (chờ tối đa 2,5 s). Không chặn LCP.
- **FR-003** Mật độ điểm ảnh ≤ 2. Ngừng vẽ khi khuất màn hình hoặc tab ẩn.
- **FR-004** Màu lấy từ biến CSS `--clay-*`. Đổi theo `data-theme`, `data-bang-mau` và `prefers-color-scheme` không cần tải lại.
- **FR-005** Ảnh trên sân khấu (Lumina, thầy Tu Phan, Tèo Soi, tem, hộ chiếu) giữ nguyên chỗ, cỡ và thứ tự, nằm trên canvas. Chỉ `.hp-sun` và `.hp-base` ẩn, và chỉ khi cảnh đã vẽ khung đầu. Màn hẹp, giảm chuyển động hay lỗi WebGL thì sân khấu y như hiện nay.
- **FR-006** Nhãn là `<a>` thật, song ngữ qua `data-en`, có `aria-label` mô tả. Canvas có `aria-hidden="true"`.
- **FR-007** `index.html` và `academia3d-v2.html` trùng byte. Không tràn ngang ở 360–390 px. `html-validate` 0 lỗi. Nâng `CACHE` trong `sw.js`.
- **FR-008** Không đổi tên, xóa hay ghi đè ảnh, video, mô hình nào. Mô hình dựng bằng hình khối three.js, không thêm tệp `.glb`.
- **FR-009** Bến chìm dùng lại chính cảnh của `hub-3d.html` qua chế độ nền `hub-3d.html?nen=1`, nhúng bằng `<iframe>` tải lười:
  - không chọn vai, không có giao diện điều khiển, không âm thanh;
  - máy quay tự lướt; năm vai tự đi theo các chặng định sẵn.
  
  Chế độ chơi thường của Bến BizOn 3D không đổi.
- **FR-010** Ảnh tĩnh chờ của dải là tệp mới chụp từ cảnh (`assets/covers/ben-bizon-nen-v1.webp`), ≤ 120 KB.

## Tiêu chí thành công

- **SC-001** Ở 1 440 px, sa bàn hiện trong ≤ 3 s sau `load` trên máy thử. Ở 390 px không có yêu cầu mạng nào tới `three.*.js`.
- **SC-002** LCP và CLS không kém bản trước quá 5 %. Không có tác vụ dài > 300 ms lúc dựng.
- **SC-003** Bốn nhãn mở đúng trang bằng chuột và bàn phím, cả VI lẫn EN.
- **SC-005** Ảnh ba nhân vật có cùng vị trí và kích thước (± 1 px) trước và sau khi cảnh 3D bật.
- **SC-004** Bốn tổ hợp Aqua/Đất sét × sáng/tối: nhãn đạt tương phản ≥ 4,5:1.

## Làm rõ

Chị trả lời ngày 04/12/2026:

| # | Câu hỏi | Chị chọn | Ảnh hưởng tới yêu cầu |
|---|---|---|---|
| 1 | Hướng 3D cho hero | **A Sông ra biển** | Câu chuyện 1–3 dựa trên sa bàn đồng bằng. |
| 2 | Hiển thị trên điện thoại | **Chỉ máy tính** | FR-001: màn < 1 024 px giữ sân khấu ảnh cũ, không tải three.js. |
| 3 | Bấm vào chi tiết | **Có, mở game** | Câu chuyện 2, FR-006. |
| 6 | Dải Bến BizOn làm trang chủ dài thêm khoảng nửa màn (6,55 / 12,4 màn, vượt giới hạn 6 / 12 của đặc tả 017) | **Nâng giới hạn** | `test/trang-chu-8-khoi.test.js`: 6,6 màn (1 440 px), 12,6 màn (390 px VI), 13 màn (390 px EN). |
| 5 | Đặt «Bến BizOn 3D chìm», nhân vật đi lại | **Dải riêng dưới hero; đội C-suite tự dạo** | Câu chuyện 4, FR-009, FR-010. |
| 4 | Sau khi xem ảnh: «a và b ổn, giữ Lumina, Tu Phan, Tèo Soi như ban đầu, thêm chi tiết động» | **Ghép A + B, giữ ba nhân vật** | B thay mặt trời trống đồng, A thay bệ tròn; ảnh nhân vật giữ nguyên (FR-005); câu chuyện 3 thêm chi tiết động cho nhân vật. |

## Giả định

- Cảnh dựng bằng hình khối three.js, phong cách đất sét bo tròn như demo, không thêm mô hình tải về. Mã cảnh ước khoảng 15–20 KB.
- «Cảng Cái Mép» dẫn tới Bật Nghiệp 3D vì khu cảng nằm trong game này (thẻ «Từ miền Tây ra Cái Mép», #1304). Các game ngoài Gói Khám phá vẫn cần mã lớp như hiện nay.
- Cảnh 3D không thay dải sông `.hp-river` ở dưới hero; dải này giữ nguyên.
- Địa cầu giữ tông vàng nghệ của mặt trời trống đồng cũ, chấm đất liền màu nghệ đậm, tuyến màu xanh mòng két, hàng chạy màu cam.

## Ngoài phạm vi

- 3D ở các khối khác của trang chủ, ví dụ khối Trò chơi (hướng C «Đảo đội ngũ» đã có demo).
- 3D trên điện thoại.
