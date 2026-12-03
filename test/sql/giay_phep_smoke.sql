\set ON_ERROR_STOP on
-- Kiểm 20261201000000_giay_phep.sql (đặc tả 013, câu chuyện 2) trên CSDL đã chạy test/sql/supabase_auth_stub.sql và toàn bộ migration.
-- Tự tạo người dùng, giấy phép, lớp riêng (mã GP-TEST*, email gp-test-*), dọn sạch khi xong; đặt ngày bật khóa
-- trong bài để không phụ thuộc ngày chạy, cuối bài trả lại giá trị cũ. Chạy lại được.
reset role;
create or replace function pg_temp.gp_fail(p_sql text, p_needle text) returns void language plpgsql as $$
begin
  begin execute p_sql; exception when others then
    if p_needle <> '' and position(p_needle in sqlerrm) = 0 then raise exception 'Lỗi sai loại: "%" (cần "%")', sqlerrm, p_needle; end if; return; end;
  raise exception 'Lẽ ra phải bị chặn: %', p_sql;
end; $$;
grant execute on function pg_temp.gp_fail(text, text) to anon, authenticated;
create or replace function pg_temp.gp_eq(p_actual text, p_expected text, p_what text) returns void language plpgsql as $$
begin if p_actual is distinct from p_expected then raise exception '% : được "%", cần "%"', p_what, p_actual, p_expected; end if; end; $$;
grant execute on function pg_temp.gp_eq(text, text, text) to anon, authenticated;
create or replace function pg_temp.gp_as(p_uid text, p_email text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_uid, 'email', p_email, 'role', 'authenticated')::text, false);
$$;
grant execute on function pg_temp.gp_as(text, text) to anon, authenticated;
create temp table gp_cu as select ngay_bat_khoa from public.bizon_cau_hinh where id;

-- Dọn lần chạy trước
delete from public.instructor_class_access where class_code like 'GP-TEST%';
delete from public.bizon_giay_phep where don_vi like 'GP-TEST%';
delete from public.instructor_allowlist where email like 'gp-test-%';
delete from public.bizon_kiem_quyen_lan where ip like 'gp-test-%';
delete from auth.users where email like 'gp-test-%' or id = '00000000-0000-0000-0000-0000000c70a1';

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000c7001', 'gp-test-gv@gp-ctu.edu.vn'),     -- trường có giấy phép
  ('00000000-0000-0000-0000-0000000c7002', 'gp-test-gv@gp-khac.edu.vn'),    -- trường chưa có giấy phép
  ('00000000-0000-0000-0000-0000000c7003', 'gp-test-rieng@gmail.com'),      -- giảng viên có giấy phép riêng
  ('00000000-0000-0000-0000-0000000c7004', 'gp-test-sv@student.ctu.edu.vn'),
  ('00000000-0000-0000-0000-0000000c70a1', 'thuyhuongctu@gmail.com');      -- quản trị (id riêng của bài test)
insert into public.instructor_allowlist (email, note, added_by) values
  ('gp-test-gv@gp-ctu.edu.vn', 'GP-TEST', 'test'), ('gp-test-gv@gp-khac.edu.vn', 'GP-TEST', 'test'), ('gp-test-rieng@gmail.com', 'GP-TEST', 'test');

-- 0. Hai giấy phép hệ thống có sẵn; lớp có từ trước được gắn giấy phép chuyển tiếp đến 30/6/2027
select pg_temp.gp_eq((select het_han::text from public.bizon_giay_phep where id = '00000000-0000-0000-0000-00000000c701'), '2027-06-30', 'giấy phép chuyển tiếp hết 30/6/2027');
select pg_temp.gp_eq((select count(*)::text from public.instructor_class_access where giay_phep_id is null), '0', 'mọi lớp có sẵn đều đã gắn giấy phép');

-- 1. Trước ngày bật khóa: giảng viên chưa có giấy phép vẫn tạo lớp được, lớp vào giấy phép chuyển tiếp
update public.bizon_cau_hinh set ngay_bat_khoa = current_date + 30 where id;
set role authenticated;
select pg_temp.gp_as('00000000-0000-0000-0000-0000000c7002', 'gp-test-gv@gp-khac.edu.vn');
select public.bizon_claim_class('GP-TEST-TRUOC');
reset role;
select pg_temp.gp_eq((select giay_phep_id::text from public.instructor_class_access where class_code = 'GP-TEST-TRUOC'), '00000000-0000-0000-0000-00000000c701', 'lớp tạo trước ngày bật vào giấy phép chuyển tiếp');

-- 2. Từ ngày bật khóa
update public.bizon_cau_hinh set ngay_bat_khoa = current_date - 1 where id;
insert into public.bizon_giay_phep (id, loai, don_vi, email, ten_mien, games, bat_dau, het_han, so_lop_toi_da, tao_boi) values
  ('00000000-0000-0000-0000-0000000c7101', 'giay_phep', 'GP-TEST Trường A', null, 'gp-ctu.edu.vn', array['bat-nghiep','hcth'], current_date - 10, current_date + 240, 2, 'test'),
  ('00000000-0000-0000-0000-0000000c7102', 'dung_thu', 'GP-TEST dùng thử', 'gp-test-rieng@gmail.com', null, array['bat-nghiep','hcth','hcsr','hanh-trinh','lab','pitch','lop-hoc'], current_date - 200, current_date - 20, null, 'test');

-- 2a. Giảng viên trường có giấy phép tạo lớp: kiểm quyền trả hai game, đúng hạn (kịch bản 1)
set role authenticated;
select pg_temp.gp_as('00000000-0000-0000-0000-0000000c7001', 'gp-test-gv@gp-ctu.edu.vn');
select public.bizon_claim_class('GP-TEST-A1');
set role anon;
select set_config('request.jwt.claims', '', false);
select pg_temp.gp_eq((select (public.bizon_kiem_quyen('gp-test-a1')->>'hop_le')), 'true', 'mã lớp có giấy phép (nhập chữ thường) hợp lệ');
select pg_temp.gp_eq((select (public.bizon_kiem_quyen('GP-TEST-A1')->'games')::text), '["bat-nghiep", "hcth"]', 'chỉ hai game của giấy phép');
select pg_temp.gp_eq((select (public.bizon_kiem_quyen('GP-TEST-A1')->>'het_han')), (current_date + 240)::text, 'đúng ngày hết hạn');
select pg_temp.gp_eq((select (public.bizon_kiem_quyen('GP-TEST-A1')->>'ngay_bat_khoa')), (current_date - 1)::text, 'trả ngày bật khóa cho cổng');
-- kịch bản 4: không lộ đơn vị, email, tên miền
select pg_temp.gp_eq((select (public.bizon_kiem_quyen('GP-TEST-A1') ?| array['don_vi','email','ten_mien','so_lop_toi_da'])::text), 'false', 'không lộ thông tin đơn vị');
select pg_temp.gp_fail('select * from public.bizon_giay_phep', 'permission denied');
select pg_temp.gp_fail('select * from public.bizon_cau_hinh', 'permission denied');
select pg_temp.gp_fail('select * from public.bizon_kiem_quyen_lan', 'permission denied');
select pg_temp.gp_fail('select * from public.bizon_admin_giay_phep_ds()', 'permission denied');

-- 2b. Số lớp tối đa: lớp thứ ba của trường A bị từ chối
set role authenticated;
select pg_temp.gp_as('00000000-0000-0000-0000-0000000c7001', 'gp-test-gv@gp-ctu.edu.vn');
select public.bizon_claim_class('GP-TEST-A2');
select pg_temp.gp_fail($q$select public.bizon_claim_class('GP-TEST-A3')$q$, 'chưa có giấy phép BizOn còn hạn');
-- 2c. Trường chưa có giấy phép: từ chối với lời báo dễ hiểu (kịch bản 3); lớp demo vẫn xem được qua kiểm quyền
select pg_temp.gp_as('00000000-0000-0000-0000-0000000c7002', 'gp-test-gv@gp-khac.edu.vn');
select pg_temp.gp_fail($q$select public.bizon_claim_class('GP-TEST-B1')$q$, 'Xin mã dùng thử');
-- lớp cũ của chính họ (tạo trước ngày bật) vẫn mở lại được
select pg_temp.gp_eq((select public.bizon_claim_class('GP-TEST-TRUOC')::text), 'true', 'nhận lại lớp cũ của mình không bị chặn');
-- 2d. Mã dùng thử đã hết hạn: không tạo được lớp mới (kịch bản 2)
select pg_temp.gp_as('00000000-0000-0000-0000-0000000c7003', 'gp-test-rieng@gmail.com');
select pg_temp.gp_fail($q$select public.bizon_claim_class('GP-TEST-R1')$q$, 'chưa có giấy phép');
reset role;
-- gia hạn mã dùng thử (vẫn ≤ 6 tháng) thì tạo được, và giấy phép riêng được ưu tiên
update public.bizon_giay_phep set bat_dau = current_date - 10, het_han = current_date + 100 where id = '00000000-0000-0000-0000-0000000c7102';
set role authenticated;
select pg_temp.gp_as('00000000-0000-0000-0000-0000000c7003', 'gp-test-rieng@gmail.com');
select public.bizon_claim_class('GP-TEST-R1');
reset role;
select pg_temp.gp_eq((select giay_phep_id::text from public.instructor_class_access where class_code = 'GP-TEST-R1'), '00000000-0000-0000-0000-0000000c7102', 'lớp gắn mã dùng thử riêng');
-- giấy phép hết hạn sau đó: kiểm quyền báo het_han
update public.bizon_giay_phep set bat_dau = current_date - 100, het_han = current_date - 1 where id = '00000000-0000-0000-0000-0000000c7102';
set role anon;
select pg_temp.gp_eq((select public.bizon_kiem_quyen('GP-TEST-R1')->>'ly_do'), 'het_han', 'mã lớp của giấy phép hết hạn: het_han');
select pg_temp.gp_eq((select public.bizon_kiem_quyen('GP-TEST-R1')->>'hop_le'), 'false', 'hết hạn thì không hợp lệ');
select pg_temp.gp_eq((select public.bizon_kiem_quyen('KHONG-CO-LOP-NAY')->>'ly_do'), 'khong_co', 'mã lạ: khong_co');
select pg_temp.gp_eq((select public.bizon_kiem_quyen('sai định dạng!')->>'ly_do'), 'khong_co', 'mã sai định dạng: khong_co');
select pg_temp.gp_eq((select public.bizon_kiem_quyen('GP-TEST-TRUOC')->>'hop_le'), 'true', 'lớp chuyển tiếp còn hạn hợp lệ');
-- lớp mẫu DEMO-2026 (chỉ có trong trình duyệt) luôn hợp lệ nhưng chỉ mở Màn hình lớp học mẫu, không hạn
-- (rà an ninh 03/12/2026, SEC-001: trước đó mở đủ 7 nhóm game có phí – 20261203000000_an_ninh_ma_lop.sql)
select pg_temp.gp_eq((select public.bizon_kiem_quyen('demo-2026')->>'hop_le'), 'true', 'DEMO-2026 luôn hợp lệ');
select pg_temp.gp_eq((select (public.bizon_kiem_quyen('DEMO-2026')->'games')::text), '["lop-hoc"]', 'DEMO-2026 chỉ mở Màn hình lớp học mẫu');
select pg_temp.gp_eq((select public.bizon_kiem_quyen('DEMO-2026')->>'het_han'), null, 'DEMO-2026 không có hạn');
reset role;
-- mã dùng thử dài hơn 6 tháng bị ràng buộc chặn
select pg_temp.gp_fail($q$insert into public.bizon_giay_phep (loai, don_vi, email, bat_dau, het_han) values ('dung_thu', 'GP-TEST dài', 'x@y.vn', current_date, current_date + 200)$q$, 'bizon_giay_phep_dung_thu');

-- 3. Chống dò mã: 30 lần mã sai trong 10 phút từ một địa chỉ thì tạm chặn, địa chỉ khác không bị ảnh hưởng
set role anon;
select set_config('request.headers', '{"x-forwarded-for":"gp-test-1.2.3.4, 10.0.0.1"}', false);
select public.bizon_kiem_quyen('GP-TEST-SAI-' || g) from generate_series(1, 30) g;
select pg_temp.gp_eq((select public.bizon_kiem_quyen('GP-TEST-A1')->>'ly_do'), 'qua_nhieu_lan', 'quá 30 lần sai: tạm chặn cả mã đúng');
select set_config('request.headers', '{"x-forwarded-for":"gp-test-5.6.7.8"}', false);
select pg_temp.gp_eq((select public.bizon_kiem_quyen('GP-TEST-A1')->>'hop_le'), 'true', 'địa chỉ khác vẫn kiểm được');
select set_config('request.headers', '', false);
reset role;
-- 3b. Trần toàn hệ thống (2 000 lần sai / 10 phút) chỉ chặn mã sai: ai cố tình spam mã sai không chặn được mã thật của lớp (SEC-002)
insert into public.bizon_kiem_quyen_lan (ip) select 'gp-test-spam-' || g from generate_series(1, 2000) g;
set role anon;
select set_config('request.headers', '{"x-forwarded-for":"gp-test-9.9.9.9"}', false);
select pg_temp.gp_eq((select public.bizon_kiem_quyen('GP-TEST-A1')->>'hop_le'), 'true', 'đủ trần toàn hệ thống: mã thật vẫn hợp lệ');
select pg_temp.gp_eq((select public.bizon_kiem_quyen('KHONG-CO-LOP-NAY')->>'ly_do'), 'qua_nhieu_lan', 'đủ trần toàn hệ thống: mã sai bị tạm chặn');
select set_config('request.headers', '', false);
reset role;
delete from public.bizon_kiem_quyen_lan where ip like 'gp-test-spam-%';

-- 4. Quản trị: danh sách, tạo mã dùng thử (tự 6 tháng), gắn lớp, đổi ngày bật; người thường bị chặn
set role authenticated;
select pg_temp.gp_as('00000000-0000-0000-0000-0000000c7001', 'gp-test-gv@gp-ctu.edu.vn');
select pg_temp.gp_fail('select * from public.bizon_admin_giay_phep_ds()', 'Chỉ quản trị');
select pg_temp.gp_fail($q$select public.bizon_admin_giay_phep_luu('{"don_vi":"GP-TEST x","email":"a@b.vn","het_han":"2027-01-01"}')$q$, 'Chỉ quản trị');
select pg_temp.gp_fail($q$select public.bizon_admin_dat_ngay_bat_khoa('2030-01-01')$q$, 'Chỉ quản trị');
select pg_temp.gp_eq((select count(*)::text from public.bizon_giay_phep_lop_toi()), '2', 'giảng viên chỉ thấy giấy phép các lớp của mình');
select pg_temp.gp_as('00000000-0000-0000-0000-0000000c70a1', 'thuyhuongctu@gmail.com');
create temp table gp_moi as select public.bizon_admin_giay_phep_luu('{"loai":"dung_thu","don_vi":"GP-TEST thử UMK","ten_mien":"gp-umk.edu.my","games":["hcth","lab"]}'::jsonb) as id;
select pg_temp.gp_eq((select (het_han - bat_dau)::text from public.bizon_admin_giay_phep_ds() where don_vi = 'GP-TEST thử UMK'), ((current_date + interval '6 months')::date - current_date)::text, 'mã dùng thử không đặt hạn thì tự lấy 6 tháng');
select pg_temp.gp_eq((select so_lop::text from public.bizon_admin_giay_phep_ds() where id = '00000000-0000-0000-0000-0000000c7101'), '2', 'danh sách đếm số lớp đã dùng');
select public.bizon_admin_giay_phep_gan_lop('gp-test-truoc', (select id from gp_moi));
select public.bizon_claim_class('GP-TEST-QT');
select public.bizon_admin_dat_ngay_bat_khoa(current_date + 3);
select pg_temp.gp_fail($q$select public.bizon_admin_giay_phep_luu('{"loai":"chuyen_tiep","don_vi":"GP-TEST","het_han":"2030-01-01"}')$q$, 'Chỉ tạo được');
reset role;
select pg_temp.gp_eq((select giay_phep_id::text from public.instructor_class_access where class_code = 'GP-TEST-TRUOC'), (select id::text from gp_moi), 'quản trị gắn lớp vào giấy phép khác');
select pg_temp.gp_eq((select giay_phep_id::text from public.instructor_class_access where class_code = 'GP-TEST-QT'), '00000000-0000-0000-0000-00000000c702', 'lớp của quản trị vào giấy phép nội bộ');
select pg_temp.gp_eq((select ngay_bat_khoa::text from public.bizon_cau_hinh where id), (current_date + 3)::text, 'quản trị đổi được ngày bật khóa');
set role anon;
select pg_temp.gp_eq((select public.bizon_kiem_quyen('GP-TEST-QT')->>'het_han'), null, 'lớp nội bộ không có ngày hết hạn');
reset role;

-- Dọn và trả lại ngày bật khóa
delete from public.instructor_class_access where class_code like 'GP-TEST%';
delete from public.bizon_giay_phep where don_vi like 'GP-TEST%';
delete from public.instructor_allowlist where email like 'gp-test-%';
delete from public.bizon_kiem_quyen_lan where ip like 'gp-test-%';
delete from auth.users where email like 'gp-test-%' or id = '00000000-0000-0000-0000-0000000c70a1';
update public.bizon_cau_hinh set ngay_bat_khoa = (select ngay_bat_khoa from gp_cu) where id;
select set_config('request.jwt.claims', '', false);
\echo 'giay_phep_smoke: ok'
