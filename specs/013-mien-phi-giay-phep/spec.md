# Đặc tả tính năng: Phạm vi miễn phí và cấp phép (Gói Khám phá, mã lớp có giấy phép)

**Nhánh**: `claude/mien-phi-giay-phep` (thư mục đặc tả `013-mien-phi-giay-phep`)

**Ngày tạo**: 2026-11-29

**Trạng thái**: Đã làm rõ (29/11/2026, thêm làm rõ 5 cùng ngày), có kế hoạch và danh sách việc; chờ Hương duyệt trước khi làm PR 1.

**Đầu vào**: Ngày 29/11/2026 Hương yêu cầu «chỉ mở miễn phí một ít, phải giữ lại để thương mại» và duyệt bốn điểm:
1. **Gói Khám phá** miễn phí, không cần tài khoản: Arcade, Bến Phù Sa (Bậc 1), video và trailer, các trang Bằng chứng và Học thuật, một Lab mẫu. Mọi phần khác cần mã lớp hợp lệ.
2. Mở khóa bằng **mã lớp do giảng viên có giấy phép tạo**. Thay quy định «mỗi cơ sở tự dùng thử một học kỳ» bằng **mã dùng thử có hạn một học kỳ do Hương cấp**.
3. ~~Giữ kho mã công khai.~~ **Đổi ngày 29/11/2026 (làm rõ 5):** khóa kho theo hai bước: chuyển kho `BizOn` sang riêng tư ngay; sau khi có giấy chứng nhận bản quyền thì tách game trả phí ra phục vụ qua máy chủ có kiểm giấy phép. LICENSE và máy chủ vẫn là lớp bảo vệ chính.
4. Đồng ý **thêm một dòng nạp script** vào các trang đang thuộc đợt khóa bản quyền, không sửa logic.

## Hiện trạng (đọc kho ngày 29/11/2026, main ở `f6a08fc0`)

- **Chính sách đang in** (`chinh-sach.html`, `giai-phap.html`, `js/site-ui.js`):
  - Arcade và Bến Phù Sa miễn phí, không giới hạn thời gian.
  - Bật Nghiệp và Hộ Chiếu Thương Hiệu: mỗi cơ sở dùng thử một học kỳ, dùng tiếp cần giấy phép bằng văn bản.
  - **Hộ Chiếu Sầu Riêng, các Lab, Phòng pitch, Hành trình 3 bậc không được nhắc** trong chính sách.
  - Bảng giá dự kiến giai đoạn pilot: Pilot Classroom 3.000.000₫/lớp/học kỳ (tối đa 60 sinh viên); Instructor Pro 12.000.000₫/giảng viên/năm; Institution Pass theo thỏa thuận; Gói Nghiên cứu.
- **LICENSE mục 2** cho phép «giảng viên và cơ sở giáo dục sử dụng ứng dụng tại địa chỉ chính thức cho hoạt động giảng dạy phi thương mại» **không cần xin phép**. Mục này mâu thuẫn với quy định dùng thử một học kỳ.
- **Thực tế khi chơi** (mở bằng Playwright, không đăng nhập, không mã lớp):
  - Bến Phù Sa 3D, Bật Nghiệp 3D, Hộ Chiếu Thương Hiệu 3D, Hộ Chiếu Sầu Riêng 3D và các Lab đều **chơi trọn vẹn**.
  - Form đội/email/mã lớp (`js/game3d-login-gate.js`) là tùy chọn, có nút «Chơi thử nhanh». Bật Nghiệp 3D có nút «Chơi thử với Đội Demo».
  - Trong mã **không có** bước kiểm tra giấy phép, hạn dùng thử hay thanh toán.
- **Kho mã:** `thuyhuongctu/BizOn` công khai; `BizOn-Classroom_KT330H` và `BizOn-Classroom_KT330H-KT338` công khai. Mọi người đọc được mã game.
- **Lớp học trên máy chủ:** bảng `instructor_class_access` (giảng viên đăng nhập «nhận» một mã lớp, ai nhận trước thì sở hữu). Quyền giảng viên cấp theo tên miền email (`bizon_admin_set_instructor`, `bizon_is_instructor`). Mã lớp demo `DEMO-2026` có dữ liệu mẫu. Chưa có khái niệm giấy phép.
- **Số trang cần chạm:**
  - Trả phí, cần cổng: Bật Nghiệp 2 trang (`game.html`, `BizOn Game 3D.html`, gồm cả cảnh Cảng Cái Mép); Hộ Chiếu Thương Hiệu 7 trang (`brand-passport.html`, `-v2`, `-learning`, `ho-chieu-thuong-hieu.html`, `Ho Chieu Thuong Hieu 3D.html`, `Ho Chieu Mini.dc.html`, `Ho Chieu Mini 3D.html`); Hộ Chiếu Sầu Riêng 3 trang (`lab/ho-chieu-sau-rieng.html`, `-v2`, `-3d`, chung engine và dữ liệu); `hanh-trinh.html`; Lab còn lại (`lab/cmr-lab.html`, `ie-lab.html`, `nha-may-fdi.html`, `khoi-nghiep-tinh-huong.html`, `day-chuyen-sau-rieng.html`, `hanh-trinh-sau-rieng.html`); Phòng pitch (`lab/pitch-goi-von.html`, `pitch-quy.html`); công cụ giảng viên: `man-hinh-lop-hoc.html` cần cổng; `Trang Giang Vien.dc.html` đã đòi đăng nhập giảng viên, quyền tạo lớp do máy chủ kiểm (FR-006), không gắn cổng mã lớp. Tổng cộng 22 trang gắn cổng.
  - Miễn phí, không cổng: `games.html` (Arcade), bốn trang Bến Phù Sa (`ben-phu-sa.html`, `-v2`, `-v8`, `-3d`), Bến BizOn 3D (`hub-3d.html`), các trang Văn phòng đội, trang chủ, Bằng chứng, Học thuật, Lab mẫu.
  - Có chữ «miễn phí» hoặc «dùng thử» cần đổi: 12 tệp (`LICENSE`, `README.md`, `chinh-sach.html`, `giai-phap.html`, `js/site-ui.js`, `dinh-huong.html`, `lien-he.html`, `huong-dan-cai-dat.html`, `hub-3d.html`, `docs/huong-dan-ch-play.md`, `docs/youtube/giong-kenh.md`, `docs/youtube/ho-so-dang-8-video.md`) và `.specify/memory/constitution.md`. Các chữ «miễn phí» trong luật chơi (vật phẩm miễn phí, lượt chạy thử miễn phí) giữ nguyên.

## Làm rõ

Hương trả lời ngày 29/11/2026 (chọn cả bốn phương án đề xuất):

| # | Câu hỏi | Hương chọn | Ảnh hưởng |
|---|---|---|---|
| 1 | Lớp đang dùng (CTU, UMK, KT330H, `DEMO-2026`) khi bật khóa | **Giấy phép chuyển tiếp**: mọi mã lớp có trước ngày bật tự được mở đến hết học kỳ đang diễn ra lúc bật (mặc định 30/6/2027); sau đó cần giấy phép thật | FR-014; SC-004; trường hợp biên «lớp đang học dở» |
| 2 | Ngày bật khóa | **Đầu học kỳ II năm học 2026–2027** (mặc định 04/01/2027, đổi được). Trước ngày bật, cổng chỉ báo «sắp cần mã lớp» | FR-012 |
| 3 | Giấy phép cấp theo đơn vị nào | **Theo trường (tên miền email) và cấp riêng được cho từng giảng viên**, khớp Institution Pass và Instructor Pro | FR-005, FR-006; thực thể Giấy phép |
| 4 | Lab mẫu miễn phí | **CVP Lab** (`lab/cvp-studio.html`) | Gói Khám phá; FR-008 |
| 5 | Khóa phần không miễn phí trong kho GitHub | **Hai bước**: (a) bây giờ chuyển kho `BizOn` sang riêng tư (GitHub Pro để Pages vẫn chạy), cắt bớt CI; (b) sau giấy chứng nhận, tách game trả phí ra phục vụ qua máy chủ kiểm giấy phép | Câu chuyện 5, câu chuyện 6; FR-015…FR-018; SC-006 |

Không hỏi thêm: cổng trên web có dòng «Xem gói cho nhà trường» dẫn tới `giai-phap.html`; bản app Android không có (FR-010).

## Kịch bản người dùng và kiểm thử *(bắt buộc)*

### Câu chuyện 1 – Ai cũng thấy rõ phần nào miễn phí, phần nào cần giấy phép (Ưu tiên: P1)

**Người dùng:** khách và sinh viên tự học; giảng viên, lãnh đạo khoa đang tìm hiểu BizOn.

**Hành trình:** khách mở trang chủ, trang Trò chơi hay trang Giải pháp. Mỗi thẻ game có nhãn «Miễn phí» hoặc «Cần mã lớp». Trang Chính sách và LICENSE nói cùng một phạm vi, đủ mọi game và Lab. Video YouTube chỉ hứa miễn phí cho Bến Phù Sa.

**Vì sao ưu tiên này:** là cơ sở pháp lý và lời hứa công khai. Phải sửa trước khi khóa kỹ thuật, nếu không trang vẫn hứa «miễn phí» trong khi game đã khóa. Không đụng game, làm được ngay.

**Cách thử độc lập:** đọc LICENSE, `chinh-sach.html`, `giai-phap.html`: cùng một danh sách Gói Khám phá. Mở `games.html`, `vao-lop.html`, trang chủ: mỗi thẻ game có đúng nhãn. Không trang công khai nào còn hứa «dùng thử một học kỳ cho mọi cơ sở» hay «mọi game miễn phí».

**Kịch bản nghiệm thu:**
1. **Cho** khách mở `games.html`, **khi** nhìn các thẻ game, **thì** Bến Phù Sa và Arcade mang nhãn «Miễn phí», Bật Nghiệp, Hộ Chiếu Thương Hiệu, Hộ Chiếu Sầu Riêng mang nhãn «Cần mã lớp», song ngữ VI/EN.
2. **Cho** giảng viên đọc `chinh-sach.html`, **khi** tìm mục phạm vi miễn phí, **thì** thấy đủ Gói Khám phá và cách xin mã dùng thử, khớp từng chữ với LICENSE mục 2.
3. **Cho** người xem video YouTube, **khi** nghe lời mời cuối video, **thì** lời mời là «Chơi thử miễn phí Bến Phù Sa tại bizonland.com».

---

### Câu chuyện 2 – Giảng viên có giấy phép tạo lớp, mã lớp mở khóa game trả phí (Ưu tiên: P2)

**Người dùng:** lãnh đạo khoa hoặc giảng viên đã ký giấy phép; Hương (cấp giấy phép, cấp mã dùng thử).

**Hành trình:**
1. Hương tạo giấy phép cho một đơn vị (tên, các game được mở, ngày hết hạn, số lớp tối đa) hoặc một mã dùng thử một học kỳ.
2. Giảng viên thuộc đơn vị có giấy phép đăng nhập Trang Giảng viên và tạo mã lớp như hiện nay. Mã lớp được gắn với giấy phép.
3. Giảng viên không có giấy phép vẫn đăng nhập được, xem được lớp demo `DEMO-2026`, nhưng tạo lớp mới thì được báo «cần giấy phép hoặc mã dùng thử», kèm cách liên hệ.
4. Hỏi máy chủ «mã lớp X mở được game nào, đến ngày nào» thì nhận đúng câu trả lời; mã hết hạn hoặc không tồn tại thì nhận «không mở được».

**Vì sao ưu tiên này:** là nền máy chủ cho câu chuyện 3, và là phần thật sự giữ được giá trị vì không vượt được bằng cách đọc mã trình duyệt.

**Cách thử độc lập:** trên Postgres cục bộ, áp migration, tạo một giấy phép và một mã dùng thử; gọi hàm kiểm quyền với mã lớp có giấy phép, mã hết hạn, mã lạ; giảng viên không giấy phép gọi tạo lớp bị từ chối. Không cần cổng trình duyệt.

**Kịch bản nghiệm thu:**
1. **Cho** giấy phép của Đại học Cần Thơ mở Bật Nghiệp và Hộ Chiếu Thương Hiệu đến 31/7/2027, **khi** giảng viên CTU tạo mã lớp `KT330H-HK2`, **thì** kiểm quyền mã đó trả về hai game, hạn 31/7/2027.
2. **Cho** mã dùng thử cấp ngày 1/1/2027 có hạn một học kỳ, **khi** kiểm quyền ngày 1/8/2027, **thì** trả về «hết hạn».
3. **Cho** giảng viên ở trường chưa có giấy phép, **khi** tạo lớp mới, **thì** bị từ chối với lời báo dễ hiểu; lớp demo vẫn xem được.
4. **Cho** sinh viên gọi hàm kiểm quyền, **khi** đọc kết quả, **thì** chỉ thấy danh sách game và ngày hết hạn của mã lớp mình nhập, không đọc được bảng giấy phép hay thông tin đơn vị khác.

---

### Câu chuyện 3 – Không có mã hợp lệ thì dừng ở cửa game trả phí (Ưu tiên: P3)

**Người dùng:** sinh viên, đội, khách.

**Hành trình:**
1. Khách mở Bật Nghiệp (hay một game, Lab trả phí khác). Trước màn giới thiệu hiện màn «Cần mã lớp» với ô nhập mã, nút «Chơi Bến Phù Sa miễn phí», và dòng cho thầy cô «Xem gói cho nhà trường».
2. Nhập mã lớp hợp lệ (hoặc mở bằng đường dẫn `?lop=` của giảng viên): máy chủ xác nhận, game mở như hiện nay. Quyền được nhớ trên máy, dùng được khi mất mạng trong một số ngày.
3. Mã sai hoặc hết hạn: báo rõ lý do, không vào được.

**Vì sao ưu tiên này:** là phần «khóa» người dùng nhìn thấy. Đứng sau câu chuyện 2 vì cần hàm kiểm quyền.

**Cách thử độc lập:** với hàm kiểm quyền giả lập (trả lời cố định), mở từng trang trả phí bằng Playwright: không mã thì thấy cổng, không vào được game; mã hợp lệ thì vào; ngắt mạng sau khi đã mở bằng mã thì vẫn vào trong hạn nhớ; Bến Phù Sa, Arcade, Lab mẫu không có cổng.

**Kịch bản nghiệm thu:**
1. **Cho** khách chưa có mã, **khi** mở `BizOn Game 3D.html`, **thì** thấy màn «Cần mã lớp», không thấy màn chọn vai hay vòng chơi.
2. **Cho** sinh viên mở đường dẫn `…?lop=KT330H-HK2` có giấy phép, **khi** trang tải, **thì** vào thẳng game, không phải nhập lại mã.
3. **Cho** sinh viên đã mở game bằng mã hợp lệ hôm qua, **khi** hôm nay mất mạng, **thì** vẫn vào được (trong hạn nhớ).
4. **Cho** khách mở `ben-phu-sa-3d.html`, `games.html` hay Lab mẫu, **khi** trang tải, **thì** không có cổng nào.
5. **Cho** người dùng bản app Android, **khi** gặp cổng, **thì** cổng không hiện giá hay đường dẫn mua, chỉ ghi «nhập mã lớp do trường cấp».

---

### Câu chuyện 4 – Chơi thử vòng đầu rồi mới cần mã (Ưu tiên: P4, làm sau đợt khóa bản quyền)

**Người dùng:** khách, giảng viên đang cân nhắc mua.

**Hành trình:** khách chơi được vòng 1 (tuần 1) của mỗi game trả phí rồi mới gặp cổng. Bến Phù Sa chỉ mở tuần 1–2 cho khách không có mã.

**Vì sao ưu tiên này:** «nếm thử» giúp bán, nhưng phải chặn **giữa** ván, tức là sửa logic trong `app.js`, `engine.js`, khối mã `brand-passport.html`, `ben-phu-sa*.html`. Các tệp này đang khóa bản quyền, nên chưa làm được.

**Cách thử độc lập:** khi hết đợt khóa, chơi vòng 1 không mã thì được, sang vòng 2 thì thấy cổng.

**Kịch bản nghiệm thu:**
1. **Cho** khách không mã chơi Bật Nghiệp, **khi** xong vòng 1, **thì** thấy cổng trước vòng 2, kết quả vòng 1 vẫn xem được.

---

### Câu chuyện 5 – Kho mã riêng tư, trang vẫn chạy (Ưu tiên: P2)

**Người dùng:** Hương (chủ kho); khách và nhà nghiên cứu đang theo liên kết tới kho.

**Hành trình:** trước khi Hương đổi kho sang riêng tư, mọi trang công khai thôi trỏ tới `github.com/thuyhuongctu/BizOn`. Tài liệu nghiên cứu cần công khai (CITATION, bộ câu hỏi, kết quả trước–sau, lời thoại Lumina) chuyển sang nơi công khai khác. Bản deploy không mang theo `specs/`, `.specify/`, `CLAUDE.md`. CI được cắt cho vừa số phút của kho riêng tư. Hương đổi kho sang riêng tư; bizonland.com, bản app Android và sao lưu Supabase vẫn chạy.

**Vì sao ưu tiên này:** Hương yêu cầu khóa kho ngay. Nếu đổi trước khi sửa liên kết, khoảng 20 trang có liên kết hỏng (404), và các câu «khoa học mở» trên trang nghiên cứu sẽ sai sự thật (nguyên tắc II).

**Cách thử độc lập:** test quét mọi trang được deploy: không còn liên kết tới kho `BizOn` (trừ tệp khóa bản quyền, ghi trong danh sách ngoại lệ); bản deploy giả lập không có `specs/`, `.specify/`, `CLAUDE.md`, `docs/`, `supabase/`; tổng số phút CI ước tính mỗi PR nằm trong ngân sách.

**Kịch bản nghiệm thu:**
1. **Cho** kho đã riêng tư, **khi** khách mở bizonland.com và các game, **thì** trang chạy như cũ.
2. **Cho** nhà nghiên cứu mở `thiet-ke-nghien-cuu.html`, **khi** bấm «bộ câu hỏi» hay «kết quả trước–sau», **thì** mở được tài liệu, không gặp trang 404 của GitHub.
3. **Cho** người lạ mở `bizonland.com/specs/…` hay `bizonland.com/CLAUDE.md`, **khi** trang tải, **thì** nhận 404.

---

### Câu chuyện 6 – Game trả phí chỉ tải được khi có giấy phép (Ưu tiên: P5, sau giấy chứng nhận bản quyền)

**Người dùng:** khách, sinh viên; Hương.

**Hành trình:** mã và tài nguyên của game trả phí không còn nằm trong bản deploy công khai. Trình duyệt chỉ tải được chúng qua máy chủ sau khi mã lớp được xác nhận (đường dẫn có chữ ký, hết hạn ngắn).

**Vì sao ưu tiên này:** đây là cách duy nhất giấu được mã game, vì GitHub Pages phục vụ công khai mọi tệp được deploy. Phải di chuyển các tệp đang khóa bản quyền nên chờ giấy chứng nhận. Có thêm chi phí máy chủ. Đặc tả chi tiết riêng khi tới lúc.

**Kịch bản nghiệm thu:**
1. **Cho** khách không mã, **khi** tải thẳng đường dẫn tệp JS của Bật Nghiệp, **thì** nhận 403 hoặc 404.

### Trường hợp biên

- **Lớp đang học dở** (CTU, UMK, KT330H, mã `DEMO-2026`): khi bật khóa giữa học kỳ thì sinh viên bị chặn giữa chừng. Xử lý bằng giấy phép chuyển tiếp (FR-014) và ngày bật đầu học kỳ II (FR-012).
- **Ván đã lưu trên máy** của người dùng game trả phí trước ngày bật khóa: mở lại sẽ gặp cổng; không xóa ván, nhập mã thì chơi tiếp.
- **Mất mạng ngay lần đầu** (chưa từng xác nhận mã): không xác nhận được, báo «cần mạng để xác nhận mã lần đầu».
- **Máy chủ Supabase lỗi hay chậm**: cổng không treo; báo lỗi và cho thử lại; người đã có quyền nhớ trên máy vẫn vào được.
- **Người rành kỹ thuật vượt cổng** bằng công cụ trình duyệt: chấp nhận cho tới câu chuyện 6 (kể cả khi kho riêng tư, mã đã deploy vẫn tải được).
- **Bản sao cũ của kho**: ai đã sao hay fork khi kho còn công khai vẫn giữ bản đó; đổi riêng tư không thu lại được. LICENSE là căn cứ pháp lý.
- **Tệp khóa bản quyền có liên kết tới kho** (`game.html`, `doi-ngu.html`, `classic-home.html` nếu thuộc hồ sơ): không sửa được trong đợt khóa; liên kết sẽ dẫn tới 404 cho tới Giai đoạn 3. Ván chơi lậu không gửi được kết quả lên lớp, không có trên bảng giảng viên, không có chứng nhận.
- **Đường dẫn `?lop=` cũ** in trong slide, QR: vẫn hoạt động nếu mã lớp có giấy phép còn hạn.
- **Trang nhúng trong khung** (pilot nhúng Learning Edition): cổng vẫn chạy, không vỡ bố cục.
- **Giảm chuyển động, chế độ tối, 360 px, VI/EN**: cổng đọc được, nút ≥ 44 px.

## Yêu cầu *(bắt buộc)*

### Yêu cầu chức năng

- **FR-001**: LICENSE (VI và EN), README, `chinh-sach.html`, `giai-phap.html`, `js/site-ui.js`, `dinh-huong.html`, `lien-he.html` PHẢI nêu cùng một phạm vi Gói Khám phá và cách xin giấy phép, mã dùng thử; LICENSE ghi ngày hiệu lực.
- **FR-002**: Thẻ game trên `games.html`, `vao-lop.html`, trang chủ và danh sách đi tới game trong `hub-3d.html` PHẢI có nhãn «Miễn phí» hoặc «Cần mã lớp», song ngữ.
- **FR-003**: `huong-dan-cai-dat.html`, `docs/huong-dan-ch-play.md` PHẢI bỏ lời hứa «cả hai ứng dụng miễn phí, không cần đăng nhập»; mô tả trên Google Play do Hương sửa cho khớp.
- **FR-004**: Lời mời cuối video trong `docs/youtube/` PHẢI chỉ hứa miễn phí cho Bến Phù Sa.
- **FR-005**: Máy chủ PHẢI lưu giấy phép theo **trường (tên miền email giảng viên)** hoặc theo **từng giảng viên** (các game được mở, ngày hết hạn, số lớp tối đa), và mã dùng thử có hạn một học kỳ; chỉ quản trị (Hương) tạo, sửa được.
- **FR-006**: Tạo mã lớp mới PHẢI cần giảng viên thuộc một giấy phép còn hạn (theo tên miền email hoặc cấp riêng) hoặc có mã dùng thử; giảng viên không có thì nhận lời báo dễ hiểu.
- **FR-007**: PHẢI có một hàm kiểm quyền theo mã lớp, gọi được không cần đăng nhập, chỉ trả về danh sách game được mở và ngày hết hạn (không lộ thông tin đơn vị), có giới hạn số lần gọi để chống dò mã.
- **FR-008**: Mỗi trang trả phí (danh sách ở mục Hiện trạng) PHẢI hiện cổng trước khi vào game khi không có quyền hợp lệ; trang miễn phí KHÔNG có cổng.
- **FR-009**: Cổng PHẢI nhận mã từ ô nhập hoặc từ `?lop=` và mã đã lưu từ `js/game3d-login-gate.js`; nhớ quyền trên máy có hạn, dùng được khi mất mạng trong thời hạn nhớ.
- **FR-010**: Cổng trong bản app Android KHÔNG hiện giá hay đường dẫn mua.
- **FR-011**: Gắn cổng vào trang thuộc đợt khóa bản quyền chỉ bằng **một dòng nạp script**, không sửa khối mã sẵn có.
- **FR-012**: Bật khóa theo một **ngày bật** cấu hình được (mặc định 04/01/2027, đầu học kỳ II); trước ngày bật, cổng chỉ hiện thông báo «sắp cần mã lớp từ ngày …» và vẫn cho vào.
- **FR-014**: Mọi mã lớp có trong `instructor_class_access` trước ngày bật PHẢI tự có **giấy phép chuyển tiếp** mở mọi game trả phí đến hết học kỳ đang diễn ra lúc bật (mặc định 30/6/2027).
- **FR-015**: Trước khi đổi kho sang riêng tư, trang công khai (trừ tệp khóa bản quyền) KHÔNG còn liên kết tới `github.com/thuyhuongctu/BizOn`; tài liệu nghiên cứu cần công khai PHẢI có địa chỉ công khai mới.
- **FR-016**: Bản deploy GitHub Pages PHẢI bỏ `specs/`, `.specify/`, `CLAUDE.md` (cùng các thư mục đã bỏ sẵn).
- **FR-017**: CI PHẢI vừa ngân sách phút của kho riêng tư: bộ test đầy đủ chạy khi PR rời chế độ nháp và khi gộp vào main, hủy lượt cũ khi có lượt mới; workflow trùng việc chuyển sang chạy tay.
- **FR-018**: Câu chữ «khoa học mở», «mã nguồn công khai» trên trang PHẢI sửa cho khớp kho riêng tư.
- **FR-019** *(câu chuyện 6, sau đợt khóa)*: Mã và tài nguyên game trả phí chỉ phục vụ qua máy chủ sau khi kiểm giấy phép.
- **FR-013** *(câu chuyện 4, sau đợt khóa)*: Cho chơi thử vòng 1 của game trả phí và tuần 1–2 Bến Phù Sa khi không có mã.

### Thực thể chính

- **Giấy phép**: đơn vị (tên, tên miền email giảng viên), loại (giấy phép, dùng thử), các game được mở, ngày bắt đầu, ngày hết hạn, số lớp tối đa, ghi chú hợp đồng.
- **Lớp có giấy phép**: mã lớp đã có (`instructor_class_access`) gắn thêm giấy phép.
- **Quyền nhớ trên máy**: mã lớp, các game được mở, hạn giấy phép, hạn nhớ ngoại tuyến.

## Tiêu chí thành công *(bắt buộc)*

- **SC-001**: 0 trang công khai còn hứa «mọi game miễn phí» hay «mỗi cơ sở dùng thử một học kỳ»; LICENSE, Chính sách, Giải pháp nêu cùng một danh sách Gói Khám phá.
- **SC-002**: 100 % trang trả phí trong danh sách hiện cổng khi không có mã; 0 trang miễn phí có cổng (đo bằng test Playwright trên toàn danh sách).
- **SC-003**: Sinh viên có mã lớp hợp lệ vào game trong ≤ 3 giây sau khi nhập mã, hoặc vào thẳng khi mở bằng `?lop=`.
- **SC-004**: 100 % lớp đang học khi bật khóa (CTU, UMK, KT330H) được cấp giấy phép trước ngày bật; không có báo cáo sinh viên bị chặn giữa học kỳ.
- **SC-006**: Sau khi kho riêng tư: 0 liên kết hỏng tới kho trên trang không thuộc hồ sơ; bizonland.com, bản app Android, sao lưu Supabase chạy bình thường trong 7 ngày đầu.
- **SC-005**: 0 lần sửa khối mã của tệp thuộc đợt khóa bản quyền (kiểm bằng so khác biệt: chỉ thêm dòng nạp script).

## Giả định

- Lab mẫu miễn phí là **CVP Lab** (`lab/cvp-studio.html`), Hương chọn ngày 29/11/2026.
- **Bản đồ tiên quyết** (`lab/bo-do-tien-quyet.html`) là công cụ đo nghiên cứu nên giữ miễn phí, để đo trước–sau không bị chặn.
- Các trang Văn phòng đội, Bến BizOn 3D (`hub-3d.html`), trang chủ là trang giới thiệu, giữ miễn phí.
- Gravity Lab đã chuyển hướng sang trang khác, không cần cổng riêng.
- Hạn nhớ quyền ngoại tuyến **10 ngày** (trong khoảng 7–14 ngày Hương duyệt).
- Bảng giá dự kiến trên `giai-phap.html` giữ nguyên; đặc tả này không đổi giá.
- Bảo vệ thật nằm ở máy chủ và LICENSE; cổng trình duyệt là «khóa cửa lịch sự», chấp nhận bị vượt cho tới câu chuyện 6.
- Kho riêng tư cần **GitHub Pro** (khoảng 4 USD/tháng) để GitHub Pages vẫn chạy; Hương tự mua và tự đổi chế độ kho. Bộ test đầy đủ hiện mất khoảng 21 phút; nếu vượt số phút có trong gói thì trả thêm theo phút. Hương đặt hạn mức chi tiêu.
- Tài liệu nghiên cứu công khai đặt mặc định ở một kho công khai mới chỉ chứa tài liệu (ví dụ `thuyhuongctu/BizOn-nghien-cuu`); Hương có thể chọn nơi khác (Zenodo, OSF).
- Hai kho lớp `BizOn-Classroom_KT330H*` không thuộc phạm vi này; Hương tự quyết có khóa không.
- Chính sách thanh toán của Google Play cho việc mở khóa nội dung bằng mã mua ngoài phải được đọc lại trước khi phát hành bản app có cổng; trong lúc chờ, bản app không hiện giá, không có đường dẫn mua.
