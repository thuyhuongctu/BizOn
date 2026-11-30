# Danh sách việc: Màn hình lớp học báo «đội cần giúp»

**Đầu vào**: [spec.md](spec.md), [plan.md](plan.md). Đánh dấu `[X]` khi xong. `[P]` = làm song song được.

## Giai đoạn 1 – Câu chuyện 1: ⏳ ⏬ ✓ và danh sách «Đội cần giúp» (P1) · PR 1

- [ ] T001 Viết `test/doi-can-giup.test.js` phần Node: `nguong()` (mặc định từng game khi < 3 khoảng, sàn 6 phút, 2 × trung vị), `danhDau()` (⏳ chỉ khi chưa xong và vượt ngưỡng; ⏬ khi tụt ≥ 2 vòng; ✓ khi xong; không thời gian âm khi lệch giờ); dữ liệu 8 đội (SC-001). Chạy, thấy hỏng.
- [ ] T002 Viết phần Playwright cùng tệp: máy chủ giả lập `bizon_live_progress_class` và `bizon_submissions_v2`; mặc định không thấy dấu hiệu; bấm 👁 thì thấy danh sách đúng thứ tự; `?gv=1` mở sẵn; lựa chọn nhớ sau khi tải lại; VI/EN; 360 px không tràn; nút ≥ 44 px; số lượt gọi máy chủ mỗi chu kỳ không tăng so với trước (SC-002); không lỗi JS. Thấy hỏng.
- [ ] T003 Thêm `nguong()` và `danhDau()` vào `js/man-hinh-lop-hoc-data.js` (UMD, hàm thuần) (FR-001…FR-003, FR-007).
- [ ] T004 Ghi lại lúc đội sang vòng mới qua các lần làm mới (`sessionStorage` theo lớp × game) và tính khoảng Bật Nghiệp từ `created_at` trong `js/man-hinh-lop-hoc.js` (FR-002).
- [ ] T005 Vẽ dấu hiệu có chữ trên ô đội, danh sách «Đội cần giúp» xếp theo thời gian chờ, nút 👁, `?gv=1`, `localStorage['bizon-lop-gv']` trong `js/man-hinh-lop-hoc.js` và CSS trong `man-hinh-lop-hoc.html` (FR-004…FR-006).
- [ ] T006 Nâng `CACHE` trong `sw.js`; `html-validate@8.24.1` 0 lỗi trên `man-hinh-lop-hoc.html`; chạy lại `man-hinh-lop-hoc*.test.js` và `doi-can-giup.test.js`.

## Giai đoạn 2 – Câu chuyện 2: 💤 và ♻ (P2) · PR 2

- [ ] T007 Viết `test/sql/doi_can_giup_smoke.sql`: sinh viên gửi nhịp cập nhật `last_active` của chính mình; gửi dồn trong 60 giây bị bỏ qua; người khác chủ lớp không đọc được; `bizon_bn_so_lan_nop` đếm đúng; anon bị từ chối. Thấy hỏng trên Postgres cục bộ.
- [ ] T008 Viết `supabase/migrations/20261203000000_doi_can_giup.sql` (chỉ thêm, chạy lại an toàn; `SECURITY DEFINER`, `search_path`, revoke/grant). Chạy smoke cho xanh.
- [ ] T009 [P] Viết `test/doi-can-giup-p2.test.js`: nhịp gửi tối đa mỗi 2 phút và chỉ khi có thao tác (đồng hồ giả); 💤 khi `last_active` cũ hơn 5 phút; ♻ N khi nộp cùng vòng ≥ 2 lần; chưa áp migration thì màn hình vẫn chạy như PR 1. Thấy hỏng.
- [ ] T010 Thêm nhịp vào `js/live-progress.js` (không sửa trang game) (FR-008).
- [ ] T011 Thêm hàm đọc số lần nộp vào `js/instructor-api.js`; vẽ 💤 và ♻ trong `js/man-hinh-lop-hoc-data.js` và `js/man-hinh-lop-hoc.js` (FR-009).
- [ ] T012 Nâng `CACHE`; chạy lại `live-progress.test.js`, `man-hinh-lop-hoc*.test.js`, hai test mới.

## Phụ thuộc

- PR 2 cần PR 1 đã gộp (dùng chung chỗ vẽ dấu hiệu).
- Trong mỗi giai đoạn: test trước (T001–T002, T007, T009), mã sau.

## Kế hoạch PR

| PR | Câu chuyện | Nhánh | Test hỏng trước | Tệp chính |
|---|---|---|---|---|
| 1 | P1 – ⏳ ⏬ ✓, danh sách «Đội cần giúp», nút 👁 | `claude/doi-can-giup` (cùng thư mục đặc tả) | `test/doi-can-giup.test.js` | `js/man-hinh-lop-hoc-data.js`, `js/man-hinh-lop-hoc.js`, `man-hinh-lop-hoc.html`, `sw.js`. Không migration. |
| 2 | P2 – 💤 nhịp thao tác, ♻ Bật Nghiệp nộp lại | `claude/doi-can-giup-nhip` | `test/sql/doi_can_giup_smoke.sql`, `test/doi-can-giup-p2.test.js` | `supabase/migrations/20261203000000_doi_can_giup.sql`, `js/live-progress.js`, `js/instructor-api.js`, hai tệp màn hình lớp học, `sw.js`. **Hương áp migration (workflow APPLY hoặc SQL Editor).** |

Sau mỗi lần gộp, Hương bấm «Delete branch» trên GitHub.
