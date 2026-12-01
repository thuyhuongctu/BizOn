---
name: nhan-vat-di-chuyen
description: "Cho nhân vật BizOn đứng, đi, quay hướng và nói trong cảnh 3D hoặc video: chọn giữa tranh động (tờ sprite), tranh tĩnh nhiều dáng và mô hình có xương; chọn tờ theo hướng nhìn so với máy quay; khớp nhịp bước với tốc độ; giữ màu da, chiều cao và chỗ đứng cho khớp nhau. Dùng khi thêm nhân vật vào một cảnh 3D, làm MV hay phim có nhân vật đi lại, làm tờ sprite mới, hoặc khi nhân vật trông méo, trượt chân, lệch tông da, lơ lửng."
argument-hint: "[trang hoặc video] [nhân vật] [đứng|đi|nói]"
user-invocable: true
---

# Nhân vật di chuyển

Hướng dẫn làm việc của BizOn, viết từ mã và những lần làm hỏng trong chính kho này (Bến BizOn 3D, Bật Nghiệp 3D,
MV «The Symphony of Decisions»). Không chép từ nguồn ngoài. Mọi con số dưới đây lấy từ tệp được dẫn; đổi tệp thì sửa ở đây.

## 1. Chọn cách dựng nhân vật

| Cách | Có sẵn cho ai | Dùng khi | Đừng dùng khi |
|---|---|---|---|
| **Tranh động** (tờ sprite, `assets/character/tranh-dong/`) | Năm vai đội: đứng thở và ba hướng đi (trước, ngang, sau). Lumina, thầy Tu Phan, Tèo Soi: đứng và nói | Nhân vật phải đi lại, quay lưng, đi ngang; mặc định của Bến BizOn 3D | Cận cảnh lớn: mỗi khung chỉ cao 256 px |
| **Tranh tĩnh nhiều dáng** (`assets/character/`, `assets/character/advisors/`, `assets/dragon/teo-soi/`) | Lumina, thầy Tu Phan (đứng, giảng giải, chào, chỉ tay), Tèo Soi (hơn 30 dáng), cố vấn, doanh nghiệp, đối thủ | Nhân vật đứng một chỗ, cần nét mặt và màu da đúng bản đã duyệt | Nhân vật phải bước đi hoặc quay lưng |
| **Mô hình có xương** (`assets/models/nhan-vat/*.glb`) | Năm vai đội, Lumina, thầy Tu Phan | Chỉ khi chị yêu cầu, hoặc để thử (`?nv=3d`) | Mặc định: hình méo, chị đã bỏ ở MV 30/11/2026 («rất ghê») |

Quy tắc chọn nhanh: **năm vai đội dùng tranh động; Lumina và thầy Tu Phan dùng tranh tĩnh áo dài; Tèo Soi dùng bộ ảnh biểu cảm.**
Nhân vật không có tờ đi (hai cố vấn, Tèo Soi) thì đứng đón hoặc đứng tiễn, đừng kéo trượt trên mặt đất.

## 2. Mã có sẵn, dùng lại đừng viết mới

- `js/ben-bizon-tranh-dong.js` – `taoTranhDong(id, { cao, tocDi })`: tấm tranh dựng đứng, luôn quay về máy quay, tự chọn tờ và khung.
- `js/di-chuyen-3d.js` – `BizOnDiChuyen.create(...)`: cần điều khiển, WASD, máy quay sau lưng, thẻ «Vào», «Đi tới…». Không mang bối cảnh nào.
- `js/ben-bizon-dang-di.js` – mô hình có xương: đo tốc độ tự nhiên của clip, hoà trộn đứng, đi, chạy, ghép clip sang mô hình khác (`ghepClip`).
- `bizon-characters.js` – `makeCharacters(THREE).build(id)`: ba lớp tạo hình (mô hình, tranh dựng đứng, khối đất sét), tự lùi về lớp dưới khi tải hỏng.
- `scripts/3d/tach-nen-sprite.py` – biến đoạn phim nền xanh thành tờ sprite; `scripts/3d/thu-dau-sprite.py`, `scripts/3d/xoa-nen-sot.py` để sửa tờ đã có.
- `docs/prompt-nhan-vat-3d.md`, `assets/models/SOURCES.md` – prompt ảnh mẫu và nhật ký từng lần dựng.

## 3. Chọn tờ theo hướng nhìn

Tấm tranh luôn quay mặt về máy quay; **hướng của nhân vật** (`rotation.y`, mặt nhìn về +z khi bằng 0) quyết định dùng tờ nào.
Gọi `lech` là góc giữa hướng nhân vật và hướng từ nhân vật về máy quay:

| `|lech|` | Đang đi | Đứng yên |
|---|---|---|
| nhỏ (nhìn về máy quay) | `di-truoc` | `dung` (thở nhẹ, phát xuôi rồi ngược vì `quaLai`) |
| khoảng giữa | `di-ngang`; tờ gốc quay mặt sang phải, đi sang trái thì lật gương | khung đầu của `di-ngang` |
| lớn (quay lưng) | `di-sau` | khung đầu của `di-sau` |

Ngưỡng trong game: `0,27π` và `0,73π` (xem `capNhat` trong `js/ben-bizon-tranh-dong.js`). Khán giả đứng xem màn chiếu, nhân viên
vây quanh một người: cho quay lưng về máy quay thì ra đúng tranh sau lưng, không cần ảnh riêng.

## 4. Nhịp bước và tốc độ

- Tờ đi phát 24 khung mỗi giây, tờ đứng và nói 8 khung mỗi giây (trường `fps` trong tệp `.json` cạnh mỗi tờ).
- Tốc độ đi hợp với sải chân là **1,15 đơn vị mỗi giây**, chạy **2,1** (`TOC_DI`, `TOC_CHAY` trong `js/ben-bizon.js`). Kéo nhân vật
  nhanh hơn mà giữ nguyên nhịp khung thì bàn chân trượt; game nhân nhịp khung theo `tốc độ / 1,15`, kẹp trong 0,6–1,7.
- Dựng video theo từng khung: tính số khung thẳng từ thời gian (`floor(t × fps)`), đừng cộng dồn, để dựng lại đoạn nào cũng ra đúng hình.
- `prefers-reduced-motion: reduce` trên trang: nhân vật đứng ở khung đầu, không thở, không tự xoay.

## 5. Chiều cao, chỗ đứng, màu da

- Chiều cao trong cảnh: CEO 1,2 · CFO 1,12 · CMO 1,2 · COO 1,12 · Thư ký 1,1 · Lumina 1,14 · thầy Tu Phan 1,18 (`CAO_TRANH`).
  Tờ sprite có lề 5 % nên tấm tranh cao bằng số ấy nhân 1,05.
- Chân nhân vật đặt ở gốc tấm tranh, có bóng tròn mờ dưới chân. Ghép hình nhân vật lên một ảnh chụp từ trên cao thì cả đoàn
  trông lơ lửng: đặt nhân vật vào cảnh rồi chụp một khung thật.
- Ảnh nhóm: mọi người đứng **cùng khoảng cách tới máy quay**. Lệch một đơn vị ở khoảng cách năm đơn vị là chênh gần một phần năm chiều cao.
- Màu da đo trên ảnh trước khi ghép chung khung: năm vai đội có độ đậm màu da khoảng 0,48; tranh gốc thầy Tu Phan khoảng 0,30
  nên đứng cạnh trông tái. Tăng độ đậm riêng vùng da (hệ số 1,4–1,55), làm trên **bản sao**, không ghi đè ảnh gốc.
- Hai cố vấn không nhún nhảy theo nhịp: chỉ đổi dáng theo lời và đung đưa rất nhẹ. Năm vai đội và Tèo Soi được nhún.

## 6. Làm tờ sprite mới

1. Ảnh mẫu: vẽ lại từ tranh gốc, tay buông, giữ bảng tên. Đoạn nhìn từ sau **chỉ** đưa ảnh sau lưng làm mẫu; đoạn nhìn ngang
   **chỉ** đưa ảnh mặt trước. Đưa cả hai thì nhân vật xoay tại chỗ.
2. Quay 3 giây trên nền xanh lá; nhân vật mặc đồ xanh lá hoặc là Tèo Soi thì quay trên nền xanh dương.
3. `ffmpeg -i doan-phim.mp4 khung/%03d.png`, rồi `python3 scripts/3d/tach-nen-sprite.py khung/ ra/ <tên> <đầu> <cuối> …`
   (chế độ `di` tìm vòng lặp bước; chế độ `dung` ghi `"quaLai": true`).
4. Áo trắng trên nền xanh hay bị ám xanh và nền tối: làm phẳng nền và khử ánh xanh trước khi tách.
5. Lưu tệp mới cạnh tệp cũ (`-v2`, `-v3`), khai trong `BAN_MOI` của `js/ben-bizon-tranh-dong.js`, ghi một dòng vào `assets/models/SOURCES.md`.
6. Việc tốn tiền (Meshy, công cụ tạo video): báo chị số tiền và chờ chị duyệt trước khi chạy.

## 7. Lỗi đã gặp, kiểm trước khi báo xong

| Dấu hiệu | Nguyên nhân | Cách xử lý |
|---|---|---|
| Nhân vật đứng mà như đang bước ngang | Clip `Idle` của mô hình có xương là dáng xoay người bước | Đừng dùng mô hình; nếu buộc phải dùng thì lấy dáng đứng từ clip `Talk` chạy chậm |
| Hình méo, tay chân vẹo | Mô hình có xương dựng tự động | Dùng tranh động hoặc tranh tĩnh |
| Da Lumina, thầy Tu Phan tái | Tờ tranh động của hai cố vấn phóng lớn; hoặc tranh gốc đứng cạnh năm vai đội | Dùng tranh tĩnh áo dài, chỉnh độ đậm vùng da trên bản sao |
| Cả đoàn lơ lửng | Ghép hình lên ảnh nhìn từ trên cao | Chụp khung thật trong cảnh, có bóng dưới chân |
| Chiều cao chênh nhau | Đứng lệch khoảng cách tới máy quay | Xếp một hàng ngang |
| Chân trượt | Tốc độ kéo không khớp nhịp khung | Về 1,15 đơn vị mỗi giây hoặc nhân nhịp khung theo tốc độ |
| Chữ trên biển bị ngược | Máy quay đứng sau tấm biển | Xoay biển, hoặc đổi phía máy quay |
| Máy quay cắt đầu nhân vật khi họ đi tới | Máy quay đứng yên trước mặt | Cho máy quay đi theo sau hoặc đi bên cạnh |

Kiểm bằng mắt: chụp khung ở vài mốc rồi mở ảnh ra xem, gồm một khung nhân vật quay lưng và một khung cả nhóm. Kiểm bằng test:
`node scripts/run-tests.mjs tranh-dong`, `node scripts/run-tests.mjs dang-di`, `node scripts/run-tests.mjs ben-bizon`.
