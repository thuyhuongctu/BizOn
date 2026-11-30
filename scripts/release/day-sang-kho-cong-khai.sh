#!/usr/bin/env bash
# Đẩy bản trang đã lọc (chỉ tệp trình duyệt tải về) sang kho công khai thuyhuongctu/BizOn-site, nơi bật GitHub Pages
# cho bizonland.com. Nhờ vậy kho BizOn chính để riêng tư được mà không cần GitHub Pro (đặc tả 013, câu chuyện 5, cách 2).
# Không force-push: mỗi lần triển khai là một commit mới trên main của kho đích; tệp đã bỏ khỏi trang cũng bị xóa ở đó.
# Dùng: bash day-sang-kho-cong-khai.sh <thư mục trang> <url kho đích> [nhãn, ví dụ mã commit]
set -euo pipefail
src="$(cd "${1:?Cần thư mục trang}" && pwd)"
url="${2:?Cần url kho đích}"
nhan="${3:-deploy}"
tam="$(mktemp -d)"
trap 'rm -rf "$tam"' EXIT
git clone -q --depth 1 --branch main "$url" "$tam/site" 2>/dev/null || git clone -q "$url" "$tam/site"   # kho trống: chưa có main
cd "$tam/site"
git rev-parse -q --verify HEAD >/dev/null || git symbolic-ref HEAD refs/heads/main
find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
(cd "$src" && tar --exclude=./.git -cf - .) | tar -xf -
touch .nojekyll   # GitHub Pages không chạy Jekyll: giữ .well-known/, tệp bắt đầu bằng _ như hiện nay
git add -A
if git diff --cached --quiet; then echo "Kho công khai đã khớp, không có gì để đẩy"; exit 0; fi
git -c user.name=thuyhuongctu -c user.email=thuyhuongctu@gmail.com commit -q -m "Triển khai bizonland.com từ BizOn $nhan"
git push -q origin HEAD:main
echo "Đã đẩy $(git ls-files | wc -l) tệp sang kho công khai"
