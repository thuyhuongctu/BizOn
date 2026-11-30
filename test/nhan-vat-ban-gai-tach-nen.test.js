/* Hộ Chiếu Sầu Riêng 3D – cô bé nón lá «Bạn» tách nền sạch (30/11/2026).
 * Lỗi cũ: ảnh ban-gai-non-la-dung-khong-de.webp còn 3 mảng nền trắng bị kẹp kín trong hình (giữa hai bím tóc và cổ, dưới tay
 * đang vẫy), ảnh ban-gai-non-la-di-cung-teo.webp còn 1 mảng; trong game thấy rõ mảng trắng sau gáy nhân vật.
 * Sửa: bản -v2 làm bằng scripts/3d/xoa-nen-sot.py (ảnh gốc giữ nguyên), bản 3D trỏ sang -v2.
 * Kiểm: giải mã ảnh trong trình duyệt, đếm vùng liền nhau gồm điểm gần trắng ít sắc (≥ 20 điểm): ảnh gốc có, ảnh -v2 không còn;
 * kích thước và hình dáng giữ nguyên (số điểm có hình chỉ giảm đúng phần nền); điểm trong suốt không mang màu trắng (không ánh viền). */
'use strict';
const path = require('path');
const fs = require('fs');
let chromium;
try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
let fails = 0; const check = (ok, msg) => { console.log((ok ? '  ✓ ' : '  ✗ ') + msg); if (!ok) fails++; };
const root = path.join(__dirname, '..');
const b64 = f => 'data:image/webp;base64,' + fs.readFileSync(path.join(root, 'assets/hc/cast', f + '.webp')).toString('base64');

const bundle = fs.readFileSync(path.join(root, 'lab/ho-chieu-sau-rieng-3d.html'), 'utf8');
check(bundle.includes("f: { idle: ['hc/cast/ban-gai-non-la-dung-khong-de-v2.webp'") && bundle.includes("run: ['hc/cast/ban-gai-non-la-di-cung-teo-v2.webp'"), 'bản 3D dùng ảnh cô bé nón lá -v2');
check(fs.existsSync(path.join(root, 'scripts/3d/xoa-nen-sot.py')), 'có script xóa nền sót để làm lại khi cần');

(async () => {
  const browser = await chromium.launch();
  try {
    const p = await browser.newPage();
    const scan = src => p.evaluate(async src => {
      const im = new Image(); im.src = src; await im.decode();
      const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
      const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data, w = c.width, h = c.height;
      const at = (x, y) => (y * w + x) * 4;
      const white = i => d[i + 3] > 0 && Math.min(d[i], d[i + 1], d[i + 2]) >= 238 && Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) <= 12;
      const seen = new Uint8Array(w * h); let comps = 0, solid = 0, whiteClear = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = at(x, y); if (d[i + 3] > 0) solid++;
        else if (d[i] > 235 && d[i + 1] > 235 && d[i + 2] > 235) {   // điểm trong suốt sát hình mà mang màu trắng
          if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => x + dx >= 0 && x + dx < w && y + dy >= 0 && y + dy < h && d[at(x + dx, y + dy) + 3] > 0)) whiteClear++;
        }
        if (seen[y * w + x] || !white(i)) continue;
        const st = [[x, y]]; seen[y * w + x] = 1; let n = 0;
        while (st.length) { const [a, b] = st.pop(); n++;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = a + dx, ny = b + dy;
            if (nx >= 0 && nx < w && ny >= 0 && ny < h && !seen[ny * w + nx] && white(at(nx, ny))) { seen[ny * w + nx] = 1; st.push([nx, ny]); } } }
        if (n >= 20) comps++;
      }
      return { w, h, comps, solid, whiteClear };
    }, src);
    for (const f of ['ban-gai-non-la-dung-khong-de', 'ban-gai-non-la-di-cung-teo']) {
      const a = await scan(b64(f)), b = await scan(b64(f + '-v2'));
      check(a.comps > 0, f + ': ảnh gốc còn ' + a.comps + ' mảng nền trắng (lỗi đã thấy)');
      check(b.comps === 0, f + '-v2: không còn mảng nền trắng nào');
      check(b.w === a.w && b.h === a.h && b.solid < a.solid && b.solid > a.solid * 0.95, f + '-v2: giữ nguyên kích thước, chỉ bỏ phần nền (' + a.solid + ' → ' + b.solid + ' điểm có hình)');
      check(b.whiteClear === 0, f + '-v2: điểm trong suốt sát hình không mang màu trắng (không ánh viền khi phóng to)');
    }
  } finally { await browser.close(); }
  console.log(fails ? '\n' + fails + ' kiểm tra hỏng' : '\nnhan-vat-ban-gai-tach-nen: ok');
  process.exit(fails ? 1 : 0);
})();
