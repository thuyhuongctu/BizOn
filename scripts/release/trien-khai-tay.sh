#!/usr/bin/env bash
# Triển khai bizonland.com KHÔNG cần GitHub Actions (04/12/2026: Actions của kho riêng tư BizOn bị chặn vì thanh toán).
# Làm đúng các bước của job «build» trong .github/workflows/deploy-pages.yml trên một bản sạch của origin/main,
# rồi đẩy sang kho công khai BizOn-site bằng scripts/release/day-sang-kho-cong-khai.sh. Kho công khai được GitHub Pages
# dựng miễn phí, nên trang lên sau vài phút.
#
# Dùng (từ thư mục gốc kho BizOn, máy đã có quyền đẩy lên thuyhuongctu/BizOn-site):
#   bash scripts/release/trien-khai-tay.sh            # triển khai origin/main
#   bash scripts/release/trien-khai-tay.sh --thu      # chỉ dựng gói và in khác biệt, không đẩy
# Không đụng thư mục làm việc hiện tại: dựng trong thư mục tạm từ `git archive`.
set -euo pipefail
THU=0; [ "${1:-}" = "--thu" ] && THU=1
ROOT="$(git rev-parse --show-toplevel)"; cd "$ROOT"
git fetch -q origin main
SHA="$(git rev-parse --short=8 origin/main)"
TAM="$(mktemp -d)"; trap 'rm -rf "$TAM"' EXIT
git archive origin/main | tar -x -C "$TAM"
cp scripts/release/day-sang-kho-cong-khai.sh "$TAM/.day.sh"
cd "$TAM"
node scripts/release/sw-manifest.mjs
n=0
while IFS= read -r f; do
  case "$f" in ''|'#'*) continue;; esac
  if [ -f "$f" ]; then rm -f "$f"; n=$((n + 1)); else echo "Cảnh báo: không thấy $f (đã đổi tên?)"; fi
done < scripts/release/khong-deploy.txt
echo "Đã bỏ $n tệp không đưa lên web"
rm -rf .github .claude .specify specs docs test scripts supabase android play-store config release design node_modules
rm -f package.json .gitignore .htmlvalidate.json .htmlvalidate-institutional.json CLAUDE.md
for f in index.html 404.html CNAME sw.js sw-manifest.json robots.txt sitemap.xml; do
  test -e "$f" || { echo "Lỗi: thiếu $f trong bản triển khai"; exit 1; }
done
mv .day.sh "$TAM.day.sh"
echo "Gói trang từ BizOn $SHA: $(du -sh . | cut -f1), $(grep -o "bizon-v[0-9]*" sw.js | head -1)"
if [ "$THU" = 1 ]; then echo "(--thu) Không đẩy."; rm -f "$TAM.day.sh"; exit 0; fi
bash "$TAM.day.sh" "$TAM" "https://github.com/thuyhuongctu/BizOn-site.git" "$SHA"
rm -f "$TAM.day.sh"
echo "Xong. Kiểm: curl -s https://bizonland.com/sw.js | grep -o 'bizon-v[0-9]*'  (GitHub Pages dựng trong vài phút)"
