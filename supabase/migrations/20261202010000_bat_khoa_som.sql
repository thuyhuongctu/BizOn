-- 02/12/2026: chị cho bật khóa mã lớp sớm, từ hôm nay 02/12/2026 (trước định 04/01/2027, đặc tả 013).
-- Chỉ đổi ngày trong bizon_cau_hinh; không đụng giấy phép hay lớp nào.
-- Lớp đăng ký trước hôm nay đã gắn giấy phép chuyển tiếp (hạn 30/6/2027) lúc tạo lớp, nên vẫn dùng tiếp.
-- Có thể làm tương đương bằng nút «Đổi ngày» ở Trang Giảng viên (bizon_admin_dat_ngay_bat_khoa).
alter table public.bizon_cau_hinh alter column ngay_bat_khoa set default date '2026-12-02';
update public.bizon_cau_hinh set ngay_bat_khoa = date '2026-12-02' where id and ngay_bat_khoa > date '2026-12-02';
