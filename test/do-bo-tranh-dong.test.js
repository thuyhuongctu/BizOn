/* Hộ Chiếu Thương Hiệu 3D / Hộ Chiếu Mini 3D (bp3d.js + bp-clay-cast.js) – đội đổ bộ bằng tranh động (30/11/2026, Hương chọn).
 * 5 vai đội (CEO, CFO, CMO, COO, SEC) dùng tờ sprite của Bến BizOn: đứng thở bằng tờ «dung» (cả đội ngồi trên thuyền sen), khi
 * thâm nhập một thị trường thì đi bộ từ mép đảo phía thuyền vào chỗ đứng (tờ «đi» theo hướng trên màn hình), tới nơi reo rồi thở.
 * Ảnh đất sét tĩnh hiện trước; tải hỏng hay «giảm chuyển động» thì giữ ảnh tĩnh và cử động cũ. */
'use strict';
const fs = require('fs'), path = require('path');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium; try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
let fails = 0; const check = (ok, msg) => { console.log((ok ? '  ✓ ' : '  ✗ ') + msg); if (!ok) fails++; };
const root = path.join(__dirname, '..');
const cast = fs.readFileSync(path.join(root, 'bp-clay-cast.js'), 'utf8'), bp = fs.readFileSync(path.join(root, 'bp3d.js'), 'utf8');
check(/const TD = \{ ceo: 1, cfo: 1, cmo: 1, coo: 1, sec: 1 \}/.test(cast) && /if \(TD\[id\] && !GIAM\) return tdChar\(id, height\)/.test(cast), 'bp-clay-cast dựng 5 vai đội bằng tranh động (trừ khi giảm chuyển động)');
check(/r\.userData\.walk = \{ x0:/.test(bp) && /u\.tdDir = /.test(bp), 'bp3d: đổ bộ đi bộ từ mép đảo vào chỗ đứng, chọn tờ theo hướng trên màn hình');

async function mo(browser, trang, reduce) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block', reducedMotion: reduce ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
  await p.route(/\.(woff2?|mp3|m4a|mp4)(\?|$)/, r => r.abort());
  await p.addInitScript(() => { try { localStorage.setItem('bizon-bp3d-land', 'team'); } catch (e) {} });
  await p.goto(BASE + '/' + encodeURI(trang), { waitUntil: 'load', timeout: 90000 });
  const ok = await p.waitForFunction(() => window.__bp && window.__bp3dLanded, null, { timeout: 90000 }).then(() => true, () => false);
  return { ctx, p, errs, ok };
}

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const { ctx, p, errs, ok } = await mo(browser, 'Ho Chieu Thuong Hieu 3D.html', false);
    check(ok, 'Hộ Chiếu Thương Hiệu 3D sẵn sàng');
    if (ok) {
      await p.evaluate(() => { const i = document.getElementById('bp-intro'); if (i) i.classList.add('hidden'); });
      await p.waitForFunction(() => document.body.classList.contains('bp3d-playing'), null, { timeout: 20000 }).catch(() => {});
      await p.waitForTimeout(1200);
      await p.evaluate(() => { const S = window.__bp.S; S.entered[S.entered.findIndex(v => v == null)] = 1; });
      await p.waitForFunction(() => window.__bp3dLanded().length === 5, null, { timeout: 20000 }).catch(() => {});
      const s0 = await p.evaluate(() => window.__bp3dLanded());
      check(s0.length === 5 && s0.every(o => o.walking), 'thâm nhập một thị trường (chế độ cả đội): 5 người đổ bộ, đang đi vào đảo');
      const di = await p.waitForFunction(() => window.__bp3dLanded().some(o => o.walking && /^di-/.test(o.to || '')), null, { timeout: 60000 }).then(() => true, () => false);
      check(di, 'trong lúc đi dùng tờ «đi» (chân bước)');
      const xong = await p.waitForFunction(() => window.__bp3dLanded().every(o => !o.walking), null, { timeout: 120000 }).then(() => true, () => false);
      // máy CI chậm: đội vừa dừng thì tờ «dung» chưa kịp thay sau 2,5 giây (hỏng trên CI ngày 1/12/2026); chờ tới khi đúng, tối đa 30 giây
      await p.waitForFunction(() => window.__bp3dLanded().every(o => o.san && o.to === 'dung'), null, { timeout: 30000 }).catch(() => {});
      const s1 = await p.evaluate(() => window.__bp3dLanded());
      check(xong && s1.every(o => o.san && o.to === 'dung'), 'tới chỗ đứng: thôi đi, đứng thở bằng tờ «dung»');
    }
    check(errs.length === 0, 'không lỗi JS' + (errs.length ? ': ' + errs[0] : ''));
    await ctx.close();

    const m = await mo(browser, 'Ho Chieu Mini 3D.html', false);
    check(m.ok && m.errs.length === 0, 'Hộ Chiếu Mini 3D (cùng bp3d.js) mở được, không lỗi JS' + (m.errs.length ? ': ' + m.errs[0] : ''));
    await m.ctx.close();

    const r = await mo(browser, 'Ho Chieu Thuong Hieu 3D.html', true);
    if (r.ok) {
      await r.p.evaluate(() => { const i = document.getElementById('bp-intro'); if (i) i.classList.add('hidden'); });
      await r.p.waitForTimeout(1500); await r.p.evaluate(() => { const S = window.__bp.S; S.entered[S.entered.findIndex(v => v == null)] = 1; });
      await r.p.waitForFunction(() => window.__bp3dLanded().length > 0, null, { timeout: 20000 }).catch(() => {});
      check(await r.p.evaluate(() => window.__bp3dLanded().every(o => o.san === undefined)), 'giảm chuyển động: giữ ảnh đất sét tĩnh');
    } else check(false, 'giảm chuyển động: trang sẵn sàng');
    await r.ctx.close();
  } finally { await browser.close(); }
  console.log(fails ? '\n' + fails + ' kiểm tra hỏng' : '\ndo-bo-tranh-dong: ok');
  process.exit(fails ? 1 : 0);
})();
