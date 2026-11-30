-- ============================================================
-- BizOn — Giấy phép và mã lớp (đặc tả specs/013-mien-phi-giay-phep, câu chuyện 2, PR 2)
--
-- Hương duyệt 29/11/2026: Gói Khám phá miễn phí; từ ngày bật khóa (mặc định 04/01/2027) các game trả phí
-- chỉ mở bằng mã lớp gắn với một giấy phép còn hạn. Migration này:
--   1. bizon_giay_phep: giấy phép cấp theo trường (tên miền email giảng viên) hoặc theo từng giảng viên;
--      loại giay_phep (hợp đồng), dung_thu (mã dùng thử ≤ 6 tháng), chuyen_tiep (lớp có trước ngày bật),
--      noi_bo (lớp của quản trị, lớp demo). Chỉ quản trị đọc, ghi (qua RPC).
--   2. bizon_cau_hinh: ngày bật khóa, hạn nhớ ngoại tuyến (cổng trình duyệt đọc qua bizon_kiem_quyen).
--   3. instructor_class_access.giay_phep_id: mỗi lớp gắn một giấy phép. Lớp đang có gắn giấy phép chuyển tiếp
--      (hết 30/6/2027); DEMO-2026 gắn giấy phép nội bộ.
--   4. bizon_claim_class: trước ngày bật, lớp mới tự gắn giấy phép chuyển tiếp (không chặn ai giữa học kỳ);
--      từ ngày bật, giảng viên cần giấy phép còn hạn (theo email hoặc tên miền) và chưa quá số lớp tối đa.
--   5. bizon_kiem_quyen(mã lớp): gọi được không đăng nhập, chỉ trả về các game được mở và ngày hết hạn,
--      không lộ đơn vị; giới hạn số lần mã sai theo địa chỉ IP (bảng riêng, không dùng key_check_attempts
--      vì bảng đó là bộ đếm chung của khóa giảng viên: dò mã lớp sẽ khóa luôn giảng viên).
--   6. bizon_admin_giay_phep_*: quản trị xem, tạo, sửa giấy phép, gắn lớp, đổi ngày bật khóa.
-- Chỉ thêm và thay hàm; không xóa dữ liệu. An toàn khi chạy lại.
-- ============================================================

-- ---------- 1. Giấy phép ----------
create table if not exists public.bizon_giay_phep (
  id uuid primary key default gen_random_uuid(),
  loai text not null check (loai in ('giay_phep', 'dung_thu', 'chuyen_tiep', 'noi_bo')),
  don_vi text not null check (length(don_vi) between 1 and 200),
  ten_mien text check (ten_mien is null or (ten_mien = lower(ten_mien) and ten_mien ~ '^[a-z0-9.-]+\.[a-z]{2,}$')),
  email text check (email is null or (email = lower(email) and email ~ '^[^@\s]+@[^@\s]+$')),
  games text[] not null default array['bat-nghiep','hcth','hcsr','hanh-trinh','lab','pitch','lop-hoc'],
  bat_dau date not null default current_date,
  het_han date not null,
  so_lop_toi_da int check (so_lop_toi_da is null or so_lop_toi_da > 0),
  ghi_chu text,
  tao_boi text,
  tao_luc timestamptz not null default now(),
  constraint bizon_giay_phep_doi_tuong check (loai in ('chuyen_tiep', 'noi_bo') or ten_mien is not null or email is not null),
  constraint bizon_giay_phep_han check (het_han >= bat_dau),
  constraint bizon_giay_phep_dung_thu check (loai <> 'dung_thu' or het_han <= bat_dau + interval '6 months'),
  constraint bizon_giay_phep_games check (games <@ array['bat-nghiep','hcth','hcsr','hanh-trinh','lab','pitch','lop-hoc'] and cardinality(games) > 0)
);
create index if not exists idx_gp_ten_mien on public.bizon_giay_phep (ten_mien);
create index if not exists idx_gp_email on public.bizon_giay_phep (email);
alter table public.bizon_giay_phep enable row level security;
revoke all on public.bizon_giay_phep from public, anon, authenticated;

-- Hai giấy phép hệ thống, id cố định để chạy lại không tạo trùng
insert into public.bizon_giay_phep (id, loai, don_vi, het_han, ghi_chu, tao_boi)
values ('00000000-0000-0000-0000-00000000c701', 'chuyen_tiep', 'Giấy phép chuyển tiếp (lớp có trước ngày bật khóa)', date '2027-06-30',
        'Đặc tả 013, làm rõ 1: mở mọi game trả phí đến hết học kỳ đang diễn ra lúc bật khóa.', 'migration'),
       ('00000000-0000-0000-0000-00000000c702', 'noi_bo', 'BizOn nội bộ (lớp của quản trị, lớp demo)', date '2099-12-31',
        'Lớp do quản trị tạo và mã DEMO-2026.', 'migration')
on conflict (id) do nothing;

-- ---------- 2. Cấu hình ----------
create table if not exists public.bizon_cau_hinh (
  id boolean primary key default true check (id),
  ngay_bat_khoa date not null default date '2027-01-04',
  han_nho_ngay int not null default 10 check (han_nho_ngay between 1 and 30)
);
insert into public.bizon_cau_hinh (id) values (true) on conflict (id) do nothing;
alter table public.bizon_cau_hinh enable row level security;
revoke all on public.bizon_cau_hinh from public, anon, authenticated;

-- ---------- 3. Gắn lớp với giấy phép ----------
alter table public.instructor_class_access add column if not exists giay_phep_id uuid references public.bizon_giay_phep(id);
update public.instructor_class_access set giay_phep_id = '00000000-0000-0000-0000-00000000c702'
  where giay_phep_id is null and class_code = 'DEMO-2026';
update public.instructor_class_access set giay_phep_id = '00000000-0000-0000-0000-00000000c701'
  where giay_phep_id is null;

-- Giấy phép còn hạn hôm nay của người đang đăng nhập: cấp riêng theo email trước, rồi theo tên miền; hạn xa nhất trước.
create or replace function public.bizon_giay_phep_cua_toi()
returns uuid
language sql
security definer
stable
set search_path = public
as $$
  select g.id from bizon_giay_phep g
  where g.loai in ('giay_phep', 'dung_thu')
    and current_date between g.bat_dau and g.het_han
    and (g.email = lower(coalesce(auth.email(), '-'))
         or g.ten_mien = split_part(lower(coalesce(auth.email(), '-')), '@', 2))
    and (g.so_lop_toi_da is null
         or (select count(*) from instructor_class_access a where a.giay_phep_id = g.id) < g.so_lop_toi_da)
  order by (g.email is not null) desc, g.het_han desc
  limit 1;
$$;
revoke all on function public.bizon_giay_phep_cua_toi() from public, anon;
grant execute on function public.bizon_giay_phep_cua_toi() to authenticated;

-- ---------- 4. Nhận mã lớp: cần giấy phép từ ngày bật khóa ----------
create or replace function public.bizon_claim_class(p_class_code text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text := upper(trim(p_class_code));
  v_gp uuid;
  v_bat date := (select ngay_bat_khoa from bizon_cau_hinh where id);
begin
  if auth.uid() is null then
    raise exception 'Cần đăng nhập trước khi đăng ký mã lớp.';
  end if;
  if v_code !~ '^[A-Z0-9_-]{3,40}$' then
    raise exception 'Mã lớp cần 3-40 ký tự: chữ hoa, số, gạch dưới hoặc gạch nối.';
  end if;

  if exists (select 1 from instructor_class_access where class_code = v_code and instructor_id = auth.uid()) then
    return true;
  end if;

  if not public.bizon_is_instructor() then
    raise exception 'Tài khoản này chưa được duyệt là giảng viên. Liên hệ quản trị BizOn để được thêm vào danh sách.';
  end if;

  if public.bizon_is_admin() then
    v_gp := '00000000-0000-0000-0000-00000000c702';
  else
    v_gp := public.bizon_giay_phep_cua_toi();
    if v_gp is null and current_date < v_bat then
      v_gp := '00000000-0000-0000-0000-00000000c701';   -- trước ngày bật: chưa chặn ai, lớp mới vào giấy phép chuyển tiếp
    end if;
    if v_gp is null then
      raise exception 'Trường hoặc tài khoản của thầy cô chưa có giấy phép BizOn còn hạn (hoặc đã dùng hết số lớp). Xin mã dùng thử tại bizonland.com/lien-he.html.';
    end if;
  end if;

  begin
    insert into instructor_class_access (instructor_id, class_code, giay_phep_id) values (auth.uid(), v_code, v_gp);
    return true;
  exception when unique_violation then
    raise exception 'Mã lớp này đã được một giảng viên khác đăng ký.';
  end;
end;
$$;
revoke all on function public.bizon_claim_class(text) from public, anon;
grant execute on function public.bizon_claim_class(text) to authenticated;

-- ---------- 5. Kiểm quyền theo mã lớp (không cần đăng nhập) ----------
create table if not exists public.bizon_kiem_quyen_lan (
  id bigserial primary key,
  ip text not null,
  luc timestamptz not null default now()
);
create index if not exists idx_kql_ip_luc on public.bizon_kiem_quyen_lan (ip, luc);
alter table public.bizon_kiem_quyen_lan enable row level security;
revoke all on public.bizon_kiem_quyen_lan from public, anon, authenticated;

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

-- ---------- 6. Quản trị ----------
create or replace function public.bizon_admin_giay_phep_ds()
returns table (id uuid, loai text, don_vi text, ten_mien text, email text, games text[], bat_dau date, het_han date,
               so_lop_toi_da int, so_lop int, ghi_chu text, tao_luc timestamptz)
language plpgsql
security definer
stable
set search_path = public
as $$
#variable_conflict use_column
begin
  if not public.bizon_is_admin() then raise exception 'Chỉ quản trị BizOn xem được giấy phép.'; end if;
  return query
    select g.id, g.loai, g.don_vi, g.ten_mien, g.email, g.games, g.bat_dau, g.het_han, g.so_lop_toi_da,
           (select count(*)::int from instructor_class_access a where a.giay_phep_id = g.id), g.ghi_chu, g.tao_luc
    from bizon_giay_phep g order by g.het_han desc, g.tao_luc desc;
end;
$$;
revoke all on function public.bizon_admin_giay_phep_ds() from public, anon;
grant execute on function public.bizon_admin_giay_phep_ds() to authenticated;

-- Tạo (p->>'id' rỗng) hoặc sửa một giấy phép. Mã dùng thử không đặt hạn thì tự lấy 6 tháng; hạn quá 6 tháng bị ràng buộc chặn.
create or replace function public.bizon_admin_giay_phep_luu(p jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid := nullif(p->>'id', '')::uuid;
  v_loai text := coalesce(nullif(p->>'loai', ''), 'giay_phep');
  v_bat date := coalesce(nullif(p->>'bat_dau', '')::date, current_date);
  v_het date := coalesce(nullif(p->>'het_han', '')::date, case when v_loai = 'dung_thu' then (v_bat + interval '6 months')::date end);
  v_games text[] := coalesce((select array_agg(x) from jsonb_array_elements_text(p->'games') x), array['bat-nghiep','hcth','hcsr','hanh-trinh','lab','pitch','lop-hoc']);
begin
  if not public.bizon_is_admin() then raise exception 'Chỉ quản trị BizOn tạo, sửa được giấy phép.'; end if;
  if v_loai not in ('giay_phep', 'dung_thu') then raise exception 'Chỉ tạo được giấy phép hoặc mã dùng thử.'; end if;
  if v_het is null then raise exception 'Cần ngày hết hạn.'; end if;
  if v_id is null then
    insert into bizon_giay_phep (loai, don_vi, ten_mien, email, games, bat_dau, het_han, so_lop_toi_da, ghi_chu, tao_boi)
    values (v_loai, trim(p->>'don_vi'), lower(nullif(trim(p->>'ten_mien'), '')), lower(nullif(trim(p->>'email'), '')), v_games,
            v_bat, v_het, nullif(p->>'so_lop_toi_da', '')::int, nullif(p->>'ghi_chu', ''), auth.email())
    returning id into v_id;
  else
    update bizon_giay_phep set loai = v_loai, don_vi = trim(p->>'don_vi'), ten_mien = lower(nullif(trim(p->>'ten_mien'), '')),
      email = lower(nullif(trim(p->>'email'), '')), games = v_games, bat_dau = v_bat, het_han = v_het,
      so_lop_toi_da = nullif(p->>'so_lop_toi_da', '')::int, ghi_chu = nullif(p->>'ghi_chu', '')
    where id = v_id and loai in ('giay_phep', 'dung_thu');
    if not found then raise exception 'Không tìm thấy giấy phép (hoặc là giấy phép hệ thống, sửa bằng SQL).'; end if;
  end if;
  return v_id;
end;
$$;
revoke all on function public.bizon_admin_giay_phep_luu(jsonb) from public, anon;
grant execute on function public.bizon_admin_giay_phep_luu(jsonb) to authenticated;

create or replace function public.bizon_admin_giay_phep_gan_lop(p_class_code text, p_giay_phep uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.bizon_is_admin() then raise exception 'Chỉ quản trị BizOn gắn được lớp vào giấy phép.'; end if;
  if not exists (select 1 from bizon_giay_phep where id = p_giay_phep) then raise exception 'Không tìm thấy giấy phép.'; end if;
  update instructor_class_access set giay_phep_id = p_giay_phep where class_code = upper(trim(p_class_code));
  if not found then raise exception 'Không tìm thấy mã lớp.'; end if;
end;
$$;
revoke all on function public.bizon_admin_giay_phep_gan_lop(text, uuid) from public, anon;
grant execute on function public.bizon_admin_giay_phep_gan_lop(text, uuid) to authenticated;

create or replace function public.bizon_admin_dat_ngay_bat_khoa(p_ngay date)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.bizon_is_admin() then raise exception 'Chỉ quản trị BizOn đổi được ngày bật khóa.'; end if;
  if p_ngay is null then raise exception 'Cần ngày bật khóa.'; end if;
  update bizon_cau_hinh set ngay_bat_khoa = p_ngay where id;
end;
$$;
revoke all on function public.bizon_admin_dat_ngay_bat_khoa(date) from public, anon;
grant execute on function public.bizon_admin_dat_ngay_bat_khoa(date) to authenticated;

-- Giảng viên xem giấy phép của các lớp mình (Trang Giảng viên hiện hạn dùng của từng lớp)
create or replace function public.bizon_giay_phep_lop_toi()
returns table (class_code text, loai text, games text[], het_han date)
language sql
security definer
stable
set search_path = public
as $$
  select a.class_code, g.loai, g.games, case when g.loai = 'noi_bo' then null else g.het_han end
  from instructor_class_access a left join bizon_giay_phep g on g.id = a.giay_phep_id
  where a.instructor_id = auth.uid() or public.bizon_is_admin()
  order by a.class_code;
$$;
revoke all on function public.bizon_giay_phep_lop_toi() from public, anon;
grant execute on function public.bizon_giay_phep_lop_toi() to authenticated;
