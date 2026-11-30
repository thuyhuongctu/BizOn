#!/usr/bin/env python3
"""Xóa nền trắng còn sót trong ảnh nhân vật đã tách nền (BizOn, 30/11/2026).

Lỗi thường gặp khi tách nền tự động: các vùng nền bị kẹp kín bên trong hình (giữa tóc và cổ, dưới cánh tay) không nối
với mép ảnh nên không bị xóa, còn nguyên màu trắng. Script này:
  1. tìm các vùng liền nhau gồm điểm gần trắng, ít sắc (min RGB >= 238, chênh lệch kênh <= 12) và rộng >= 20 điểm;
  2. xóa (alpha = 0) các vùng đó, kèm một vòng 1 điểm quanh mép nếu điểm ấy vẫn sáng (viền nhòe của nền);
  3. bỏ viền trắng mỏng ở mép ngoài: điểm sát vùng trong suốt mà sáng hơn hẳn điểm bên trong;
  4. tô màu điểm trong suốt bằng màu điểm có hình gần nhất, để khi phóng to/thu nhỏ trong 3D không ánh viền trắng.
Không ghi đè ảnh gốc: luôn ghi ra tệp mới.

Dùng: python3 scripts/3d/xoa-nen-sot.py <vào.webp> <ra.webp>
"""
import sys
from collections import deque
from PIL import Image

def gan_trang(c):
    return c[3] > 0 and min(c[:3]) >= 238 and max(c[:3]) - min(c[:3]) <= 12

def main(src, dst):
    im = Image.open(src).convert('RGBA'); w, h = im.size; px = im.load()
    N4 = ((1, 0), (-1, 0), (0, 1), (0, -1))
    seen = set(); xoa = set()
    for y in range(h):
        for x in range(w):
            if (x, y) in seen or not gan_trang(px[x, y]): continue
            q = deque([(x, y)]); seen.add((x, y)); vung = []
            while q:
                a, b = q.popleft(); vung.append((a, b))
                for dx, dy in N4:
                    n = (a + dx, b + dy)
                    if 0 <= n[0] < w and 0 <= n[1] < h and n not in seen and gan_trang(px[n]): seen.add(n); q.append(n)
            if len(vung) >= 20: xoa.update(vung)
    # vòng viền nhòe quanh vùng nền: điểm sáng (min RGB >= 215) kề vùng đã xóa
    vien = set()
    for a, b in xoa:
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                n = (a + dx, b + dy)
                if 0 <= n[0] < w and 0 <= n[1] < h and n not in xoa and px[n][3] > 0 and min(px[n][:3]) >= 215: vien.add(n)
    for p in xoa | vien: px[p] = (px[p][0], px[p][1], px[p][2], 0)
    # viền trắng mỏng ở mép ngoài
    mep = []
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            c = px[x, y]
            if c[3] == 0 or min(c[:3]) < 225: continue
            if not any(px[x + dx, y + dy][3] == 0 for dx, dy in N4): continue
            trong = [px[x + dx * 2, y + dy * 2] for dx, dy in N4 if 0 <= x + dx * 2 < w and 0 <= y + dy * 2 < h and px[x + dx * 2, y + dy * 2][3] > 0]
            if trong and sum(c[:3]) - min(sum(t[:3]) for t in trong) > 60: mep.append((x, y))
    for p in mep: px[p] = (px[p][0], px[p][1], px[p][2], 0)
    # tô màu điểm trong suốt theo điểm có hình gần nhất (loang theo lớp)
    q = deque(); mau = {}
    for y in range(h):
        for x in range(w):
            if px[x, y][3] > 0: mau[(x, y)] = px[x, y][:3]; q.append((x, y))
    while q:
        a, b = q.popleft(); c = mau[(a, b)]
        for dx, dy in N4:
            n = (a + dx, b + dy)
            if 0 <= n[0] < w and 0 <= n[1] < h and n not in mau: mau[n] = c; q.append(n)
    for (x, y), c in mau.items():
        if px[x, y][3] == 0: px[x, y] = (c[0], c[1], c[2], 0)
    im.save(dst, 'WEBP', quality=90, alpha_quality=100, method=6, exact=True)
    print(f'{dst}: xóa {len(xoa)} điểm nền kẹp, {len(vien)} điểm viền nhòe, {len(mep)} điểm viền mép ngoài')

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
