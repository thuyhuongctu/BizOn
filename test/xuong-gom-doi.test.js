/* Đặc tả 018, câu chuyện 4 (PR 4): đội đi tham quan Xưởng gốm 3D (clay-factory-3d.html).
 * - COO Bảo Ngọc đi một vòng cố định dọc mép trước xưởng, dừng ở từng máy; hết vòng trong ≤ 40 giây;
 * - tốc độ 1,15 × hệ số cảnh, nhịp khung theo tốc độ (không trượt chân); không đi xuyên xưởng, băng chuyền, thùng đất;
 * - tờ đi đổi theo hướng so với máy quay, đi sang trái thì lật gương;
 * - bốn vai còn lại đứng cạnh cửa xưởng, quay về phía xưởng; máy quay ở trước mặt thì đứng thở (tờ «dung»);
 * - giảm chuyển động: COO đứng yên ở cửa, khung đứng (chân khép) không đổi; tờ sprite tải hỏng: ảnh tĩnh, không lỗi JS. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
const html = R('clay-factory-3d.html');
assert.ok(html.indexOf('js/tranh-dong-co-dien.js') > html.indexOf('js/three-d-stage.js'), 'nạp tranh động sau khung 3D');
assert.ok(+(R('sw.js').match(/bizon-v(\d+)/) || [])[1] >= 1070, 'sw.js ≥ v1070');

const { chromium } = require('playwright');
const VIEW = ['ceo', 'cfo', 'cmo', 'sec'];
async function mo(b, { hong = false, giam = false } = {}) {
  const ctx = await b.newContext({ viewport: { width: 1100, height: 760 }, reducedMotion: giam ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  if (hong) await p.route(/tranh-dong\/.*\.(webp|json)(\?|$)/, r => r.abort());
  await p.goto(BASE + '/clay-factory-3d.html', { waitUntil: 'load', timeout: 60000 });
  await p.waitForFunction(h => window.__xuongGom && Object.values(window.__xuongGom.doi).length === 5 &&
    Object.values(window.__xuongGom.doi).every(a => (h ? a.hong : a.sanSang)), hong, { timeout: 45000 });
  await quayMay(p, 0);
  return { ctx, p, errs };
}
const quayMay = (p, theta, phi = 1.1) => p.evaluate(([t, ph]) => { const s = document.querySelector('three-d-stage'); s._idle = -1e9; s._theta = t; s._phi = ph; s._updateCamera(); }, [theta, phi]);

(async () => {
  const b = await chromium.launch(); let fails = 0; const errs = [];
  const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };

  { const { ctx, p, errs: e } = await mo(b);
    // 1. bốn vai đứng cạnh cửa xưởng, chân trên nền, quay về phía xưởng
    const v = await p.evaluate(() => Object.fromEntries(['ceo', 'cfo', 'cmo', 'sec'].map(k => { const a = window.__xuongGom.doi[k], s = a.thongSo();
      return [k, { x: s.x, z: s.z, y: a.root.position.y, h: a.huongXem, bong: s.bong, anh: s.anh, dangDi: s.dangDi }]; })));
    for (const k of VIEW) {
      const huongXuong = Math.atan2(0.12 - v[k].x, 0 - v[k].z);
      ok(v[k].x < -0.3 && v[k].x > -0.58 && Math.abs(v[k].z - 0.3) < 0.01 && Math.abs(v[k].y - 0.072) < 0.002 && v[k].bong && v[k].anh === 'sprite' && !v[k].dangDi,
        k + ': đứng trước cửa xưởng, chân trên nền, có bóng (x ' + v[k].x.toFixed(2) + ')');
      ok(Math.abs(v[k].h - huongXuong) < 0.01, k + ': quay mặt về phía xưởng');
    }
    // 2. COO đi hết vòng ≤ 40 giây; đo tốc độ, nhịp khung, chỗ đi; ghi tờ và lật gương
    const kq = await p.evaluate(() => new Promise(res => {
      const X = window.__xuongGom, coo = X.doi.coo, t0 = performance.now(), mau = [], to = new Set(); let truoc = null;
      (function buoc() {
        const s = coo.thongSo(), t = performance.now();
        if (s.dangDi) { to.add(s.to + ':' + s.lat); if (truoc && truoc.dangDi) mau.push({ v: Math.hypot(s.x - truoc.x, s.z - truoc.z) / ((t - truoc.t) / 1000), dk: s.khung - truoc.khung, dt: (t - truoc.t) / 1000 }); }
        X.viTri = (X.viTri || []).concat([[s.x, s.z]]);
        truoc = Object.assign({ t }, s);
        if (X.vong >= 1 && X.buoc >= 1) return res({ giay: (t - t0) / 1000, mau, to: [...to], viTri: X.viTri, he: X.HE_SO });
        if (t - t0 > 45000) return res({ giay: 99, mau, to: [...to], viTri: X.viTri, he: X.HE_SO });
        requestAnimationFrame(buoc);
      })();
    }));
    ok(kq.giay <= 40, 'COO đi hết một vòng trong ' + kq.giay.toFixed(1) + ' giây (≤ 40)');
    const vs = kq.mau.filter(m => m.dt > 0.01 && m.v > 0).map(m => m.v).sort((a, b) => a - b), vTB = vs[Math.floor(vs.length / 2)];
    ok(Math.abs(vTB - 1.15 * kq.he) < 0.02, 'tốc độ đi ' + vTB.toFixed(3) + ' ≈ 1,15 × ' + kq.he + ' = ' + (1.15 * kq.he).toFixed(3));
    const nhip = await p.evaluate(() => window.BizOnTranhDong.core.nhip(1.15 * window.__xuongGom.HE_SO, 1.15 * window.__xuongGom.HE_SO));
    ok(nhip === 1, 'nhịp khung khớp tốc độ (hệ số nhịp ' + nhip + ', 24 khung/giây như Bến BizOn)');
    const xuyen = kq.viTri.filter(([x, z]) => (x < -0.24 && Math.abs(z) < 0.21) || (x > -0.3 && x < 0.55 && Math.abs(z) < 0.15) || Math.hypot(x + 0.12, z - 0.23) < 0.065);
    ok(!xuyen.length, 'không đi xuyên xưởng, băng chuyền, thùng đất' + (xuyen.length ? ' (' + xuyen[0] + ')' : ''));
    ok(kq.to.includes('di-ngang:1') && kq.to.includes('di-ngang:-1'), 'đi ngang hai chiều: tờ «di-ngang» và bản lật gương (' + kq.to.join(', ') + ')');
    // 3. máy quay sau lưng bốn vai: đứng quay lưng; máy quay trước mặt: đứng thở bằng tờ «dung»
    await quayMay(p, v.cmo.h + Math.PI, 1.2); await p.waitForTimeout(400);
    let s = await p.evaluate(() => Object.fromEntries(['ceo', 'cfo', 'cmo', 'sec'].map(k => [k, window.__xuongGom.doi[k].thongSo()])));
    ok(VIEW.every(k => s[k].to === 'di-sau'), 'máy quay sau lưng: bốn vai quay lưng nhìn vào xưởng (' + VIEW.map(k => s[k].to).join(', ') + ')');
    await quayMay(p, v.cmo.h); await p.waitForTimeout(1500);
    const k1 = await p.evaluate(() => window.__xuongGom.doi.cfo.thongSo()); await p.waitForTimeout(600);
    const k2 = await p.evaluate(() => window.__xuongGom.doi.cfo.thongSo());
    ok(k1.to === 'dung' && k2.to === 'dung' && k1.khung !== k2.khung, 'máy quay trước mặt: đứng thở (tờ «dung», khung ' + k1.khung + ' → ' + k2.khung + ')');
    errs.push(...e); await ctx.close(); }

  // 4. giảm chuyển động: COO đứng yên ở cửa, không bước, không thở
  { const { ctx, p, errs: e } = await mo(b, { giam: true }); await p.waitForTimeout(1500);   // chờ đo xong khung chân khép
    const a = await p.evaluate(() => window.__xuongGom.doi.coo.thongSo()); await p.waitForTimeout(3000);
    const c = await p.evaluate(() => ({ s: window.__xuongGom.doi.coo.thongSo(), d: window.__xuongGom.VONG[0] }));
    ok(!c.s.dangDi && c.s.x === a.x && c.s.z === a.z && Math.abs(c.s.x - c.d.x) < 1e-6 && c.s.khung === a.khung && c.s.to === a.to, 'giảm chuyển động: COO đứng yên ở cửa xưởng, khung không đổi (' + a.to + ' ' + a.khung + ' → ' + c.s.khung + ')');
    errs.push(...e); await ctx.close(); }

  // 5. tờ sprite tải hỏng: ảnh tĩnh, không lỗi JS
  { const { ctx, p, errs: e } = await mo(b, { hong: true });
    await p.waitForTimeout(800);
    const s = await p.evaluate(() => Object.values(window.__xuongGom.doi).map(a => a.thongSo()));
    ok(s.every(x => x.hong && x.hien && x.anh === 'tinh'), 'tải hỏng: cả 5 người hiện ảnh tĩnh');
    ok(!e.length, 'tải hỏng: không lỗi JS' + (e.length ? ': ' + e[0] : '')); await ctx.close(); }

  ok(!errs.length, 'không lỗi JS' + (errs.length ? ': ' + errs[0] : ''));
  await b.close();
  if (fails) { console.error('xuong-gom-doi: ' + fails + ' lỗi'); process.exit(1); }
  console.log('xuong-gom-doi: đạt');
})().catch(e => { console.error(e); process.exit(1); });
