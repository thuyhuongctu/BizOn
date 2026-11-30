#!/usr/bin/env bash
# Chép các tệp trong scripts/release/tai-lieu-cong-khai.txt sang thư mục kho công khai BizOn-nghien-cuu (giữ đường dẫn).
# Dùng: bash scripts/release/dong-bo-tai-lieu-cong-khai.sh ../BizOn-nghien-cuu
set -euo pipefail
dich="${1:?Cần thư mục kho công khai}"
goc="$(cd "$(dirname "$0")/../.." && pwd)"
n=0
while IFS= read -r f; do
  case "$f" in ''|'#'*) continue;; esac
  test -f "$goc/$f" || { echo "Thiếu $f" >&2; exit 1; }
  mkdir -p "$dich/$(dirname "$f")"; cp "$goc/$f" "$dich/$f"; n=$((n + 1))
done < "$goc/scripts/release/tai-lieu-cong-khai.txt"
echo "Đã chép $n tệp sang $dich"
