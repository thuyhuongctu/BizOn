# Đặc tả tính năng: Chuẩn học thuật minh bạch và lối khám phá giữ chân khách cho bizonland.com

**Nhánh**: `claude/chuan-hoc-thuat-kham-pha`

**Ngày tạo**: 05/12/2026

**Trạng thái**: Bản nháp, đã làm rõ, chờ chị duyệt

**Đầu vào**: Chị nhắn ngày 05/12/2026: «Review tổng thể trang web và nâng cấp thêm chuẩn học thuật nhưng đột phá và sáng tạo, thu hút khách ở lại khám phá».

Bản rà đầy đủ, kèm số đo và chỗ dẫn từng dòng, nằm ở [danh-gia-tong-the.md](danh-gia-tong-the.md).

## Hiện trạng (đo ngày 05/12/2026, main ở `4eea8c51`, `bizon-v1091`)

**Học thuật.**
- 10/10 DOI đã soát đều khớp Crossref. Song ngữ VI/EN không lệch. Có ORCID.
- Có 5 chỗ sai lệch nặng:
  1. Lời cam kết đạo đức («hai ô đồng thuận riêng», «không thu thông tin định danh») không khớp phiếu thật. Phiếu chỉ có một ô `#ks-consent-chk`, có thu email, và Bật Nghiệp tự gửi kết quả mỗi vòng.
  2. Mục giới hạn chưa ghi kết quả trước/sau tháng 10 (d = −0,02, điểm chạm trần).
  3. Ô số liệu nói quá dữ liệu:
     - «+0,90» là điểm của các vòng khác nhau, không đo mức học thêm;
     - ô r ≈ 0,31 không ghi khoảng tin cậy;
     - không nói 40 sinh viên chấm theo nhóm, nên không độc lập với nhau;
     - báo chí được xếp vào mục «bằng chứng».
  4. `CITATION.cff` trỏ vào kho riêng tư.
  5. Tiêu đề «Đăng ký trước» nhưng không có liên kết tới bản đăng ký nào.
- Tài liệu tham khảo chưa theo APA 7 thống nhất.
- Không có ô «Trích dẫn trang này», lời khai tài trợ, ma trận căn chỉnh chuẩn đầu ra trên trang, hay khung Kirkpatrick.

**Giữ chân khách.**
- Không lỗi JS, không tràn ngang, không liên kết hỏng.
- Trang chủ có 0 chỗ tương tác tại chỗ.
- Bến Phù Sa có 4 tệp được nối từ trang chủ.
- `games.html` dài 18,1 màn trên điện thoại mà không có bộ lọc.
- CLS 1,0 ở games và tin-tuc, có lúc có lúc không.
- 4 trang (hoi-dap, doi-ngu, khi-hau-dau-tu, bang-chung) không mời chơi.
- Hai trang nghiên cứu dài 18–23 màn trên điện thoại, không có mục lục.
- Chưa có chỗ «chơi tiếp từ lần trước».
- Mẫu tốt đã có, dùng lại được: khối tự kiểm tra ba câu rồi «Thử trong BizOn» của `khi-hau-dau-tu.html`.

**Đối chiếu quốc tế.** Bảy mẫu đáng học, theo thứ tự lợi ích:
1. Ô trích dẫn (Our World in Data).
2. Thẻ bằng chứng ghi loại nghiên cứu, n và giới hạn (Labster, Capsim).
3. Câu chuyện một lớp thật (Capsim Wrapped).
4. Thẻ game chuẩn (MIT Sloan, Cesim).
5. Chơi thử không cần đăng ký và ghi chú giảng dạy (Harvard Business Publishing).
6. Chuỗi «Nhưng…» (The Pudding).
7. Thuật ngữ bấm mở tại chỗ (Nicky Case).

## Câu chuyện người dùng

### Câu chuyện 1: Bằng chứng trung thực, kiểm được (P1)

Lãnh đạo khoa, giảng viên đồng nghiệp hay người phản biện mở `bang-chung.html`, `truong-hoc-thuat.html` hoặc `thiet-ke-nghien-cuu.html`. Họ thấy mỗi con số đi kèm đúng điều nó đo, độ bất định và giới hạn. Lời cam kết đạo đức khớp với dữ liệu thật được thu. Mọi liên kết tài liệu đều mở được với người ngoài.

**Vì sao P1**: một chỗ nói quá bị người phản biện bắt được thì cả nền tảng mất uy tín. Đây là nền cho mọi nâng cấp khác.

**Cách thử độc lập**: chỉ sửa chữ và liên kết trên 4–5 trang, không thêm tính năng. Test đọc mã HTML và mở trang là kiểm được.

**Kịch bản nghiệm thu**:
1. **Cho** ô số liệu đầu tiên ở `bang-chung.html`, **khi** đọc, **thì** nhãn ghi đó là chênh lệch điểm giữa các vòng (có tính điểm tham gia), không gọi là «tiến bộ học tập».
2. **Cho** ô r ≈ 0,31, **khi** đọc, **thì** thấy ngay khoảng tin cậy 95 % và cỡ mẫu trong ô.
3. **Cho** mục giới hạn, **khi** đọc, **thì** có kết quả trước/sau tháng 10/2026 (d = −0,02, điểm chạm trần) kèm ngày, và có câu nói điểm chấm theo nhóm nên không độc lập.
4. **Cho** khối đạo đức ở `truong-hoc-thuat.html`, **khi** so với `khao-sat-online.html` và game, **thì** lời mô tả khớp đúng số ô đồng thuận, dữ liệu thu (có email hay không) và lúc dữ liệu rời máy.
5. **Cho** mọi liên kết tới `CITATION.cff` và kho mã, **khi** mở lúc chưa đăng nhập, **thì** không gặp 404.
6. **Cho** tiêu đề về đăng ký trước, **khi** đọc, **thì** hoặc có liên kết tới bản đăng ký kèm ngày, hoặc chữ nói đúng tình trạng thật.
7. **Cho** bài mẫu «xuất sắc» ở `truong-hoc-thuat.html`, **khi** đọc, **thì** các con số giá tự nhất quán.
8. **Cho** mục báo chí, **khi** tìm, **thì** nó không còn nằm dưới tiêu đề «bằng chứng».

Chuẩn đầu ra: phục vụ người đánh giá chương trình, không gắn CLO.

### Câu chuyện 2: Thử 30 giây ngay trên trang chủ (P1)

Khách lần đầu vào trang chủ ra một quyết định kinh doanh thật ngay tại trang. Ví dụ: định giá một container sầu riêng sang Trung Quốc. Họ thấy kết quả tức thì kèm một câu «Vì sao?», rồi được mời «Chơi trọn vòng», mở game với lựa chọn vừa rồi đã điền sẵn.

**Vì sao P1**: theo phần rà, trang chủ có 0 chỗ tương tác. Đây là đòn bẩy lớn nhất để khách ở lại, và cũng là mẫu «chơi thử không cần đăng ký» của Harvard Business Publishing và MIT.

**Cách thử độc lập**: một khối mới trên trang chủ cùng một tham số URL ở game đích. Bỏ đi thì trang chủ vẫn như cũ.

**Kịch bản nghiệm thu**:
1. **Cho** khách ở trang chủ (360 px hoặc 1 440 px), **khi** cuộn tới khối «Thử 30 giây», **thì** thấy một câu hỏi, 3–4 lựa chọn là nút `type="button"`, và không phải đăng nhập.
2. **Khi** bấm một lựa chọn, **thì** trong 100 ms hiện kết quả (con số và một câu giải thích dựa trên luật của game đích), đọc được bằng trình đọc màn hình (`aria-live`).
3. **Khi** bấm «Chơi trọn vòng», **thì** mở game đích với lựa chọn đó đã điền sẵn qua tham số URL.
4. **Cho** giảm chuyển động, bàn phím, VI/EN, giao diện sáng/tối và Aqua/Đất sét, **thì** khối vẫn dùng được, tương phản ≥ 4,5 : 1.
5. **Cho** trang chủ sau khi thêm khối, **thì** vẫn đạt `test/gon-trang-chu.test.js` và `test/trang-chu-8-khoi.test.js` (giới hạn chiều cao hiện hành) cùng CLS < 0,1.

Chuẩn đầu ra: CLO-A (giá và cầu) hoặc CLO-D (thâm nhập quốc tế), tùy chủ đề chị chọn.

### Câu chuyện 3: Trích dẫn được, chuẩn APA 7 (P2)

Nhà nghiên cứu hay sinh viên làm luận văn muốn trích BizOn. Mỗi trang nghiên cứu và mỗi trang game chính có ô «Trích dẫn trang này»: APA 7 và BibTeX, có nút chép, kèm dòng giấy phép và ngày cập nhật. Danh mục tài liệu tham khảo trên mọi trang theo cùng một chuẩn.

**Cách thử độc lập**: một mô-đun JS nhỏ dùng chung (`js/trich-dan.js`) cùng dữ liệu trích dẫn. Test kiểm định dạng.

**Kịch bản nghiệm thu**:
1. **Cho** `bang-chung.html`, **khi** bấm «Trích dẫn», **thì** hiện chuỗi APA 7 và BibTeX đúng tác giả, năm, tên, URL; bấm «Chép» thì chuỗi vào bộ nhớ tạm.
2. **Cho** mọi danh mục tài liệu tham khảo:
   - DOI ghi dạng `https://doi.org/…`;
   - danh mục theo ABC;
   - không có mục thiếu năm hay thiếu tác giả;
   - mọi mục trong danh mục đều được trích trong bài, và ngược lại.
   Một test quét tự động kiểm các điều này.
3. **Cho** ma trận Bloom, **thì** danh mục có Anderson & Krathwohl (2001).
4. **Cho** trang `doi-ngu.html`, **thì** có danh mục ấn phẩm, cùng lời khai tài trợ và xung đột lợi ích.

### Câu chuyện 4: Tìm game nhanh, chơi tiếp từ lần trước (P2)

Sinh viên quay lại trang và thấy dải «Tiếp tục hành trình»: game chơi gần nhất và bậc đã đạt, đọc từ ván lưu trên máy. Ở `games.html` có chip lọc dính theo thời lượng, bậc, vai, 2D/3D. Mỗi game có một nút «Chơi» chính; các bản khác gom vào «Bản khác».

**Cách thử độc lập**: chỉ đụng `games.html` và một dải nhỏ trên trang chủ; không đổi game.

**Kịch bản nghiệm thu**:
1. **Cho** trang chủ, **thì** mỗi game có đúng một liên kết «Chơi» chính, và bản khác nằm ở `games.html`.
2. **Cho** `games.html` ở 390 px, **khi** bấm chip «3D», **thì** chỉ còn game 3D, URL giữ bộ lọc (`?loc=3d`), và trình đọc màn hình đọc được số game còn lại.
3. **Cho** máy đã có ván lưu của một game, **khi** mở trang chủ, **thì** thấy dải «Tiếp tục» dẫn đúng game ấy; máy chưa có ván lưu thì không hiện dải.
4. **Cho** `games.html` và `tin-tuc.html`, **khi** tải, **thì** CLS < 0,1 ở cả 5 lần đo liên tiếp.

### Câu chuyện 5: Đường học thuật dễ đọc: căn chỉnh, Kirkpatrick, mục lục (P2)

Giảng viên cần biết mỗi hoạt động trong game nhắm chuẩn đầu ra nào và được đánh giá ra sao. Họ mở `truong-hoc-thuat.html` và thấy:
- ma trận CLO → hoạt động → cách đánh giá, lấy từ `docs/chuan-dau-ra-va-rubric.md`;
- bảng bốn mức Kirkpatrick nối với công cụ đo đang có;
- một mục lục dính để nhảy giữa các phần trên trang dài.

**Kịch bản nghiệm thu**:
1. **Cho** `truong-hoc-thuat.html`, **thì** có bảng CLO-A…E × hoạt động × đánh giá, có `th scope`, khớp `docs/chuan-dau-ra-va-rubric.md`.
2. **Thì** có bảng Kirkpatrick bốn mức (Phản ứng, Học, Hành vi, Kết quả), mỗi mức ghi công cụ đo đang có và tình trạng (đã đo / chưa đo).
3. **Cho** 390 px, **khi** cuộn, **thì** mục lục thu gọn được, và chiều cao trang không tăng quá 1 màn.
4. **Thì** có trích Biggs (1996) và một khung thảo luận sau mô phỏng, nằm trong danh mục APA.

### Câu chuyện 6: Bài khám phá «Nhưng…»: một container sầu riêng bị trả về (P3)

Khách đọc một bài giải thích tương tác theo kiểu The Pudding:
- mở bằng câu hỏi;
- mỗi lần cuộn là một lớp «Nhưng…» mới: mức dư lượng tối đa (MRL), mã vùng trồng, Incoterms, thanh toán L/C;
- thuật ngữ bấm mở tại chỗ;
- kết bằng «Dữ liệu và phương pháp» kèm nguồn, ba câu tự kiểm tra, và «Thử trong Hộ Chiếu Sầu Riêng».

Mẫu tự kiểm tra kèm «Thử trong game» cũng được gắn vào cuối hoi-dap, doi-ngu và bang-chung.

**Kịch bản nghiệm thu**:
1. **Cho** trang mới, **thì** mỗi lớp có ít nhất một nguồn chính thống: văn bản pháp quy, cơ quan kiểm dịch, hoặc ICC cho Incoterms 2020. Mọi số liệu đều có nguồn.
2. **Khi** bấm một thuật ngữ, **thì** định nghĩa mở tại chỗ bằng `<details>`, không rời trang.
3. **Thì** trang kết thúc bằng ba câu tự kiểm tra có phản hồi tức thì và nút mở game.
4. **Thì** bốn trang hoi-dap, doi-ngu, bang-chung, khi-hau-dau-tu đều kết thúc bằng một lời mời chơi đúng chủ đề.

Chuẩn đầu ra: CLO-D.

### Câu chuyện 7: «Một lớp, từng vòng»: câu chuyện lớp thật (P3)

Khách xem câu chuyện một lớp đã ẩn danh theo kiểu Capsim Wrapped. Câu chuyện gồm:
- biểu đồ điểm và quyết định theo vòng, có bảng dữ liệu đi kèm;
- ba khoảnh khắc quyết định;
- câu hỏi thảo luận sau buổi học;
- dòng «mọi con số đã đối chiếu với báo cáo».

Chỉ dùng số liệu tổng hợp đã công bố trên `bang-chung.html`, mức đội trở lên.

**Kịch bản nghiệm thu**:
1. **Thì** không có tên, email hay mã sinh viên; mọi con số khớp `bang-chung.html`.
2. **Thì** biểu đồ có bảng dữ liệu thay thế cho trình đọc màn hình.

## Yêu cầu

- **FR-001** Mọi con số trên trang bằng chứng ghi rõ nó đo gì, cỡ mẫu, khoảng tin cậy nếu có, và giới hạn (câu chuyện 1).
- **FR-002** Lời cam kết đạo đức và dữ liệu mô tả đúng cách thu hiện nay (một ô đồng thuận, email chỉ để chia phiếu, gửi mỗi vòng khi có mã lớp); đợt tháng 10/2026 ghi là phân tích hồi cứu, chưa qua hội đồng. Không đổi cách thu, không đổi cơ sở dữ liệu (câu chuyện 1, làm rõ 1).
- **FR-003** Khối «Thử 30 giây» tính kết quả bằng `DurianEngine` và `DurianData` của Hộ Chiếu Sầu Riêng, không bịa công thức riêng. Hai tệp này chỉ tải khi khối sắp vào màn hình (câu chuyện 2, làm rõ 4).
- **FR-004** Ô trích dẫn sinh từ một nguồn dữ liệu duy nhất; APA 7 và BibTeX hợp lệ (câu chuyện 3).
- **FR-005** Bộ lọc và dải «Tiếp tục» chỉ đọc `localStorage`, không gửi dữ liệu đi đâu (câu chuyện 4).
- **FR-006** Mọi tính năng mới: song ngữ VI/EN; chạy được bằng bàn phím; tôn trọng giảm chuyển động; không tràn ngang ở 360–390 px; `html-validate` 0 lỗi.
- **FR-007** Trang tĩnh, không thêm thư viện ngoài (nguyên tắc III của hiến chương).
- **FR-008** Mỗi PR có test viết trước; `index.html` trùng byte `academia3d-v2.html`; nâng `CACHE`.

## Tiêu chí thành công

- **SC-001** Còn 0 chỗ sai lệch mức Cao trong `danh-gia-tong-the.md` mục A (soát lại bằng test và đọc tay).
- **SC-002** Trang chủ có ≥ 1 tương tác tại chỗ. Đo bằng Playwright: chuỗi «bấm lựa chọn → Chơi trọn vòng» mở đúng game với tham số.
- **SC-003** `games.html` ở 390 px: sau một lần bấm chip, phần cần cuộn còn ≤ 8 màn.
- **SC-004** CLS < 0,1 trên games, tin-tuc, hoi-dap ở 5 lần đo liên tiếp.
- **SC-005** Mọi trang có danh mục tài liệu đều qua test quét APA 7 (dạng DOI, ABC, đủ trường, trích khớp danh mục).
- **SC-006** 0 trang trong nhóm Nghiên cứu và Hỏi đáp kết thúc mà không có lời mời chơi.

## Làm rõ

Chị trả lời ngày 05/12/2026, chọn đúng bốn phương án em đề xuất:

1. **Đạo đức: ghi đúng thực tế.** Lời cam kết đổi cho khớp cách thu hiện nay:
   - một ô đồng thuận;
   - email chỉ dùng để chia phiếu;
   - Bật Nghiệp gửi kết quả mỗi vòng khi lớp có mã.
   Đợt tháng 10/2026 được ghi là «dữ liệu lớp học thường quy, phân tích hồi cứu, chưa qua hội đồng đạo đức». Không đổi cách thu, không đổi cơ sở dữ liệu. FR-002 sửa theo.
2. **Đăng ký trước: sửa chữ, em soạn hồ sơ OSF.**
   - Tiêu đề đổi thành «Kế hoạch phân tích lập trước (chưa đăng ký)».
   - Em soạn `docs/nghien-cuu/osf-dang-ky-truoc.md` theo mẫu OSF Preregistration để chị tự nộp.
   - Khi có liên kết, em gắn vào trang trong một PR nhỏ.
3. **Tài trợ: không có tài trợ bên ngoài.** Lời khai, ghi trên `doi-ngu.html`, `bang-chung.html`, `thiet-ke-nghien-cuu.html`: «Không nhận tài trợ bên ngoài. Tác giả đồng thời là giảng viên đứng lớp và là người phát triển BizOn».
4. **Thử 30 giây: định giá container sầu riêng, nối sang Hộ Chiếu Sầu Riêng.**
   - Engine (`lab/ho-chieu-sau-rieng-engine.js`) không cho đặt giá tự do: giá bán là giá vựa (`depotPrice`) nhân hệ số của kênh (`priceMult`).
   - Vì vậy câu hỏi là «Bán container này qua kênh nào, được giá bao nhiêu?». Ba hoặc bốn kênh lấy từ `DurianData.channels`: nội địa, tiểu ngạch, chính ngạch tươi (cần mã vùng trồng và đóng gói), đông lạnh.
   - Kết quả tính bằng chính `DurianEngine`: giá nhận được, chi phí, rủi ro bị trả về nếu thiếu giấy tờ.
   - «Chơi trọn vòng» mở `lab/ho-chieu-sau-rieng.html?thu=<kênh>`. Bản v2 và 3D đọc cùng tham số.

## Giả định

- Trang chủ để **một nút «Chơi» chính mỗi game**; các bản khác (v2, v8, 3D…) chuyển sang `games.html`. Chị chưa được hỏi điều này; nếu chị muốn giữ như cũ thì PR 4 chỉ thêm bộ lọc.
- Dấu bản quyền chéo trên hero là chủ ý của chị nên giữ nguyên; chỉ nêu trong bản rà.
- «Một lớp, từng vòng» chỉ dùng số liệu tổng hợp đã công bố, nên không phát sinh vấn đề đạo đức mới.
- Câu chuyện 1 dùng đúng số liệu đã có trong kho (bảng `bang-chung.html:169`), không phân tích lại dữ liệu thô.
- Các khối mới có giao diện mới (Thử 30 giây ở câu chuyện 2, bài «Nhưng…» ở câu chuyện 6) sẽ có ba bản demo để chị chọn trước khi làm, theo quy tắc ba hướng thiết kế.

## Ngoài phạm vi

- Đổi cơ sở dữ liệu Supabase thật.
- Đăng ký OSF hay tạo DOI Zenodo thay chị: em chỉ soạn sẵn hồ sơ, chị tự nộp.
- Ô tìm kiếm cho toàn trang (để đặc tả sau).
- Sửa luật chơi của các game.
