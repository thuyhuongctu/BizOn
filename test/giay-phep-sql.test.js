// Giấy phép trên máy chủ (đặc tả 013, câu chuyện 2, PR 2): kiểm tĩnh migration + CI chạy smoke SQL + có trong danh sách áp migration.
// Hành vi thật kiểm bằng test/sql/giay_phep_smoke.sql trên Postgres (workflow supabase-student-login.yml).
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const ROOT = path.join(__dirname, '..'), R = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const m = R('supabase/migrations/20261201000000_giay_phep.sql');
for (const t of ['bizon_giay_phep', 'bizon_cau_hinh', 'bizon_kiem_quyen_lan']) {
  assert.match(m, new RegExp('alter table public\\.' + t + ' enable row level security'), t + ': bật RLS');
  assert.match(m, new RegExp('revoke all on public\\.' + t + ' from public, anon, authenticated'), t + ': thu hồi quyền đọc thẳng');
}
const fns = [...m.matchAll(/create or replace function (public\.\w+)\(/g)].map(x => x[1]);
assert.equal(fns.length, 8, 'tám hàm');
assert.equal((m.match(/security definer\s+(stable\s+|volatile\s+)?set search_path = public/g) || []).length, fns.length, 'mọi hàm SECURITY DEFINER có search_path');
assert.match(m, /grant execute on function public\.bizon_kiem_quyen\(text\) to anon, authenticated/, 'kiểm quyền gọi được không đăng nhập');
for (const f of fns.filter(f => f !== 'public.bizon_kiem_quyen')) assert.ok(new RegExp('revoke all on function ' + f.replace('.', '\\.') + '\\([^)]*\\) from public, anon;').test(m), f + ': không cho anon gọi');
for (const f of fns.filter(f => /admin/.test(f))) assert.ok(m.includes(f.replace('public.', '')) && /if not public\.bizon_is_admin\(\) then raise exception/.test(m), f + ': chỉ quản trị');
assert.ok(!/drop table|delete from public\.(?!bizon_kiem_quyen_lan)|truncate/i.test(m.replace(/delete from bizon_kiem_quyen_lan[^;]*;/g, '')), 'không xóa dữ liệu (trừ dọn nhật ký lần kiểm sai)');
assert.match(m, /date '2027-06-30'/, 'giấy phép chuyển tiếp đến 30/6/2027');
assert.match(m, /ngay_bat_khoa date not null default date '2027-01-04'/, 'ngày bật khóa mặc định 04/01/2027');
assert.match(m, /if v_gp is null and current_date < v_bat then/, 'trước ngày bật không chặn tạo lớp');
assert.match(m, /bat_dau \+ interval '6 months'/, 'mã dùng thử tối đa 6 tháng');
assert.doesNotMatch(m.slice(m.indexOf('function public.bizon_kiem_quyen'), m.indexOf('-- ---------- 6.')), /'don_vi'|'email'|'ten_mien'/, 'kiểm quyền không trả đơn vị, email, tên miền');
assert.doesNotMatch(m.replace(/--[^\n]*/g, ''), /key_check_attempts/, 'không dùng chung bộ đếm khóa giảng viên (ngoài chú thích)');
const wf = R('.github/workflows/supabase-student-login.yml');
assert.ok(wf.includes('-f test/sql/giay_phep_smoke.sql') && wf.includes("- 'test/sql/giay_phep_smoke.sql'"), 'CI chạy smoke giấy phép');
assert.ok(wf.indexOf("ngay_bat_khoa = date '2099-01-01'") > -1 && wf.indexOf("ngay_bat_khoa = date '2099-01-01'") < wf.indexOf('require_student_login_smoke.sql\n'), 'bài kiểm cũ chạy với ngày bật ở xa');
assert.ok(R('.github/workflows/supabase-migrate.yml').includes('- 20261201000000_giay_phep.sql'), 'có trong danh sách áp migration');
const api = R('js/instructor-api.js');
for (const f of ['bizon_admin_giay_phep_ds', 'bizon_admin_giay_phep_luu', 'bizon_admin_giay_phep_gan_lop', 'bizon_admin_dat_ngay_bat_khoa', 'bizon_giay_phep_lop_toi'])
  assert.ok(api.includes("'" + f + "'"), 'instructor-api.js gọi ' + f);
const gv = R('Trang Giang Vien.dc.html');
assert.ok(gv.includes('id="gp-quan-tri"') && /Giấy phép/.test(gv), 'Trang Giảng viên có mục Quản trị giấy phép');
assert.ok(+(R('sw.js').match(/bizon-v(\d+)/) || [])[1] >= 1026, 'sw.js tăng phiên bản');
console.log('giay-phep-sql: ok');
