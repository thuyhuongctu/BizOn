# Kế hoạch triển khai: Màn hình lớp học báo «đội cần giúp»

**Nhánh**: `claude/doi-can-giup` | **Ngày**: 2026-11-30 | **Đặc tả**: [spec.md](spec.md)

## Tóm tắt

Màn hình lớp học (`man-hinh-lop-hoc.html`) đã có tiến độ từng đội, nhưng giảng viên phải tự dò đội nào chậm. Tính năng này
thêm dấu hiệu ⏳ (chờ lâu ở một vòng), ⏬ (tụt từ 2 vòng) và ✓ (xong), cùng danh sách «Đội cần giúp» chỉ giảng viên thấy.
Ý tưởng lấy từ Agent Standup (MIT; chỉ lấy ý tưởng, không chép mã).

- **PR 1 (P1):** chỉ dùng dữ liệu đang có, không thêm lượt gọi máy chủ, không migration.
- **PR 2 (P2):** nhịp «còn thao tác» (💤) và số lần nộp lại vòng của Bật Nghiệp (♻), cần một migration Hương áp.

## Bối cảnh kỹ thuật

- **Công nghệ:** trang tĩnh, JavaScript không build. Màn hình lớp học làm mới 20 giây một lần (`js/man-hinh-lop-hoc.js`),
  đọc `bizon_live_progress_class` (Bến Phù Sa, Hộ Chiếu Thương Hiệu, Hộ Chiếu Sầu Riêng) và `bizon_submissions_v2`
  (Bật Nghiệp, bản mới nhất mỗi đội × vòng, có `created_at`).
- **Tính nhịp lớp (FR-002), quyết định:**
  - Bật Nghiệp: lấy chênh lệch `created_at` giữa hai vòng liên tiếp của cùng một đội.
  - Ba game có `live_progress`: bảng chỉ giữ dòng mới nhất mỗi sinh viên, nên màn hình **tự ghi lại** lúc thấy một đội
    sang vòng mới qua các lần làm mới (lưu `sessionStorage` theo lớp × game; mất khi đóng tab là chấp nhận được).
  - Ngưỡng = max(6 phút, 2 × trung vị các khoảng đã thấy). Dưới 3 khoảng thì dùng mặc định từng game
    (Bến Phù Sa 3 phút/tuần, Hộ Chiếu 6 phút/quý hay vụ, Bật Nghiệp 8 phút/vòng); các số này vẫn chịu sàn 6 phút.
  - Thời gian chờ = bây giờ − `updated_at` (hoặc `created_at` của lần nộp mới nhất); mốc «bây giờ» không sớm hơn lần
    cập nhật mới nhất của lớp, nên không có thời gian âm.
- **Tệp mới:**
  - `test/doi-can-giup.test.js` (PR 1): hàm thuần trong Node + Playwright trên `man-hinh-lop-hoc.html` với máy chủ giả lập.
  - `supabase/migrations/20261203000000_doi_can_giup.sql` (PR 2): cột `last_active` trên `live_progress`,
    RPC `bizon_live_progress_nhip(p_class_code, p_game)` (sinh viên gửi nhịp, giới hạn 1 lần/60 giây ở máy chủ),
    trả thêm `last_active` trong `bizon_live_progress_class`, và RPC chỉ chủ lớp `bizon_bn_so_lan_nop(p_class_code)`
    trả (team_name, round_number, so_lan).
  - `test/sql/doi_can_giup_smoke.sql`, `test/doi-can-giup-p2.test.js` (PR 2).
- **Tệp sửa:**
  - PR 1: `js/man-hinh-lop-hoc-data.js` (hàm `danhDau(teams, game, now, nhip)` và `nguong(...)`), `js/man-hinh-lop-hoc.js`
    (vẽ dấu hiệu, danh sách, nút 👁, `?gv=1`, nhớ lựa chọn trong `localStorage['bizon-lop-gv']`), `man-hinh-lop-hoc.html`
    (CSS và chỗ đặt danh sách), `sw.js`.
  - PR 2: `js/live-progress.js` (nhịp 2 phút khi có thao tác), `js/instructor-api.js` (hàm đọc số lần nộp),
    `js/man-hinh-lop-hoc-data.js`, `js/man-hinh-lop-hoc.js`, `sw.js`.
- **Không chạm:** trang game thuộc hồ sơ bản quyền (`ben-phu-sa*.html`, `brand-passport.html`, `BizOn Game 3D.html`,
  `game.html`, …) và `js/engine.js`, `app.js`, `backend.js`, `js/aibis/*`. Nhịp 💤 nằm trong `js/live-progress.js`, tệp
  dùng chung đã được các trang nạp sẵn. Không chạm Hành trình 3 bậc và các Lab (đặc tả ghi ngoài phạm vi).
- **Hiệu năng:** PR 1 không thêm lượt gọi mạng (SC-002). PR 2 thêm tối đa một lượt gọi mỗi 2 phút mỗi sinh viên đang
  thao tác (lớp 40 sinh viên ≈ 20 lượt/phút).

## Kiểm theo hiến chương

| Nguyên tắc | Ảnh hưởng | Cách giữ |
|---|---|---|
| I. Học là chính | Giúp giảng viên can thiệp đúng lúc; không đổi luật chơi, điểm số | Dấu hiệu chỉ đọc, không chấm điểm, không phạt đội. |
| II. Nói thật | Dấu hiệu là ước lượng | Ghi rõ «chờ N phút ở vòng R», lời trung tính («có thể cần giúp»), không ✗, không xếp hạng «kém». |
| III. Trang tĩnh (không thương lượng) | Không đổi | Tính ở trình duyệt; PR 2 chỉ thêm RPC trên Supabase sẵn có. |
| IV. Có test | Hai PR | Test viết trước và thấy hỏng; Postgres cục bộ cho migration. |
| V. Dữ liệu tối thiểu | PR 2 thêm `last_active` | Chỉ một mốc giờ, không ghi thao tác cụ thể; RPC chỉ chủ lớp đọc; không trả email; dòng cũ vẫn tự xoá sau 30 ngày. Danh sách ẩn sẵn trên màn chiếu (FR-005). |

Không có vi phạm cần biện minh.

## Tệp sẽ chạm theo PR

| PR | Tệp |
|---|---|
| 1 | `js/man-hinh-lop-hoc-data.js`, `js/man-hinh-lop-hoc.js`, `man-hinh-lop-hoc.html`, `test/doi-can-giup.test.js`, `sw.js`, thư mục `specs/015-doi-can-giup/` |
| 2 | `supabase/migrations/20261203000000_doi_can_giup.sql`, `test/sql/doi_can_giup_smoke.sql`, `js/live-progress.js`, `js/instructor-api.js`, `js/man-hinh-lop-hoc-data.js`, `js/man-hinh-lop-hoc.js`, `test/doi-can-giup-p2.test.js`, `sw.js` |

## Rủi ro

- Màn hình mở muộn giữa buổi: chưa thấy khoảng nào, nên dùng mặc định từng game cho tới khi đủ 3 khoảng.
- Đội nộp Bật Nghiệp bằng nhiều máy: `bizon_submissions_v2` đã gộp theo đội × vòng, không ảnh hưởng.
- PR 2 cần Hương áp migration; khi chưa áp, màn hình vẫn chạy như PR 1 (bắt lỗi PGRST202, ẩn 💤 và ♻).
