# Việc – Đặc tả 019 Hoạt cảnh «Một vòng pitch mẫu»

- [X] T001 `lab/pitch-goi-von-3d.js`: tùy chọn `mayQuay(t, cam)` (chỉ dùng khi dựng video; trang thật không đổi).
- [X] T002 `scripts/video/hoat-canh-pitch/canh.html`: cảnh 1920×1080, đồng hồ ảo, chữ tựa, phụ đề người nói, thẻ kết, pháo giấy.
- [X] T003 `scripts/video/dung-hoat-canh-pitch.mjs`: mốc theo độ dài bản thu thật, máy quay theo cảnh, trộn giọng + chuông + nhạc, phụ đề VI/EN.
- [ ] T004 Dựng hai bản VI/EN, kiểm bằng `scripts/kiem-video.mjs`, xem ảnh các mốc.
- [ ] T005 Gắn vào `lab/pitch-goi-von.html` (mục «Xem hoạt cảnh mẫu», đổi theo ngôn ngữ) và `am-nhac.html`.
- [ ] T006 `test/hoat-canh-pitch.test.js`; `khong-deploy.txt` (bản 1080p); `sw.js` +1; html-validate 0 lỗi.

## Câu chuyện 3 – Sa bàn đất sét

- [X] T007 `test/pitch-sa-ban.test.js` (viết trước): sa bàn dựng, màn chiếu, đèn rọi, khán giả, điện thoại không bóng, `?saban=0`.
- [X] T008 `lab/pitch-sa-ban-3d.js`: đế, sàn, tường, cửa sổ sông Hậu, bục, thảm, màn chiếu, giàn đèn, khán đài, cây, đồng hồ, chuông, bảng tên.
- [X] T009 Nối vào `lab/pitch-goi-von-3d.js` (`opts.saBan`, `opts.doan`, `opts.bong`, `trinhChieu`, `voTay`) và `lab/pitch-goi-von.html`; `sw.js` lưu sẵn.
- [ ] T010 Dựng lại hoạt cảnh VI/EN trong sa bàn (mở bằng toàn cảnh từ trên cao, màn chiếu theo phần, vỗ tay lúc kết).
