# Mô hình dữ liệu: Phạm vi miễn phí và cấp phép

## `public.bizon_giay_phep` (mới)

| Cột | Kiểu | Ghi chú |
|---|---|---|
| `id` | uuid, khóa chính | `gen_random_uuid()` |
| `loai` | text | `giay_phep` \| `dung_thu` \| `chuyen_tiep` |
| `don_vi` | text | Tên đơn vị, ví dụ «Trường Kinh tế – ĐH Cần Thơ». Không trả về cho anon. |
| `ten_mien` | text null | Tên miền email giảng viên (`ctu.edu.vn`), chữ thường. |
| `email` | text null | Cấp riêng cho một giảng viên, chữ thường. |
| `games` | text[] | Tập con của `{bat-nghiep, hcth, hcsr, hanh-trinh, lab, pitch, lop-hoc}`. |
| `bat_dau` | date | |
| `het_han` | date | `dung_thu`: tối đa `bat_dau + 6 tháng`. |
| `so_lop_toi_da` | int null | null là không giới hạn. |
| `ghi_chu` | text null | Số hợp đồng, người liên hệ. |
| `tao_boi`, `tao_luc` | text, timestamptz | |

Ràng buộc: `ten_mien` hoặc `email` có giá trị, trừ loại `chuyen_tiep` (không cần cả hai). RLS bật, thu hồi mọi quyền của `anon`, `authenticated`.

## `public.instructor_class_access` (sửa)

- Thêm `giay_phep_id uuid null references bizon_giay_phep(id)`. Không đổi cột cũ, không xóa dòng.

## `public.bizon_kiem_quyen_lan` (mới, khi làm PR 2)

Nhật ký các lần kiểm mã sai (`ip`, `luc`), dùng để giới hạn 30 lần sai trong 10 phút mỗi địa chỉ, 2000 lần trên toàn hệ thống;
tự dọn sau một ngày. Không dùng chung `key_check_attempts` như dự kiến ở research §4, vì bảng đó là **một bộ đếm chung** của khóa
giảng viên: dò mã lớp sẽ khóa luôn giảng viên.

Loại giấy phép thêm `noi_bo` (lớp của quản trị và `DEMO-2026`, không có ngày hết hạn với cổng). Lớp tạo trước ngày bật khóa
(kể cả sau khi áp migration) vào giấy phép chuyển tiếp, nên không chặn ai giữa học kỳ.

## `public.bizon_cau_hinh` (mới, một dòng)

| Cột | Kiểu | Mặc định |
|---|---|---|
| `ngay_bat_khoa` | date | `2027-01-04` |
| `han_nho_ngay` | int | `10` |

`bizon_kiem_quyen` trả kèm `ngay_bat_khoa` để cổng biết đã bật hay chưa.

## Quyền nhớ trên máy (`localStorage['bizon-quyen-v1']`)

```json
{ "ma": "KT330H-HK2", "games": ["bat-nghiep", "hcth"], "het_han": "2027-07-31",
  "ngay_bat_khoa": "2027-01-04", "xac_nhan_luc": "2027-01-05T08:00:00Z" }
```

Hợp lệ khi: `games` chứa game của trang, hôm nay ≤ `het_han`, và hôm nay ≤ `xac_nhan_luc + 10 ngày`.

## Chuyển trạng thái của một mã lớp

`chưa có` → (giảng viên có giấy phép nhận mã) → `có giấy phép` → (qua `het_han`) → `hết hạn` → (Hương gia hạn) → `có giấy phép`.
