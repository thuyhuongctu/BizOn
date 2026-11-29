# Thử nhanh

## PR 2: máy chủ trên Postgres cục bộ
```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f test/sql/supabase_auth_stub.sql   # như workflow supabase-student-login.yml
for f in supabase/migrations/*.sql; do psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$f"; done
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f test/sql/giay_phep_smoke.sql
node test/giay-phep-sql.test.js
```

## PR 3: cổng
```bash
NODE_PATH=/opt/node22/lib/node_modules:/opt/node-tools/node_modules node scripts/run-tests.mjs cong-giay-phep
```
Thử tay: mở `BizOn Game 3D.html?lop=DEMO-2026` (vào thẳng), mở `BizOn Game 3D.html` không mã (thấy cổng sau ngày bật; trước ngày bật chỉ thấy dải báo). Đổi ngày bằng `?cong_ngay=2027-02-01` (chỉ chạy trên 127.0.0.1, dùng cho test).
