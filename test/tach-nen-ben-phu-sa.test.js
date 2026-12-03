/* 03/12/2026 (ảnh chị chụp): Bến Phù Sa còn vài chỗ tách nền chưa kỹ và trang 3D có chân trang khác các game khác. Kiểm:
 * - ảnh Hương ở bản gọn / bản đầy đủ / 3D: huong-new-v4.webp (gấp 3 cỡ v3, viền alpha mịn nhiều mức, không bậc thang);
 * - MV «Golden Silt Journey» (bp3d-boat/ghe-hang-bong.html) và NPC ghe đội 5 người: doi-5-nguoi-v2.png – hết nền trắng xám sót
 *   dưới mái chòi cạnh máy ghe và mảng nền nâu bên phải trái thơm trên cây cột; ảnh gốc giữ nguyên;
 * - ben-phu-sa-3d.html dùng menu + chân trang đất sét (#clay-nav, #clay-footer) như các trang game khác, không còn site-nav/site-footer;
 * - MV mở toàn màn hình (iPad) có nút «← Về Bến Phù Sa» ≥ 44 px; nằm trong khung của ben-phu-sa-v8.html thì ẩn. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const ROOT = path.join(__dirname, '..'), R = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), co = f => fs.existsSync(path.join(ROOT, f));
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
for (const f of ['assets/character/phu-sa/huong-new-v3.webp', 'assets/character/phu-sa/huong-new-v4.webp', 'bp3d-boat/assets/doi-5-nguoi.png', 'bp3d-boat/assets/doi-5-nguoi-v2.png', 'assets/character/phu-sa/doi-5-nguoi.png', 'assets/character/phu-sa/doi-5-nguoi-v2.png'])
  assert.ok(co(f), 'tệp có trong kho (ảnh gốc giữ nguyên): ' + f);
const mv = R('bp3d-boat/ghe-hang-bong.html');
assert.ok(!/assets\/doi-5-nguoi\.png/.test(mv) && (mv.match(/assets\/doi-5-nguoi-v2\.png/g) || []).length === 2, 'MV dùng ảnh ghe v2 ở cả ảnh phẳng lẫn texture 3D');
assert.ok(R('js/bps3d-npc.js').includes('assets/character/phu-sa/doi-5-nguoi-v2.png'), 'NPC ghe đội 5 người dùng ảnh v2');
const b3 = R('ben-phu-sa-3d.html');
for (const need of ['css/bizon-clay-chrome.css', 'js/bizon-clay-i18n.js', 'js/bizon-clay-bridge.js', 'js/bizon-clay-nav.js', 'js/bizon-clay-footer.js']) assert.ok(b3.includes(need), 'ben-phu-sa-3d.html có ' + need);
for (const old of ['js/site-nav.js', 'js/site-footer.js']) assert.ok(!b3.includes(old), 'ben-phu-sa-3d.html bỏ ' + old);
assert.ok(b3.indexOf('js/bizon-clay-bridge.js') < b3.indexOf('js/bizon-clay-nav.js'), 'bridge nạp trước nav');
assert.ok(+(R('sw.js').match(/bizon-v(\d+)/) || [])[1] >= 1074, 'sw.js ≥ v1074');

const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let fails = 0; const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
  const p = await b.newPage();
  await p.goto(BASE + '/index.html', { waitUntil: 'commit' });
  const doc = (src, fn) => p.evaluate(async ([s, f]) => { const im = new Image(); im.src = s; await im.decode(); const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height); return new Function('d', 'W', 'H', f)(d.data, c.width, c.height); }, [src, fn]);
  // Hương: v4 gấp 3 cỡ, viền có nhiều mức alpha (v3 chỉ có 3 mức → răng cưa)
  const muc = 'const s = new Set(); for (let i = 3; i < d.length; i += 4) s.add(d[i]); return { W, H, muc: s.size };';
  const h3 = await doc(BASE + '/assets/character/phu-sa/huong-new-v3.webp', muc), h4 = await doc(BASE + '/assets/character/phu-sa/huong-new-v4.webp', muc);
  ok(h4.W === h3.W * 3 && h4.H === h3.H * 3, 'Hương v4 gấp 3 cỡ v3 (' + h4.W + '×' + h4.H + ')');
  ok(h3.muc <= 4 && h4.muc >= 40, 'viền Hương v4 mịn: ' + h4.muc + ' mức alpha (v3: ' + h3.muc + ')');
  // Ghe đội 5 người: đếm điểm sót trong hai vùng
  const sot = `const at = (x, y) => { const i = (y * W + x) * 4; return [d[i], d[i+1], d[i+2], d[i+3]]; }; let trang = 0, nau = 0;
    for (let y = 232; y < 269; y++) for (let x = 1072; x < 1153; x++) { const [r,g,b,a] = at(x, y); if (a > 0 && Math.min(r,g,b) > 180 && Math.max(r,g,b) - Math.min(r,g,b) < 40) trang++; }
    for (let y = 146; y < 181; y++) for (let x = 341; x < 368; x++) { const [r,g,b,a] = at(x, y); if (a > 0 && r < 190 && r-b > 40 && r-b < 100 && r-g > 20 && g > b) nau++; }
    return { trang, nau };`;
  const g1 = await doc(BASE + '/bp3d-boat/assets/doi-5-nguoi.png', sot), g2 = await doc(BASE + '/bp3d-boat/assets/doi-5-nguoi-v2.png', sot);
  ok(g1.trang > 100 && g2.trang === 0, 'hết nền trắng xám dưới mái chòi cạnh máy ghe (' + g1.trang + ' → ' + g2.trang + ' điểm)');
  ok(g1.nau > 50 && g2.nau === 0, 'hết mảng nền nâu cạnh trái thơm (' + g1.nau + ' → ' + g2.nau + ' điểm)');
  // Trang 3D: menu + chân trang đất sét
  for (const w of [390, 1180]) {
    const q = await b.newPage({ viewport: { width: w, height: 840 } }); const errs = []; q.on('pageerror', e => errs.push(e.message));
    await q.route(/\.(mp3|mp4|glb)(\?|$)/, r => r.abort());
    await q.goto(BASE + '/ben-phu-sa-3d.html', { waitUntil: 'load', timeout: 60000 }); await q.waitForTimeout(2500);
    const d = await q.evaluate(() => ({ nav: !!document.getElementById('clay-nav'), foot: !!document.getElementById('clay-footer'), bz: !!document.getElementById('bz-footer'),
      bzn: !!document.querySelector('#bz-nav, header.bz-nav'), sw: document.documentElement.scrollWidth - innerWidth }));
    ok(d.nav && d.foot && !d.bz && d.sw <= 0, w + ' px: menu + chân trang đất sét, không còn chân trang cũ, không tràn ngang');
    ok(!errs.length, w + ' px: không lỗi JS' + (errs.length ? ': ' + errs[0] : '')); await q.close();
  }
  // MV: nút trở lại khi mở toàn màn hình (iPad ngang và dọc), ẩn khi nằm trong khung
  for (const [w, h] of [[1180, 820], [820, 1180], [390, 844]]) {
    const q = await b.newPage({ viewport: { width: w, height: h } }); await q.route(/\.(mp3|mp4)(\?|$)/, r => r.abort());
    await q.goto(BASE + '/bp3d-boat/ghe-hang-bong.html', { waitUntil: 'domcontentloaded', timeout: 60000 }); await q.waitForTimeout(400);
    const v = await q.evaluate(() => { const a = document.getElementById('ve-lai'), r = a && a.getBoundingClientRect(); return a && { h: r.height, x: r.left, y: r.top, r: r.right, href: a.getAttribute('href'), hien: getComputedStyle(a).display !== 'none', sw: document.documentElement.scrollWidth - innerWidth }; });
    ok(v && v.hien && v.h >= 44 && v.href === '../ben-phu-sa-3d.html' && v.y < 80 && v.r <= w && v.sw <= 0, w + '×' + h + ': MV có nút «← Về Bến Phù Sa» ở góc trên, cao ≥ 44 px, không tràn ngang');
    await q.close();
  }
  { const q = await b.newPage({ viewport: { width: 1180, height: 820 } }); await q.route(/\.(mp3|mp4|glb)(\?|$)/, r => r.abort());
    await q.setContent(`<iframe src="${BASE}/bp3d-boat/ghe-hang-bong.html" width="900" height="500"></iframe>`); await q.waitForTimeout(2500);
    const f = q.frames().find(x => /ghe-hang-bong/.test(x.url())); const an = f && await f.evaluate(() => { const a = document.getElementById('ve-lai'); return !!a && getComputedStyle(a).display === 'none'; });
    ok(an, 'MV nằm trong khung: ẩn nút trở lại'); await q.close(); }
  await b.close();
  if (fails) { console.error('tach-nen-ben-phu-sa: ' + fails + ' lỗi'); process.exit(1); }
  console.log('tach-nen-ben-phu-sa: đạt');
})().catch(e => { console.error(e); process.exit(1); });
