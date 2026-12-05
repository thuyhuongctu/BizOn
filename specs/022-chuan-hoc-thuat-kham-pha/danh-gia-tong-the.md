# Đánh giá tổng thể bizonland.com (05/12/2026, main ở `4eea8c51`, `sw.js` = `bizon-v1091`)

Ba phần rà chạy song song, chỉ đọc, không sửa tệp nào:
- (a) chuẩn học thuật của các trang nghiên cứu;
- (b) trải nghiệm và độ giữ chân khách trên 13 trang, đo bằng Playwright ở 1 440 × 900 và 390 × 844;
- (c) đối chiếu với các trang mô phỏng và giải thích tương tác quốc tế.

## A. Chuẩn học thuật

**Điểm đã tốt.**
- 10 DOI đều khớp siêu dữ liệu Crossref: Oh và cộng sự 2026, Capelo 2021, Kogut & Singh, Liñán & Chen, Hedges 2007, Koo & Li, Peng 2008, Zaheer, Dunning 1988, Anderson & Gatignon.
- Hai DOI Zenodo đều mở được.
- Mọi khẳng định nghiên cứu đã soát đều có bản tiếng Anh, và hai bản không lệch nhau.
- Có ORCID (`doi-ngu.html:145,188`).
- Mục giới hạn của đợt thử tháng 10 viết trung thực (`bang-chung.html:141-144, :169`).

| Mức | Vấn đề | Chỗ |
|---|---|---|
| Cao | Lời cam kết đạo đức không khớp thực tế. Trang hứa «hai ô đồng thuận riêng» và «không thu thông tin định danh», nhưng phiếu khảo sát chỉ có một ô (`#ks-consent-chk`), email được dùng để chia phiếu và lưu trong vết quyết định, còn Bật Nghiệp tự gửi kết quả mỗi vòng. Đợt thử tháng 10 không ghi đã duyệt hay được miễn xét duyệt đạo đức | `truong-hoc-thuat.html:385-386`; `khao-sat-online.html:98`; `thiet-ke-nghien-cuu.html:275,317,388`; `js/hoi-dap-data.js:230` |
| Cao | Mục giới hạn lỗi thời: vẫn ghi bài kiểm tra trước/sau là «đang chuẩn bị», trong khi đã chạy xong với d = −0,02 vì điểm chạm trần | `truong-hoc-thuat.html:421-424`; `bang-chung.html:134,186` |
| Cao | Ô số liệu nói quá dữ liệu: | `bang-chung.html:117,118,127,169,184,229` |
| | – «+0,90» là điểm của các vòng khác nhau, có tính cả điểm tham gia, không phải mức học thêm; | |
| | – ô r ≈ 0,31 không ghi khoảng tin cậy (CI 0,00–0,57 chỉ có trong bảng); | |
| | – điểm chấm theo bài luận nhóm, nên 40 sinh viên không độc lập với nhau, mà trang không nói; | |
| | – trang đọc điểm tăng là «xác nhận chu trình Kolb»; | |
| | – bài báo chí được xếp vào bằng chứng. | |
| Cao | Liên kết `CITATION.cff` trỏ vào kho riêng tư; câu «bốn kho công khai» chưa đúng; giấy phép độc quyền đứng cạnh chữ «khoa học mở» | `doi-ngu.html:193,245,252,267,268,152` |
| Cao | Tiêu đề «Đăng ký trước khi mở lớp đầu tiên» nhưng không có liên kết tới bản đăng ký (OSF hay AsPredicted) | `thiet-ke-nghien-cuu.html:374` |
| Vừa | Tài liệu tham khảo chưa theo APA 7: | `truong-hoc-thuat.html:437-456`; `thiet-ke-nghien-cuu.html:413-423`; `dinh-huong.html:668-680`; `khi-hau-dau-tu.html:268` |
| | – chỗ ghi `doi:`, chỗ ghi `https://doi.org`; | |
| | – danh sách không theo ABC mà lời chú lại gọi theo số thứ tự; | |
| | – có mục thiếu năm hoặc thiếu tác giả. | |
| Vừa | Trích dẫn trong bài và danh mục không khớp: | `truong-hoc-thuat.html:354,438-444`; `thiet-ke-nghien-cuu.html:414-423` |
| | – ma trận Bloom dùng bản sửa đổi (Anderson & Krathwohl 2001) nhưng chỉ liệt kê Bloom 1956; | |
| | – nhiều tài liệu có trong danh mục mà không được trích trong bài. | |
| Vừa | Chưa có các khung đánh giá Kirkpatrick, căn chỉnh kiến tạo (Biggs) hay khung thảo luận sau mô phỏng. Ma trận chuẩn đầu ra (CLO-A…E) chỉ nằm trong `docs/`, không có trang HTML nào dẫn tới | `docs/chuan-dau-ra-va-rubric.md:56-72` |
| Vừa | Không có lời khai nguồn tài trợ. Xung đột lợi ích (người sáng lập cũng là giảng viên đứng lớp) chỉ ghi ở hai chỗ, không có trên trang thiết kế nghiên cứu | `bang-chung.html:185`; `dinh-huong.html:650` |
| Vừa | Đợt Kendari (160 sinh viên, 19/11/2026) chưa cập nhật trạng thái | `bang-chung.html:205`; `index.html:364` |
| Thấp | Bài mẫu «xuất sắc» tự mâu thuẫn: giá vòng 3 vừa 25 nghìn vừa 22 nghìn | `truong-hoc-thuat.html:366` |
| Thấp | Mã bản thảo «P__» còn để trống; bản trích dẫn chỉ phủ Bật Nghiệp v1.3; `CITATION.cff` ghi «AI advisor» trong khi trang nói Lumina chạy theo luật; trang Đội ngũ không có danh mục ấn phẩm | `thiet-ke-nghien-cuu.html:397-404`; `doi-ngu.html:261` |

## B. Trải nghiệm và độ giữ chân khách

| Trang | Số màn (máy tính / điện thoại) | Liên kết nội bộ / số trang đích | KB tải (máy tính) | LCP (ms) | CLS (máy tính) | Bước kế tiếp rõ ngay màn đầu |
|---|---|---|---|---|---|---|
| index | 6,5 / 12,4 | 149 / 60 | 2 965 | 9 868 (đo lại: 152) | 0,17 | Có: 3 thẻ vai |
| games | 8,8 / **18,1** | 128 / 57 | 2 208 | 1 280 | **1,0** | Có: chip game |
| giai-phap | 5 / 9,9 | 100 / 36 | 922 | 168 | 0,02 | Có |
| giang-vien | 5,9 / 13,5 | 103 / 48 | 1 107 | 116 | 0,07 | Có |
| truong-hoc-thuat | 13 / **23,4** | 85 / 32 | 828 | 324 | 0,06 | Yếu: «In / PDF» |
| bang-chung | 9,8 / 18,2 | 91 / 33 | 722 | 240 | 0,06 | Không: chỉ «In trang» |
| tin-tuc | 3,9 / 6,4 | 102 / 39 | 538 | 180 | **0,37–1,0** | Chip lọc |
| hoi-dap | 3 / 4,1 | 84 / 32 | 538 | 176 | 0,37 | Không |
| doi-ngu | 7,3 / 15 | 87 / 32 | 1 034 | 352 | 0,06 | Không |
| lien-he | 2,7 / 4,4 | 83 / 32 | 744 | 216 | 0 | Chỉ email |
| hub-3d | 1,8 / 3,2 | 89 / 32 | 1 654 | 116 | 0,03 | Nút nhân vật |
| ben-phu-sa | 1,5 / 2,5 | 90 / 37 | 1 449 | 264 | 0,03 | «Bắt đầu» |
| khi-hau-dau-tu | 6 / 10,9 | 84 / 33 | 508 | 136 | 0 | Không |

**Không có lỗi:** không lỗi JS, không tràn ngang ở 1 440 và 390 px, 100 liên kết nội bộ đều mở được, CLS trên điện thoại bằng 0 ở mọi trang.

**Vấn đề:**
1. **Trang chủ không có chỗ «thử ngay».** Trang có 0 ô nhập; muốn tương tác thì phải rời trang để vào game.
2. **Trang chủ trỏ tới quá nhiều bản của một game.** Bến Phù Sa có 4 tệp, Hộ Chiếu có 3–4.
3. **`games.html` dài 18 màn trên điện thoại mà không có bộ lọc.**
4. **Hero xô lệch khi tải.** CLS 1,0 ở games và tin-tuc, do lớp `clay` gắn vào `body` muộn; mức này lúc có lúc không giữa các lần đo.
5. **Một số trang kết thúc mà không mời chơi.** hoi-dap, doi-ngu, khi-hau-dau-tu và bang-chung không có lời mời chơi ở màn đầu; câu trả lời trong hoi-dap không dẫn tới game nào.
6. **Hai trang nghiên cứu rất dài** (23 và 18 màn trên điện thoại) mà không có mục lục dính.
7. **Dấu bản quyền chéo đè lên chữ hero; không có ô tìm kiếm chung.**

**Đã tốt:**
- Thẻ theo vai ngay màn đầu.
- Hành trình Bậc 1→3.
- Có số liệu tạo niềm tin (n = 40, 49 cặp, 160 sinh viên Kendari).
- Khối «Tin mới».
- Trang khi-hau-dau-tu có mẫu tự kiểm tra ba câu, rồi mời «Thử trong BizOn».
- Chưa có chỗ «chơi tiếp từ lần trước».

Bằng chứng của phần B (số đo, ảnh chụp và các script Playwright đã dùng) nằm trong thư mục tạm của phiên làm việc, không đưa vào kho.

## C. Đối chiếu quốc tế (đã kiểm từng trang ngày 05/12/2026)

| Mẫu | Ở đâu | Áp vào BizOn |
|---|---|---|
| Ô «Trích dẫn» APA + BibTeX, giấy phép, ngày cập nhật, lịch sử phiên bản | Our World in Data | Ô trích dẫn ở mỗi trang nghiên cứu và trang game |
| Mỗi kết quả ghi loại nghiên cứu, n, giới hạn, DOI | Labster Efficacy; bài viết «What is a business simulation» của Capsim | Thẻ bằng chứng chuẩn hóa trên `bang-chung.html` |
| Kể chuyện một lớp thật đã ẩn danh: biểu đồ, bảng, câu hỏi thảo luận | Capsim «Capstone Wrapped» | «Một lớp, từng vòng» |
| Thẻ game chuẩn: tác giả, tóm tắt, môn học, chuẩn đầu ra, cách đo thành công, nút Chơi, nhiều ngôn ngữ | MIT Sloan Teaching Resources; Cesim FAQ | Thẻ game trên `games.html` |
| Chơi thử không cần đăng ký và một trang ghi chú giảng dạy | Harvard Business Publishing; MIT Sloan | Thử 30 giây và ghi chú giảng dạy |
| Mở bằng câu hỏi, chuỗi «Nhưng…», kết bằng «Dữ liệu và phương pháp» | The Pudding | Bài giải thích tương tác |
| Thuật ngữ bấm mở tại chỗ | Nicky Case (Nutshell, explorabl.es) | `<details>` cho Incoterms, MRL, L/C |

Đáng chú ý: Cesim đã có giao diện tiếng Việt và chạy cuộc thi Cesim Elite Vietnam, nên đây là đối thủ trực tiếp trong khu vực.
