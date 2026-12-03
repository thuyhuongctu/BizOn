-- BizOn – rà an ninh 03/12/2026 (docs/an-ninh/ra-soat-2026-12-03.md), hai điểm ở hàm kiểm mã lớp bizon_kiem_quyen.
-- © 2026 Đỗ Thùy Hương & Phan Anh Tú.
--
-- SEC-001: mã mẫu DEMO-2026 (in công khai ở Trang Trường – Giảng viên) mở đủ 7 nhóm game có phí, không hạn, nên ai gõ mã này
--   cũng vượt được khóa mã lớp. Theo quyết định của chị Hương (03/12/2026): DEMO-2026 chỉ mở Màn hình lớp học mẫu ('lop-hoc');
--   Gói Khám phá vốn miễn phí, không qua cổng. Giảng viên muốn dùng thử game có phí thì xin mã dùng thử (≤ 6 tháng).
-- SEC-002: trần toàn hệ thống 2 000 lần mã sai / 10 phút được xét TRƯỚC khi tra mã, nên ai cố tình nhập sai cho đủ trần
--   (từ nhiều địa chỉ) là chặn được việc kiểm mã của mọi lớp. Nay trần toàn hệ thống chỉ áp cho mã sai: mã có thật vẫn qua.
--   Giới hạn theo từng địa chỉ (30 lần sai / 10 phút, chặn cả mã đúng) giữ nguyên để chống dò mã.
-- Không đổi bảng, không xóa dữ liệu. Chạy lại được.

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
  -- quá 30 lần mã sai trong 10 phút từ một địa chỉ: tạm chặn địa chỉ đó (kể cả mã đúng) để chống dò mã
  if (select count(*) from bizon_kiem_quyen_lan where ip = v_ip and luc > now() - interval '10 minutes') >= 30 then
    return jsonb_build_object('hop_le', false, 'ly_do', 'qua_nhieu_lan', 'ngay_bat_khoa', v_bat, 'han_nho_ngay', v_nho);
  end if;

  -- Lớp mẫu DEMO-2026: chỉ mở Màn hình lớp học mẫu, không mở game có phí, không hạn.
  if v_code = 'DEMO-2026' then
    return jsonb_build_object('hop_le', true, 'ly_do', null, 'games', to_jsonb(array['lop-hoc']),
      'het_han', null, 'ngay_bat_khoa', v_bat, 'han_nho_ngay', v_nho);
  end if;

  select gp.* into g from instructor_class_access a join bizon_giay_phep gp on gp.id = a.giay_phep_id
    where v_code ~ '^[A-Z0-9_-]{3,40}$' and a.class_code = v_code;
  if not found then
    -- trần toàn hệ thống chỉ áp cho mã sai (mã có thật ở trên luôn được tra), để không ai chặn được cả hệ thống
    if (select count(*) from bizon_kiem_quyen_lan where luc > now() - interval '10 minutes') >= 2000 then
      return jsonb_build_object('hop_le', false, 'ly_do', 'qua_nhieu_lan', 'ngay_bat_khoa', v_bat, 'han_nho_ngay', v_nho);
    end if;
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
