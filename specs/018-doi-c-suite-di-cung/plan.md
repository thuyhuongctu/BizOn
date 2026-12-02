# Kế hoạch triển khai: Đội C-suite đi cùng sang các sa bàn 3D còn trống, và mục «Sa bàn 3D & logistics»

**Nhánh**: `claude/dac-ta-018-nhan-vat` (đặc tả) | **Ngày**: 02/12/2026 | **Đặc tả**: [spec.md](./spec.md)

## Tóm tắt

Đưa năm vai đội (CEO, CFO, CMO, COO, Thư ký) vào ba cảnh 3D đang có chỗ cho đội mà còn trống: phòng Hội đồng pitch, Bàn họp chiến lược, Xưởng gốm. Cảnh dùng đúng bộ tờ tranh động `-v2` của Bến BizOn.

Ba cảnh này nạp three.js kiểu cũ (biến toàn cục `THREE`), không import được module `js/ben-bizon-tranh-dong.js`. Vì vậy cần một tệp chung không module, `js/tranh-dong-co-dien.js`, có cùng luật chọn tờ và nhịp bước.

Sau đó thêm mục `games.html#sa-ban` và một mục menu, để mọi sa bàn 3D và nội dung logistics vào được trong ≤ 2 lần bấm.

## Bối cảnh kỹ thuật

- **Ngôn ngữ:** HTML, CSS, JavaScript chạy thẳng trên trình duyệt. three.js bản trong kho (`js/vendor/three.min.js`).
- **Không bước build.** Không thư viện mới, không dịch vụ ngoài, không tờ sprite mới.
- **Test:** `node scripts/run-tests.mjs` (Node + Playwright, máy chủ tĩnh cục bộ).
- **Hiệu năng:** tải tờ sprite sau khi cảnh hiện. Mỗi vai 1 tờ đứng hoặc đi khoảng 60–120 KB (bản `-v2`). Không chặn khung hình đầu.
- **Ràng buộc:** song ngữ VI/EN; `prefers-reduced-motion`; không tràn ngang ở 360–390 px; vùng chạm ≥ 44 px.

## Kiểm theo hiến chương

| Nguyên tắc | Ảnh hưởng | Cách giữ |
|---|---|---|
| I. Học qua quyết định có hệ quả | Phòng pitch: thấy rõ lượt vai giúp luyện thuyết trình theo vai | Người đứng lên khớp đoạn đồng hồ (FR-007) |
| II. Nói thật về công cụ và luật chơi | Thẻ ở mục Sa bàn ghi phần nào cần mã lớp từ 04/01/2027 | Câu chữ theo trang Chính sách. Không gọi Lumina hay Hội đồng là AI |
| **III. Trang tĩnh (không thương lượng)** | Thêm một tệp JS tĩnh, sửa vài trang | Không máy chủ, không build, chạy ngoại tuyến khi đã tải (thêm vào `sw.js`) |
| IV. Bảo vệ dữ liệu người học | Không đụng | Không gửi dữ liệu mới |
| V. Có test cho mỗi thay đổi | Mỗi PR một tệp test viết trước | Xem Kế hoạch PR |

**Hồ sơ quyền tác giả:**
- Không chạm `index.html` / `academia3d-v2.html` ngoài việc nối thêm một liên kết vào dòng `hp-tools-link` có sẵn (PR 3; dòng này có từ #1287).
- Không chạm `game.html`, `universe.html`, `js/site-nav.js`, `js/engine.js`.
- `js/ben-bizon-tranh-dong.js` (module của Bến BizOn) giữ nguyên.

## Thiết kế

### Tệp chung `js/tranh-dong-co-dien.js` (PR 1)

`window.BizOnTranhDong`:
- `tao(THREE, id, { cao, tocDi = 1.15, giam, anhTinh })` trả về `{ root, dat(x, z, huong), diToi(x, z), capNhat(dt, camera), sang(bool), mo(bool), dispose() }`.
- `chonTo(lech, dangDi)` là hàm thuần, xuất ra cho test Node. Ngưỡng `0,27π` / `0,73π` như `capNhat` trong `js/ben-bizon-tranh-dong.js`.

Luật dựng:
- **Tấm tranh:** `PlaneGeometry` dựng đứng, quay về máy quay, có bóng tròn mờ. Đi sang trái thì lật gương tờ `di-ngang`.
- **Nhịp khung:** tờ đi 24 khung mỗi giây, nhân theo `tốc độ / 1,15`, kẹp 0,6–1,7. Tờ đứng 8 khung mỗi giây, phát qua lại theo `quaLai` trong `.json`.
- **Ảnh tạm:** ảnh tĩnh `assets/character/solid/<vai>.webp` hiện trước. Tờ sprite tải xong thì thay vào; tải hỏng thì giữ ảnh tĩnh.
- **Giảm chuyển động:** khung đầu, không thở, `diToi` đặt thẳng tới đích.
- **Chiều cao:** `CAO_TRANH` (CEO 1,2 · CFO 1,12 · CMO 1,2 · COO 1,12 · Thư ký 1,1) × 1,05 × tỷ lệ cảnh.

### Câu chuyện 1 – phòng pitch (`lab/pitch-goi-von-3d.js`, `lab/pitch-goi-von.html`)

- Hàng đội ở trước bàn Hội đồng, cùng khoảng cách tới máy quay, quay lưng về máy quay (`huong` nhìn về bàn).
- API mới `luotVai(vai)`; `ceo_mo` và `ceo_chot` cùng ứng với `ceo`.
  - Vai được gọi đi tới điểm trước hàng 0,6 đơn vị, sáng lên, có vòng sáng dưới chân.
  - Vai cũ đi về chỗ; bốn người còn lại mờ đi (giống cách làm với Hội đồng).
- `lab/pitch-goi-von.html`: chỗ cập nhật đoạn (dòng ~467, `C.trangThai`) gọi `p3.luotVai(s.vai)` khi `s.vai` đổi, bọc trong `try` như lời gọi `p3.hoi` sẵn có.
- `lab/pitch-goi-von.html` nạp thêm `js/tranh-dong-co-dien.js` trước `lab/pitch-goi-von-3d.js`.

### Câu chuyện 2 – Bàn họp (`strategy-table-3d.html`)

- Năm nhân vật đứng sau ghế `chair_<VAI>` (lùi 0,35 đơn vị theo hướng ghế), mặt nhìn vào bàn.
- Bấm vào nhân vật (dò tia trên `root`) thì người đó quay ra máy quay 1,5 giây và hiện nhãn tên, vai VI/EN (nhãn HTML có `aria-live`).
- Tên vai lấy như Văn phòng đội: CEO Minh Long · CFO Thu Hà · CMO Mạnh Chi · COO Bảo Ngọc · Thư ký Gia Hân.

### Câu chuyện 3 – mục Sa bàn (`games.html`, `js/bizon-clay-nav.js`, `index.html`)

- `games.html`: `<section id="sa-ban" aria-labelledby="sa-ban-h">` có 8–10 thẻ, dữ liệu viết thẳng trong HTML để chạy khi chưa có JS:
  1. Cảng Cái Mép – Thị Vải (Bật Nghiệp 3D);
  2. Sa bàn Hộ Chiếu Sầu Riêng 3D;
  3. Video Cảng Cái Mép (`huong-dan.html#cang-cai-mep-moi`);
  4. Hành trình một trái sầu riêng;
  5. Dây chuyền sầu riêng;
  6. Phố Thị Trường 3D;
  7. Trụ sở diorama;
  8. Bàn họp chiến lược 3D (bí mật);
  9. Xưởng gốm 3D (bí mật);
  10. Phim «Đưa trái ra biển».
- Ảnh thẻ: dùng ảnh bìa có sẵn trong `assets/covers/` hoặc ảnh chụp trong kho. Thiếu ảnh nào thì chụp khung thật bằng Playwright và lưu tệp mới, không ghi đè ảnh gốc.
- Menu «Trò chơi»: thêm `{ href:'games.html#sa-ban', vi:'Sa bàn 3D & logistics', … }`, thành 5 trang con. Test menu đã đếm theo `BZ_SITE` từ #1288.
- Trang chủ: nối «· Sa bàn 3D & logistics →» vào dòng `hp-tools-link` sẵn có, không thêm dòng. Trang chủ vẫn ≤ 6 / ≤ 12 màn.

### Câu chuyện 4 – Xưởng gốm (`clay-factory-3d.html`)

- COO đi một vòng 4–6 điểm quanh các máy bằng `diToi` nối tiếp, dừng 2 giây ở mỗi điểm.
- Bốn vai đứng ở cửa, nhìn vào xưởng.

## Tệp sẽ chạm

```
js/tranh-dong-co-dien.js                     (mới, PR 1)
lab/pitch-goi-von-3d.js, lab/pitch-goi-von.html   (PR 1)
strategy-table-3d.html                       (PR 2)
games.html, js/bizon-clay-nav.js, index.html = academia3d-v2.html, css/cong-cu-bo-tro.css hoặc css riêng   (PR 3)
clay-factory-3d.html                         (PR 4)
sw.js                                        (mỗi PR)
test/tranh-dong-co-dien.test.js, test/pitch-doi-tranh-dong.test.js, test/ban-hop-doi.test.js,
test/sa-ban-3d.test.js, test/xuong-gom-doi.test.js   (mới)
```

**Bản 2D, v2, 3D của cùng game:**
- Phòng pitch chỉ có một bản (bản phẳng là chế độ của cùng trang).
- Hộ Chiếu Sầu Riêng không đổi mã, chỉ được dẫn tới từ mục Sa bàn.

## Rủi ro

- **Tờ quay lưng:** cảnh pitch nhìn từ sau đội nên năm tấm tranh gần như luôn ở góc lệch lớn. Chọn khung đầu `di-sau`; khi bước lên vẫn dùng `di-sau`. Chụp khung kiểm bằng mắt.
- **Tỷ lệ cảnh:** ba cảnh có đơn vị khác Bến BizOn. Đo chiều cao bàn và ghế từng cảnh để tính hệ số cảnh, ghi vào đầu mỗi tệp.
- **Máy yếu ở lớp:** nạp tờ sau khi cảnh hiện; đo `perf-profile` (SC-003).
