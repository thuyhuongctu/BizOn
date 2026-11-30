-- ============================================================
-- BizOn — Mã lớp mẫu DEMO-2026 luôn hợp lệ khi kiểm quyền (đặc tả 013, PR 3)
--
-- Kiểm trên máy chủ thật sau khi áp 20261201000000_giay_phep.sql (30/11/2026): bizon_kiem_quyen('DEMO-2026')
-- trả «khong_co», vì DEMO-2026 là lớp mẫu chạy trong trình duyệt, không có dòng trong instructor_class_access.
-- Sau ngày bật khóa, ai mở game bằng mã mẫu sẽ bị cổng chặn. Migration này chỉ thay hàm bizon_kiem_quyen
-- (thêm nhánh DEMO-2026, mọi phần khác giữ nguyên). Không đổi bảng, không xóa dữ liệu. An toàn khi chạy lại.
-- ============================================================

create or replace function public.bizon_kiem_quyen(p_ma text)
returns jsonb
language plpgsql
security definer
volatile
set search_path = public
as $$
declare
  v_code text := upper(trim(coalesce(p_ma, '')));
  v_ip text := coalesce(nullif(split_part(coalesce(nullif(current_setting('request.headers', true), '')::json->>'x-forwarded-for', ''), ',', 1), ''), 'khong-ro');
  v_bat date := (select ngay_bat_khoa from bizon_cau_hinh where id);
  v_nho int := (select han_nho_ngay from bizon_cau_hinh where id);
  g bizon_giay_phep%rowtype;
begin
  -- quá 30 lần mã sai trong 10 phút từ một địa chỉ, hoặc 2000 lần trên toàn hệ thống: tạm chặn
  if (select count(*) from bizon_kiem_quyen_lan where ip = v_ip and luc > now() - interval '10 minutes') >= 30
     or (select count(*) from bizon_kiem_quyen_lan where luc > now() - interval '10 minutes') >= 2000 then
    return jsonb_build_object('hop_le', false, 'ly_do', 'qua_nhieu_lan', 'ngay_bat_khoa', v_bat, 'han_nho_ngay', v_nho);
  end if;

  -- Lớp mẫu DEMO-2026 chỉ có trong trình duyệt (không có dòng trong instructor_class_access): luôn mở mọi game, không hạn.
  if v_code = 'DEMO-2026' then
    return jsonb_build_object('hop_le', true, 'ly_do', null,
      'games', to_jsonb(array['bat-nghiep','hcth','hcsr','hanh-trinh','lab','pitch','lop-hoc']),
      'het_han', null, 'ngay_bat_khoa', v_bat, 'han_nho_ngay', v_nho);
  end if;

  select gp.* into g from instructor_class_access a join bizon_giay_phep gp on gp.id = a.giay_phep_id
    where v_code ~ '^[A-Z0-9_-]{3,40}$' and a.class_code = v_code;
  if not found then
    insert into bizon_kiem_quyen_lan (ip) values (v_ip);
    delete from bizon_kiem_quyen_lan where luc < now() - interval '1 day';
    return jsonb_build_object('hop_le', false, 'ly_do', 'khong_co', 'ngay_bat_khoa', v_bat, 'han_nho_ngay', v_nho);
  end if;
  if current_date > g.het_han then
    return jsonb_build_object('hop_le', false, 'ly_do', 'het_han', 'het_han', g.het_han, 'ngay_bat_khoa', v_bat, 'han_nho_ngay', v_nho);
  end if;
  return jsonb_build_object('hop_le', true, 'ly_do', null, 'games', to_jsonb(g.games),
    'het_han', case when g.loai = 'noi_bo' then null else g.het_han end, 'ngay_bat_khoa', v_bat, 'han_nho_ngay', v_nho);
end;
$$;
revoke all on function public.bizon_kiem_quyen(text) from public;
grant execute on function public.bizon_kiem_quyen(text) to anon, authenticated;
