# Sao lưu cơ sở dữ liệu Supabase của BizOn

> **Từ 04/12/2026:** lịch sao lưu hằng ngày chạy ở kho công khai **`thuyhuongctu/BizOn-Sao-Luu`** (GitHub Actions của kho riêng tư `BizOn` bị chặn vì thanh toán; kho công khai chạy Actions miễn phí). Hai secret dưới đây đặt ở **kho BizOn-Sao-Luu**, tải bản sao lưu ở mục Actions của kho đó. Workflow trong kho `BizOn` chỉ còn chạy tay.

Gói miễn phí của Supabase không tự sao lưu. Workflow `.github/workflows/supabase-backup.yml` thay việc đó:

- **Lịch:** mỗi ngày 02:17 giờ Việt Nam. Chạy tay được bất cứ lúc nào: GitHub → **Actions** → «Supabase – sao lưu định kỳ (mã hóa)» → **Run workflow**.
- **Nội dung:** schema `public` (lược đồ + dữ liệu: khảo sát, điểm, bài nộp, hộ chiếu, lớp…) và tài khoản đăng nhập (`auth.users`, `auth.identities`), kèm bảng đếm số dòng.
- **Bảo mật:** cả gói được mã hóa AES-256 bằng gpg trước khi lưu. Kho BizOn công khai, ai có tài khoản GitHub cũng tải được artifact, nên chỉ có tệp đã mã hóa được tải lên. Không có mật khẩu thì tệp vô dụng.
- **Lưu giữ:** 90 ngày (mức tối đa của GitHub cho kho công khai). Muốn giữ lâu hơn, tải tệp về Google Drive.
- **Lưu ý:** GitHub tự tắt lịch chạy nếu kho không có commit nào trong 60 ngày. Khi đó vào Actions bấm **Enable workflow**.

## Thiết lập một lần (2 secret)

GitHub → kho **BizOn** → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**.

### Bước 1 · `SUPABASE_DB_PASSWORD` (chỉ dán mật khẩu)

1. Supabase không bao giờ hiện lại mật khẩu cũ. Đặt mật khẩu mới: dự án BizOn → **Project Settings** → **Database** → **Reset database password**. Nên dùng mật khẩu chỉ gồm chữ và số, ghi lại trước khi bấm lưu.
   BizOn không dùng mật khẩu này ở đâu khác (trang web dùng khóa công khai, workflow áp migration dùng `SUPABASE_ACCESS_TOKEN`), nên đặt lại không ảnh hưởng trang hay game.
2. Tạo secret tên `SUPABASE_DB_PASSWORD`, dán **chỉ mật khẩu** (không có chuỗi kết nối, không có ngoặc vuông).
   Workflow tự ghép chuỗi kết nối Session pooler: `postgres.ceytblfelodpnudomccn@aws-0-ap-northeast-1.pooler.supabase.com:5432` (dự án và vùng ghi trong `.github/workflows/supabase-backup.yml`). Ký tự đặc biệt trong mật khẩu được mã hóa tự động.
3. Vừa đặt lại mật khẩu thì đợi 1–2 phút rồi mới chạy thử: máy chủ trung gian (pooler) của Supabase cần chút thời gian để nhận mật khẩu mới.

Cách cũ vẫn dùng được: secret `SUPABASE_DB_URL` chứa cả chuỗi **Session pooler** (Supabase → **Connect** → **Session pooler**, thay cả cụm `[YOUR-PASSWORD]`, kể cả dấu ngoặc vuông, bằng mật khẩu). Không dùng «Direct connection»: địa chỉ đó chỉ có IPv6, máy chạy của GitHub không kết nối được. Có cả hai secret thì `SUPABASE_DB_PASSWORD` được ưu tiên.

### Bước 2 · `BACKUP_PASSPHRASE`

Một câu mật khẩu dài **ít nhất 16 ký tự** (nên 25+), chỉ chị và thầy Tu Phan biết. Lưu nó ở nơi an toàn ngoài GitHub (trình quản lý mật khẩu). **Mất mật khẩu này thì không mở được bất kỳ bản sao lưu nào.**

### Bước 3 · Chạy thử

Actions → «Supabase – sao lưu định kỳ (mã hóa)» → **Run workflow**. Khoảng 1–2 phút sau, trang kết quả có bảng số dòng từng bảng và một artifact `bizon-supabase-<ngày>`.

## Khôi phục

1. Actions → lần chạy cần dùng → tải artifact (một tệp `.zip`), giải nén ra `bizon-supabase-<ngày>.tar.gpg`.
2. Giải mã (máy có `gpg` và `pg_restore` 17; trên Windows dùng WSL hoặc Gpg4win + PostgreSQL):

   ```bash
   gpg -d bizon-supabase-<ngày>.tar.gpg | tar -x    # nhập BACKUP_PASSPHRASE khi được hỏi
   # ra 3 tệp: public.dump, auth-users.dump, so-dong.tsv
   ```

3. Khôi phục vào **một dự án Supabase mới** (hoặc nhánh thử), không đè thẳng lên dự án đang chạy khi chưa chắc chắn:

   ```bash
   export DB='<chuỗi Session pooler của dự án đích>'
   pg_restore --no-owner --no-privileges -d "$DB" public.dump          # báo «schema "public" already exists» là bình thường
   pg_restore --data-only --no-owner -d "$DB" auth-users.dump           # tài khoản đăng nhập
   ```

4. Đối chiếu số dòng với `so-dong.tsv`.

Để lấy lại vài dòng bị xóa nhầm, khôi phục vào dự án thử rồi chép đúng các dòng cần sang dự án chính bằng SQL, thay vì khôi phục đè cả cơ sở dữ liệu.

Script dùng chung: `scripts/supabase-backup.sh` (chạy được trên máy với cùng hai biến môi trường).
