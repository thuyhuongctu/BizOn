/* Đặc tả 018, câu chuyện 2 (PR 2): năm vai đội đứng sau đúng ghế ở Bàn họp chiến lược 3D (strategy-table-3d.html).
 * - 5 nhân vật, mỗi người đứng sau lưng ghế chair_<VAI> (phía ngoài bàn), chân trên sàn, có bóng; chiều cao theo CAO_TRANH;
 * - ghế CEO quay mặt vào bàn như bốn ghế kia (trước 03/12/2026 quay lưng vào bàn);
 * - máy quay ra sau lưng một người thì thấy tờ «di-sau», nhìn trước mặt thì «di-truoc»; đứng yên dùng khung chân khép;
 * - bấm vào một người: người đó nhìn máy quay (tờ «dung»), hiện nhãn tên + vai VI/EN; bấm chỗ trống thì nhãn tắt;
 * - tờ sprite tải hỏng: ảnh tĩnh, không lỗi JS; giảm chuyển động: không thở (khung đứng yên);
 * - js/three-d-stage.js có móc moiKhung; trang nạp js/tranh-dong-co-dien.js; sw.js lưu sẵn. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
const html = R('strategy-table-3d.html');
assert.ok(html.indexOf('js/tranh-dong-co-dien.js') > html.indexOf('js/three-d-stage.js'), 'nạp tranh động sau khung 3D');
assert.match(R('js/three-d-stage.js'), /ThreeDStage\.prototype\.moiKhung = function/, 'khung 3D có móc moiKhung');
assert.match(html, /name: 'CEO', x: -TL \/ 2 - 0\.32, z: 0, ry: -Math\.PI \/ 2/, 'ghế CEO quay mặt vào bàn');
const { core } = require('../js/tranh-dong-co-dien.js');
assert.equal(core.khungChanKhep([30, 12, 8, 20]), 2, 'chọn khung chân khép nhất');
assert.equal(core.khungChanKhep([]), 0, 'không đo được thì khung đầu');
assert.ok(R('sw.js').includes("'./js/tranh-dong-co-dien.js'") && R('sw.js').includes("'./js/three-d-stage.js'"), 'sw.js lưu sẵn hai tệp chung');

const { chromium } = require('playwright');
const VAI = ['CEO', 'CFO', 'CMO', 'COO', 'SEC'];
async function mo(b, { lang = 'vi', hong = false, giam = false } = {}) {
  const ctx = await b.newContext({ viewport: { width: 1100, height: 760 }, reducedMotion: giam ? 'reduce' : 'no-preference' });
  await ctx.addInitScript(l => { try { localStorage.setItem('bizon-lang', l); } catch (e) {} }, lang);
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  if (hong) await p.route(/tranh-dong\/.*\.(webp|json)(\?|$)/, r => r.abort());
  await p.goto(BASE + '/strategy-table-3d.html', { waitUntil: 'load', timeout: 60000 });
  await p.waitForFunction(h => window.__banHop && Object.values(window.__banHop.doi).length === 5 &&
    Object.values(window.__banHop.doi).every(a => (h ? a.hong : a.sanSang)), hong, { timeout: 45000 });
  await p.evaluate(() => { const s = document.querySelector('three-d-stage'); s._idle = -1e9; });   // dừng tự xoay
  await p.waitForTimeout(300);
  return { ctx, p, errs };
}
const quayMay = (p, theta, phi = 1.05) => p.evaluate(([t, ph]) => { const s = document.querySelector('three-d-stage'); s._idle = -1e9; s._theta = t; s._phi = ph; s._updateCamera(); }, [theta, phi]);
const ts = p => p.evaluate(() => Object.fromEntries(Object.entries(window.__banHop.doi).map(([v, a]) => [v, a.thongSo()])));

(async () => {
  const b = await chromium.launch(); let fails = 0; const errs = [];
  const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };

  { const { ctx, p, errs: e } = await mo(b);
    // 1. chỗ đứng: sau lưng ghế (xa bàn hơn ghế), chân trên sàn, có bóng; chiều cao theo CAO_TRANH
    const v = await p.evaluate(() => {
      const st = document.querySelector('three-d-stage')._object, out = {};
      for (const k of Object.keys(window.__banHop.doi)) {
        const a = window.__banHop.doi[k], ghe = st.getObjectByName('chair_' + k), lung = ghe.getObjectByName('chair_back');
        const pg = ghe.getWorldPosition(new ghe.position.constructor()), pl = lung.getWorldPosition(new ghe.position.constructor()), pn = a.root.getWorldPosition(new ghe.position.constructor());
        const dx = pl.x - pg.x, dz = pl.z - pg.z, n = Math.hypot(dx, dz);
        out[k] = { sau: ((pn.x - pg.x) * dx + (pn.z - pg.z) * dz) / n, ngang: Math.abs((pn.x - pg.x) * dz - (pn.z - pg.z) * dx) / n, y: pn.y, xaBan: Math.hypot(pn.x, pn.z) - Math.hypot(pg.x, pg.z) };
      }
      return out;
    });
    const s = await ts(p);
    for (const k of VAI) {
      ok(v[k].sau > 0.4 && v[k].ngang < 0.05 && v[k].xaBan > 0.2, k + ': đứng ngay sau lưng ghế, phía ngoài bàn (sau ' + v[k].sau.toFixed(2) + ')');
      ok(Math.abs(v[k].y - 0.03) < 0.005 && s[k].bong && s[k].hien && s[k].anh === 'sprite', k + ': chân trên thảm, có bóng, hiện tranh động');
    }
    ok(Math.abs(s.CEO.cao / s.CFO.cao - 1.2 / 1.12) < 0.001 && Math.abs(s.SEC.cao / s.CEO.cao - 1.1 / 1.2) < 0.001, 'chiều cao theo CAO_TRANH (CEO 1,2 · CFO 1,12 · Thư ký 1,1)');
    // 2. máy quay đứng phía +z: CFO, CMO (ghế phía +z, nhìn về −z) quay lưng; COO, Thư ký (phía −z) quay mặt
    await quayMay(p, 0); await p.waitForTimeout(250);
    let t = await ts(p);
    ok(t.CFO.to === 'di-sau' && t.CMO.to === 'di-sau', 'máy quay sau lưng CFO, CMO: tờ «di-sau» (' + t.CFO.to + ', ' + t.CMO.to + ')');
    ok(t.COO.to === 'di-truoc' && t.SEC.to === 'di-truoc', 'máy quay trước mặt COO, Thư ký: tờ «di-truoc»');
    await quayMay(p, Math.PI); await p.waitForTimeout(1200); t = await ts(p);   // tờ chưa dùng tới được tải khi cần: chờ tải
    ok(t.COO.to === 'di-sau' && t.CFO.to === 'di-truoc', 'xoay sang phía −z: đổi ngược lại (COO ' + t.COO.to + ', CFO ' + t.CFO.to + ')');
    // 3. bấm vào CFO (chiếu điểm giữa thân lên màn hình rồi bấm chuột thật)
    await quayMay(p, Math.PI * 0.15, 1.2); await p.waitForTimeout(250);
    const diem = await p.evaluate(() => { const a = window.__banHop.doi.CFO, c = document.querySelector('canvas'), r = c.getBoundingClientRect(), v = a.root.getWorldPosition(a.root.position.clone()); v.y += a.cao * 0.55;
      const s = document.querySelector('three-d-stage'); v.project(s._camera); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; });
    await p.mouse.click(diem.x, diem.y); await p.waitForTimeout(400);
    let nh = await p.evaluate(() => { const n = document.getElementById('nhan'); return { hien: !n.hidden, chu: n.textContent, chon: window.__banHop.chon, to: window.__banHop.doi.CFO.thongSo().to }; });
    ok(nh.hien && nh.chon === 'CFO' && /CFO Thu Hà/.test(nh.chu) && /Giám đốc tài chính/.test(nh.chu), 'bấm vào CFO: hiện nhãn «CFO Thu Hà · Giám đốc tài chính» (' + nh.chu + ')');
    ok(nh.to === 'dung', 'CFO quay ra nhìn máy quay (tờ «dung»)');
    await p.mouse.click(40, 380); await p.waitForTimeout(300);
    nh = await p.evaluate(() => ({ hien: !document.getElementById('nhan').hidden, chon: window.__banHop.chon, to: window.__banHop.doi.CFO.thongSo().to }));
    ok(!nh.hien && nh.chon === null && nh.to !== 'dung', 'bấm chỗ trống: nhãn tắt, CFO quay lại nhìn bàn');
    errs.push(...e); await ctx.close(); }

  // 4. EN: nhãn tiếng Anh
  { const { ctx, p, errs: e } = await mo(b, { lang: 'en' });
    await p.evaluate(() => window.__banHop.chonVai('SEC')); await p.waitForTimeout(200);
    const chu = await p.evaluate(() => document.getElementById('nhan').textContent);
    ok(/Secretary Gia Hân/.test(chu) && /Secretary$/.test(chu), 'EN: «Secretary Gia Hân · Secretary» (' + chu + ')');
    errs.push(...e); await ctx.close(); }

  // 5. tờ sprite tải hỏng: ảnh tĩnh, không lỗi JS
  { const { ctx, p, errs: e } = await mo(b, { hong: true });
    await p.waitForTimeout(800); const s = await ts(p);
    ok(VAI.every(k => s[k].hong && s[k].hien && s[k].anh === 'tinh'), 'tải hỏng: cả 5 người hiện ảnh tĩnh');
    ok(!e.length, 'tải hỏng: không lỗi JS' + (e.length ? ': ' + e[0] : '')); await ctx.close(); }

  // 6. giảm chuyển động: người được chọn không thở (khung đứng yên)
  { const { ctx, p, errs: e } = await mo(b, { giam: true });
    await p.evaluate(() => window.__banHop.chonVai('CEO')); await p.waitForTimeout(250);
    const k1 = await p.evaluate(() => window.__banHop.doi.CEO.thongSo().khung); await p.waitForTimeout(700);
    const k2 = await p.evaluate(() => window.__banHop.doi.CEO.thongSo().khung);
    ok(k1 === k2, 'giảm chuyển động: không thở (khung ' + k1 + ' → ' + k2 + ')');
    errs.push(...e); await ctx.close(); }

  ok(!errs.length, 'không lỗi JS' + (errs.length ? ': ' + errs[0] : ''));
  await b.close();
  if (fails) { console.error('ban-hop-doi: ' + fails + ' lỗi'); process.exit(1); }
  console.log('ban-hop-doi: đạt');
})().catch(e => { console.error(e); process.exit(1); });
