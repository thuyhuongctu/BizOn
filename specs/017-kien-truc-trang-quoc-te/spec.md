# Đặc tả tính năng: Kiến trúc thông tin bizonland.com theo chuẩn website quốc tế (menu theo nhóm, trang chủ dẫn dắt, trang thiếu, chân trang chuẩn)

**Nhánh**: `claude/kien-truc-trang-quoc-te`

**Ngày tạo**: 02/12/2026

**Trạng thái**: Bản nháp, chờ chị duyệt

**Đầu vào**: Chị gửi bài «Cấu trúc chuẩn của một website bán hàng và cách làm nội dung các trang hấp dẫn» (Zozo, 17/05/2024) và nhờ «thiết kế lại bố cục trang của bizonland.com sao cho chuẩn khoa học và logic của một trang web quốc tế».

**Khung tham chiếu.** Bài Zozo chia một website thành:
- **Header:** logo, menu chính, liên kết quan trọng.
- **Trang chủ.**
- **Trang chính:** Sản phẩm/Dịch vụ, Tin tức, Giới thiệu, Liên hệ, FAQ.
- **Trang con.**
- **Footer:** Điều khoản, Chính sách bảo mật, mạng xã hội.

Đặc tả này áp khung đó vào bối cảnh BizOn: nền tảng học kinh doanh bằng mô phỏng, song ngữ, có ba nhóm khách chính là sinh viên, giảng viên, và trường hay đối tác. Đây cũng là cách các nền tảng mô phỏng kinh doanh quốc tế thường làm: menu chia theo «Sản phẩm / Giải pháp theo đối tượng / Nghiên cứu / Tài nguyên / Giới thiệu», cộng một nút hành động chính.

## Hiện trạng (đo ngày 02/12/2026, main ở `042ddb91`)

**Số trang.** Thư mục gốc có 101 tệp HTML, `lab/` có 14, `sitemap.xml` có 59 địa chỉ.

**Menu chính** (`js/bizon-clay-nav.js`) là một hàng phẳng 10 mục: Trang chủ, Vũ trụ, Trò chơi, Hành trình, Giảng viên, Lớp học, Học thuật, Bằng chứng, Pilot, Đội ngũ. Nút hành động là «Bắt đầu», dẫn tới `ben-phu-sa.html`. Menu đang trộn ba kiểu tiêu chí:
- **Loại nội dung:** Trò chơi, Bằng chứng, Học thuật.
- **Đối tượng:** Giảng viên, Lớp học.
- **Khái niệm trừu tượng:** Vũ trụ, Hành trình.

Thêm vào đó:
- Mục «Pilot» dẫn tới trang «Giải pháp» (`giai-phap.html`): tên mục và tên trang không khớp.
- Trước PR #1281 (đang chờ gộp), ba mục cuối bị cắt mất ở mọi màn máy tính.

**Trang chủ** (`index.html`):

| Chỉ số | 1 440 px | 390 px |
|---|---|---|
| Chiều dài | 9 369 px, khoảng **10,4 màn hình** | 17 263 px, khoảng **19,2 màn hình** |
| Số liên kết | 128 | 128 |
| Phần tử bấm được trong màn đầu | 25 | — |

Có 1 tiêu đề h1 và 5 khối h2, theo thứ tự:
1. «Bạn đến để nghiên cứu hay hợp tác?»
2. «Học kinh doanh bằng những quyết định có hệ quả.»
3. «Xem trước khi bắt đầu.»
4. «Việc học có thể được quan sát và kiểm tra.»
5. «Dẫn dắt bởi nghiên cứu…»

Tin mới chỉ là các viên «Tin mới» (`.hp-news`) nằm trong hero. Không có trang tin riêng.

**Chân trang** (`js/bizon-clay-footer.js`) có 4 cột: Trò chơi, Về BizOn, Sáng tạo, Liên hệ.
- **Đã có:** Liên hệ & Hợp tác (`lien-he.html`), Tuyển dụng, Chính sách dữ liệu & quyền riêng tư (`chinh-sach.html`), Tuyên bố tiếp cận (`tiep-can.html`), Kho báo chí (`bao-chi.html`).
- **Mạng xã hội:** chỉ có một liên kết YouTube.
- **Còn thiếu so với khung tham chiếu:**
  - **Điều khoản sử dụng:** không trang nào có.
  - **FAQ / Hỏi đáp:** chỉ nằm rải trong `huong-dan.html` và `truong-giang-vien.html`.
  - **Tin tức:** không có trang.
  - **Mạng xã hội:** thiếu các kênh khác.

**Trang đã chuyển hướng:** `gioi-thieu.html` chuyển về `index.html`; `truong-gioi-thieu.html` chuyển về `doi-ngu.html#vi-sao`.

**Ràng buộc từ hồ sơ quyền tác giả** (`docs/roadmap/KE-HOACH-DON-HE-SINH-THAI-2026-11.md`, Giai đoạn 3): `index.html`, `academia3d-v2.html`, `universe.html`, `doi-ngu.html`, `bang-chung.html`, `thiet-ke-nghien-cuu.html`, `game.html`, `global.html`, `ben-phu-sa*.html`, `man-hinh-lop-hoc.html`, `js/site-nav.js`, `js/engine.js` và một số tệp khác **không được đổi tên, xóa, chuyển hướng hay sửa logic**. Vì vậy đặc tả này **giữ nguyên mọi địa chỉ trang**, chỉ đổi cách nhóm, nhãn, thứ tự khối và thêm trang mới.

## Kịch bản người dùng và kiểm thử *(bắt buộc)*

### Câu chuyện 1 – Menu chính chia theo nhóm, ai cũng tìm đúng cửa (Ưu tiên: P1)

Một **giảng viên nước ngoài** lần đầu vào trang muốn biết BizOn dùng được cho lớp mình không, giá ra sao, và có bằng chứng hiệu quả không. Một **sinh viên** chỉ muốn vào chơi. Một **lãnh đạo khoa** muốn xem nghiên cứu và đội ngũ.

Menu chính đổi từ 10 mục phẳng thành **5 nhóm**, mỗi nhóm mở ra danh sách trang con có một dòng mô tả. Nút hành động vẫn đứng riêng bên phải.

| Nhóm (VI / EN) | Trang con (giữ nguyên địa chỉ) |
|---|---|
| **Trò chơi / Games** | Tất cả trò chơi (`games.html`), Vũ trụ BizOn (`universe.html`), Bến BizOn 3D (`hub-3d.html`), các Lab (`lop-hoc.html`) |
| **Giải pháp / Solutions** | Cho sinh viên: Hành trình 3 bậc (`hanh-trinh.html`), Cho giảng viên (`giang-vien.html`), Cho trường & đối tác (`giai-phap.html`), Giấy phép & chính sách (`chinh-sach.html#…`) |
| **Nghiên cứu / Research** | Trường học thuật (`truong-hoc-thuat.html`), Bằng chứng lớp học (`bang-chung.html`), Thiết kế nghiên cứu (`thiet-ke-nghien-cuu.html`), Định hướng tác động vùng (`dinh-huong.html`) |
| **Tài nguyên / Resources** | Tin tức (`tin-tuc.html`, mới), Hỏi đáp (`hoi-dap.html`, mới), Hướng dẫn (`huong-dan.html`), Thư viện Sáng tạo (`thu-vien.html`), Kho Âm nhạc (`am-nhac.html`), Phim (`phim-dua-trai-ra-bien.html`) |
| **Giới thiệu / About** | Đội ngũ & sứ mệnh (`doi-ngu.html`), Báo chí (`bao-chi.html`), Tuyển dụng (`tuyen-dung.html`), Liên hệ (`lien-he.html`) |

**Vì sao ưu tiên này:** menu là lối vào của mọi trang. Gom 10 mục thành 5 nhóm giảm tải nhận thức, vì người xem chọn 1 trong 5 thay vì đọc 10. Cách chia này cũng khớp thói quen của người dùng quốc tế. Chỉ cần làm riêng câu này, cả trang đã dễ tìm hơn.

**Cách thử độc lập:** mở 5 trang bất kỳ ở 1 440, 1 280 và 390 px, rồi thử 5 nhiệm vụ tìm đường:
1. Tìm giá hay giấy phép.
2. Tìm bằng chứng hiệu quả.
3. Vào chơi thử.
4. Tìm hướng dẫn cho giảng viên.
5. Tìm cách liên hệ.

Mỗi nhiệm vụ phải xong trong **≤ 2 lần bấm** từ menu.

**Kịch bản nghiệm thu:**
1. **Cho** màn 1 440 px, **khi** rê chuột hoặc bấm vào «Nghiên cứu», **thì** hiện bảng có 4 trang con, mỗi trang một dòng mô tả. Esc đóng bảng; dùng được bằng bàn phím (Tab, Enter, mũi tên); có `aria-expanded`.
2. **Cho** điện thoại 390 px, **khi** bấm ☰, **thì** bảng hiện 5 nhóm có tiêu đề, trang con xếp dưới mỗi nhóm. Mỗi mục cao ≥ 44 px, không tràn ngang.
3. **Cho** người xem đang ở `bang-chung.html`, **thì** nhóm «Nghiên cứu» được đánh dấu là nhóm hiện tại, và trang con «Bằng chứng lớp học» có `aria-current="page"`.
4. **Cho** bản tiếng Anh, **thì** mọi nhãn nhóm, trang con và mô tả bằng tiếng Anh.
5. **Cho** mọi địa chỉ trang cũ, **thì** vẫn mở được như trước. Không đổi tên, không chuyển hướng tệp nào.

---

### Câu chuyện 2 – Chân trang chuẩn quốc tế và trang Điều khoản sử dụng (Ưu tiên: P2)

Một **lãnh đạo khoa** hay **phòng pháp chế** của trường đối tác cần đọc điều khoản và chính sách dữ liệu trước khi ký. Họ cuộn xuống cuối trang, như thói quen ở mọi website quốc tế.

Chân trang mới gồm:
- **Bên trái:** logo, một câu giới thiệu, nút đổi ngôn ngữ VI/EN.
- **Năm cột liên kết:** khớp đúng 5 nhóm của menu.
- **Hàng mạng xã hội.**
- **Hàng pháp lý cuối trang:** © năm hiện tại BizOn · Điều khoản sử dụng · Chính sách dữ liệu & quyền riêng tư · Tuyên bố tiếp cận · Sơ đồ trang (`so-do-trang.html`, mới).

Trang mới **`dieu-khoan.html`** (Điều khoản sử dụng):
- Nêu ai được dùng, phạm vi Gói Khám phá miễn phí và phần cần mã lớp (khớp nguyên tắc II và đặc tả 013), quyền tác giả nội dung, giới hạn trách nhiệm, luật áp dụng, cách liên hệ.
- Em soạn bản nháp từ chính sách hiện có; **chị duyệt câu chữ** trước khi gộp.

**Vì sao ưu tiên này:** thiếu Điều khoản là chỗ hở lớn nhất so với chuẩn, nhất là với đối tác nước ngoài. Chân trang lặp lại menu giúp người cuộn hết trang vẫn có lối đi tiếp.

**Cách thử độc lập:** mở 10 trang, cuộn xuống cuối, kiểm đủ các liên kết trong hàng pháp lý, và kiểm 5 cột khớp menu.

**Kịch bản nghiệm thu:**
1. **Cho** bất kỳ trang nào có chân trang chung, **thì** hàng pháp lý có đủ 4 liên kết (Điều khoản, Chính sách dữ liệu, Tiếp cận, Sơ đồ trang) và dòng ©. Mọi liên kết mở được (không 404).
2. **Cho** `dieu-khoan.html`, **thì** trang có h1, ngày hiệu lực, mục lục neo tới từng mục, song ngữ, `<link rel="canonical">`, và có trong `sitemap.xml`.
3. **Cho** điện thoại 390 px, **thì** 5 cột xếp thành các khối gập/mở (hoặc 2 cột), mỗi liên kết ≥ 44 px, không tràn ngang.
4. **Cho** hàng mạng xã hội, **thì** mỗi biểu tượng có nhãn chữ cho trình đọc màn hình và mở ra tab mới với `rel="noopener"`.

---

### Câu chuyện 3 – Trang chủ dẫn dắt theo trình tự rõ ràng, ngắn còn một nửa (Ưu tiên: P3)

Một **khách** lần đầu vào cần hiểu trong 5 giây BizOn là gì, dành cho ai, bắt đầu từ đâu. Họ cũng cần đọc được bằng chứng trước khi phải cuộn 10 màn hình.

Trang chủ sắp lại theo trình tự quen thuộc của trang sản phẩm quốc tế:

1. **Hero:** một câu giá trị, một câu phụ, 2 nút (nút chính «Chơi thử miễn phí» dẫn tới Bến Phù Sa; nút phụ «Dành cho giảng viên & trường»), một hình. Các viên «Tin mới» gom lại còn **tối đa 1 viên**, dẫn sang trang Tin tức.
2. **Ba lối vào theo đối tượng:** sinh viên, giảng viên, trường & đối tác (đã có, giữ nguyên).
3. **Dải bằng chứng nhanh:** 3–4 con số có nguồn, lấy từ `bang-chung.html` (ví dụ số lớp, số sinh viên, mức cải thiện đo được), cùng logo hoặc tên đơn vị đã dùng.
4. **Sản phẩm:** 4 thẻ cho Bến Phù Sa, Bật Nghiệp, Hộ Chiếu, các Lab, mỗi thẻ một câu và một nút.
5. **Cách hoạt động:** 3 bước «Chọn bài → Ra quyết định → Nhìn hệ quả và rút bài học».
6. **Nghiên cứu & đội ngũ:** một khối ngắn dẫn sang Nghiên cứu và Giới thiệu.
7. **Tin mới:** 3 tin gần nhất, lấy từ cùng nguồn dữ liệu với trang Tin tức.
8. **Lời mời cuối trang:** «Đưa BizOn vào lớp của bạn» với nút Liên hệ.

Nội dung dài hiện có không bị xóa. Phần nào không còn chỗ trên trang chủ thì chuyển sang trang con phù hợp, kèm liên kết «Xem thêm».

**Vì sao ưu tiên này:** trang chủ hiện dài 10,4 màn hình trên máy tính và 19,2 trên điện thoại, có 128 liên kết. Người xem dễ bỏ đi trước khi thấy bằng chứng.

**Cách thử độc lập:** đo chiều dài, đếm liên kết, đếm phần tử bấm được trong màn đầu, kiểm thứ tự khối, và chụp màn ở 1 440 và 390 px.

**Kịch bản nghiệm thu:**
1. **Cho** màn 1 440 × 900, **thì** trang chủ dài **≤ 6 màn hình**; trên 390 × 844 thì **≤ 12 màn hình**.
2. **Cho** màn đầu, **thì** có đúng 1 h1, 1 câu giá trị, 2 nút hành động nổi bật, tối đa 1 viên tin mới, và **≤ 12 phần tử bấm được** (tính cả menu).
3. **Cho** khối «Tin mới», **thì** 3 tin hiển thị khớp 3 tin đầu của trang Tin tức, cùng ngày, cùng tiêu đề.
4. **Cho** `index.html`, **thì** nó giống hệt `academia3d-v2.html`. Không chuyển hướng, không đổi logic đăng nhập hay vào lớp.

---

### Câu chuyện 4 – Trang Tin tức và trang Hỏi đáp (Ưu tiên: P4)

**Giảng viên và đối tác** muốn theo dõi BizOn có gì mới: bài hát mới, lớp quốc tế UMK, tính năng mới. **Sinh viên và giảng viên** muốn tự tìm câu trả lời trước khi hỏi.

- **`tin-tuc.html` (Tin tức):**
  - danh sách tin mới nhất trước; mỗi tin có ngày, loại (Tính năng, Lớp học, Âm nhạc, Nghiên cứu, Báo chí), tiêu đề VI/EN, một đoạn tóm tắt, liên kết;
  - lọc theo loại;
  - dữ liệu nằm trong **một tệp dữ liệu chung**, để trang chủ (câu chuyện 3) và viên «Tin mới» dùng lại.
- **`hoi-dap.html` (Hỏi đáp / FAQ):**
  - câu hỏi chia 4 nhóm: Sinh viên, Giảng viên, Trường & giấy phép, Kỹ thuật & dữ liệu;
  - mỗi câu là một khối gập/mở, có neo riêng để gửi link;
  - gom từ các FAQ đang rải ở `huong-dan.html` và `truong-giang-vien.html`; các trang cũ giữ nội dung và thêm liên kết sang đây.

**Vì sao ưu tiên này:** trang chủ mới (P3) cần nguồn tin, và FAQ giảm câu hỏi lặp lại. Hai trang đều là trang chính trong khung tham chiếu.

**Cách thử độc lập:** mở hai trang mới ở VI/EN và 390 px; lọc tin; mở một câu hỏi bằng link có neo.

**Kịch bản nghiệm thu:**
1. **Cho** `tin-tuc.html`, **khi** chọn loại «Âm nhạc», **thì** chỉ còn tin loại Âm nhạc, và tin «The Symphony of Decisions» nằm trong đó.
2. **Cho** đường dẫn `hoi-dap.html#giay-phep-1`, **thì** trang mở sẵn đúng câu hỏi đó và cuộn tới nó.
3. **Cho** câu trả lời về miễn phí và mã lớp, **thì** câu chữ khớp trang Chính sách và đặc tả 013 (nguyên tắc II).
4. **Cho** cả hai trang, **thì** có `<link rel="canonical">`, có trong `sitemap.xml`, html-validate 0 lỗi.

---

### Câu chuyện 5 – Trang con nhất quán: đường dẫn vị trí, khung đầu trang, lời mời cuối trang (Ưu tiên: P5)

Một **khách** mở thẳng một trang con từ Google, chẳng hạn `bang-chung.html`. Họ cần biết mình đang ở đâu trong website và đi tiếp đâu.

Mọi trang chính và trang con theo cùng một khung:
- **Đường dẫn vị trí** (breadcrumb): «Trang chủ › Nghiên cứu › Bằng chứng lớp học», có dữ liệu cấu trúc `BreadcrumbList` cho công cụ tìm kiếm.
- **Đầu trang:** 1 h1, 1 đoạn dẫn 16 px (theo thang chữ ở PR #1282).
- **Cuối trang:** một khối «Bước tiếp theo» gồm 2–3 liên kết liên quan và một lời mời hành động.

**Vì sao ưu tiên này:** khách đến từ công cụ tìm kiếm thường vào thẳng trang con, nên trang con phải tự đứng được. Phần này làm sau cùng vì nó cần nhóm menu của P1.

**Cách thử độc lập:** mở 12 trang chính, kiểm breadcrumb khớp nhóm menu, kiểm đủ 1 h1 và có khối «Bước tiếp theo».

**Kịch bản nghiệm thu:**
1. **Cho** 12 trang chính, **thì** mỗi trang có đúng 1 h1, breadcrumb khớp nhóm của trang trong menu, và khối «Bước tiếp theo».
2. **Cho** breadcrumb, **thì** mục cuối không phải liên kết và có `aria-current="page"`; dữ liệu cấu trúc hợp lệ JSON.
3. **Cho** trang chủ, **thì** không có breadcrumb.

---

### Trường hợp biên

- **Trang ngoài 5 nhóm** (game 3D toàn màn hình, `man-hinh-lop-hoc.html`, trang `.dc.html`, `van-phong-*.html` sinh tự động): giữ giao diện riêng, không gắn menu mới, không breadcrumb.
- **Trang chỉ có chân trang đất sét** (`bizon-clay-chrome.css`): menu và chân trang mới phải hiện đúng ở đó; sửa ở nguồn rồi sinh lại.
- **Mạng chậm hay ngoại tuyến (PWA):** menu thả xuống và chân trang không cần tải thêm gì từ mạng. Trang Tin tức và Hỏi đáp có trong danh sách tải trước của `sw.js`.
- **Màn 821–1 479 px:** menu 5 nhóm phải nằm vừa một hàng trên thanh. Hàng thứ hai của PR #1281 có thể bỏ, vì 5 nhóm ngắn hơn 10 mục.
- **Người dùng bàn phím và trình đọc màn hình:** bảng thả xuống mở bằng Enter/Space, đóng bằng Esc, tiêu điểm trở về nút nhóm.
- **Tin hết hạn:** viên tin trên trang chủ vẫn theo khoảng ngày (`data-tu`, `data-den`). Hết hạn thì tin vẫn nằm trong trang Tin tức.

## Yêu cầu

### Yêu cầu chức năng

**Menu chính (P1)**
- **FR-001:** Menu chính có **≤ 6 mục cấp 1**: 5 nhóm cộng nút hành động. Mỗi nhóm có 3–6 trang con, mỗi trang con có một dòng mô tả VI/EN.
- **FR-002:** Mọi trang trong `sitemap.xml` đến được từ menu hoặc chân trang trong **≤ 2 lần bấm**.

**Địa chỉ và quyền tác giả**
- **FR-003:** Không đổi tên, xóa hay chuyển hướng tệp nào. Mọi địa chỉ hiện có vẫn trả về đúng trang. Các tệp thuộc hồ sơ quyền tác giả chỉ được sửa nội dung và bố cục, không sửa logic.

**Chân trang và pháp lý (P2)**
- **FR-004:** Chân trang có 5 cột khớp 5 nhóm menu, hàng mạng xã hội, và hàng pháp lý: ©, Điều khoản, Chính sách dữ liệu, Tiếp cận, Sơ đồ trang (`so-do-trang.html`). Mỗi trang chỉ thuộc **một** nhóm, để breadcrumb và dấu «nhóm hiện tại» không mơ hồ.
- **FR-005:** Có trang `dieu-khoan.html` song ngữ với ngày hiệu lực và mục lục. Câu chữ khớp chính sách miễn phí và mã lớp (nguyên tắc II).

**Trang chủ (P3)**
- **FR-006:** Trang chủ theo đúng thứ tự 8 khối ở câu chuyện 3, với ≤ 6 màn hình ở 1 440 px và ≤ 12 màn hình ở 390 px.
- **FR-007:** Không xóa nội dung đang có. Phần rời trang chủ được chuyển sang trang con và có liên kết tới.

**Tin tức và Hỏi đáp (P4)**
- **FR-008:** Tin tức dùng một nguồn dữ liệu chung cho trang Tin tức, khối tin trên trang chủ và viên «Tin mới».
- **FR-009:** Trang Hỏi đáp có 4 nhóm câu hỏi, mỗi câu có neo riêng và mở được bằng link.

**Trang con (P5)**
- **FR-010:** 12 trang chính có breadcrumb kèm dữ liệu cấu trúc, đúng 1 h1, và khối «Bước tiếp theo».

**Ràng buộc chung**
- **FR-011:** Mọi phần mới song ngữ bằng `data-en`; không tràn ngang ở 360–390 px; vùng chạm ≥ 44 px; tương phản ≥ 4,5; dùng được bằng bàn phím.
- **FR-012:** Trang mới có `<link rel="canonical">`, có trong `sitemap.xml`, và html-validate 0 lỗi.

### Thực thể chính

- **Nhóm menu:** khóa, nhãn VI/EN, danh sách trang con. Mỗi trang con gồm địa chỉ, nhãn VI/EN, mô tả VI/EN. Một nguồn dùng chung cho menu, chân trang và breadcrumb.
- **Tin:** mã, ngày, loại, tiêu đề VI/EN, tóm tắt VI/EN, liên kết, khoảng ngày hiện trên trang chủ (không bắt buộc).
- **Câu hỏi thường gặp:** mã neo, nhóm, câu hỏi VI/EN, câu trả lời VI/EN, liên kết tham khảo.

## Tiêu chí thành công

### Kết quả đo được

- **SC-001:** Menu cấp 1 giảm từ 10 mục xuống ≤ 6. Trong thử nghiệm tìm đường với 5 nhiệm vụ (câu chuyện 1) trên ít nhất 5 người chưa từng dùng BizOn, **≥ 80 %** nhiệm vụ thành công ở lần thử đầu, mỗi nhiệm vụ ≤ 2 lần bấm.
- **SC-002:** Trang chủ ngắn từ 10,4 xuống **≤ 6 màn hình** (1 440 px) và từ 19,2 xuống **≤ 12 màn hình** (390 px). Phần tử bấm được trong màn đầu ≤ 12.
- **SC-003:** **100 %** địa chỉ trong `sitemap.xml` vẫn mở được (0 lỗi 404) và đến được trong ≤ 2 lần bấm.
- **SC-004:** Có đủ 8 loại trang chính theo khung tham chiếu: Trang chủ, Sản phẩm (Trò chơi), Giới thiệu, Tin tức, Liên hệ, Hỏi đáp, Điều khoản, Chính sách dữ liệu. Hiện thiếu 3: Tin tức, Hỏi đáp, Điều khoản.
- **SC-005:** 12 trang chính đạt cùng một khung: 1 h1, breadcrumb, đoạn dẫn 16 px, khối «Bước tiếp theo». Tất cả 0 lỗi html-validate, không tràn ngang ở 360/390 px.

## Giả định

- **Phạm vi trang:** chỉ áp cho các trang dùng menu và chân trang đất sét chung (`bizon-clay-nav.js`, `bizon-clay-footer.js`). Game toàn màn hình, trang công cụ `.dc.html`, Màn hình lớp học giữ giao diện riêng.
- **Không làm:**
  - **Tìm kiếm toàn trang:** không có trong khung tham chiếu và cần dịch vụ ngoài hoặc chỉ mục tĩnh lớn. Có thể làm sau.
  - **Bảng giá công khai:** giá giấy phép vẫn theo cách hiện tại, liên hệ hoặc trang Chính sách.
- **Phụ thuộc:** đặc tả này dựa trên PR #1281 (menu đủ mục) và #1282 (thang chữ chung). Hai PR đó gộp trước.
- **Tin tức ban đầu:** em lấy từ các viên «Tin mới», PR đã gộp và «Có gì mới» trong khoảng 3 tháng gần nhất, khoảng 10–15 tin. Chị duyệt trước khi gộp.
- **Điều khoản:** bản nháp không thay cho tư vấn pháp lý. Chị (hoặc phòng pháp chế của trường) duyệt câu chữ.

## Làm rõ

### Phiên 02/12/2026

- **H:** Menu chính sắp thế nào? → **Đ:** **5 nhóm thả xuống**: Trò chơi · Giải pháp · Nghiên cứu · Tài nguyên · Giới thiệu, đúng như câu chuyện 1 và FR-001.
- **H:** Nút hành động chính ghi gì? → **Đ:** **«Chơi thử miễn phí» / «Try it free»**, dẫn tới Bến Phù Sa, thuộc Gói Khám phá miễn phí theo nguyên tắc II.
  - Nút này thay «Bắt đầu» ở menu.
  - Trên trang chủ có thêm nút phụ «Dành cho giảng viên & trường» / «For instructors & institutions», dẫn tới nhóm Giải pháp.
- **H:** Mạng xã hội ở chân trang? → **Đ:** **Giữ YouTube hiện có.** Hàng mạng xã hội làm sẵn để thêm kênh khác khi chị gửi link chính thức. Không tự thêm kênh nào chưa có link.
- **H:** Trang Điều khoản sử dụng? → **Đ:** **Em soạn bản nháp song ngữ, chị duyệt câu chữ** trước khi gộp PR chứa trang này (FR-005).

### Phiên 02/12/2026 (khi làm PR 3)

- **H:** Khối 4 trò chơi, dải Hành trình và 4 công cụ bổ trợ dài 3,9 màn hình. Rút gọn thế nào?
  - **Đ:** Thẻ game gọn, 4 thẻ một hàng trên máy tính. Dòng «Bản khác / Cho lớp học» gập lại.
  - Công cụ bổ trợ chuyển sang trang Trò chơi (`games.html#cong-cu`); trang chủ còn một dòng liên kết.
- **H:** Hai khối «Việc học có thể được quan sát» và «Dẫn dắt bởi nghiên cứu» dài 2,6 màn. Làm gì?
  - **Đ:** Gộp thành dải 4 con số có nguồn cộng một khối ngắn «Nghiên cứu & đội ngũ».
  - Tiểu sử, tầm nhìn và kho nhạc có sẵn ở trang con, trang chủ chỉ dẫn sang.
  - Ba cam kết và lộ trình «Từ lý thuyết đến quyết định» viết riêng cho trang chủ, nên gập trong «Xem thêm», không xóa.
