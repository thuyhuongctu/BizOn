/* Sảnh 2D (js/clay-hub.js) – người chơi đi bằng tranh động như Bến BizOn 3D (30/11/2026, Hương chọn).
 * Bến Phù Sa: thuyền trưởng thuộc đội 5 vai (Minh Long, Thu Hà, Mạnh Chi, Bảo Ngọc, Gia Hân) dùng tờ sprite của vai đó
 * (assets/character/tranh-dong/<vai>-*-v2): đi lên màn hình = quay lưng («đi sau»), đi xuống = «đi trước», đi ngang = «ngang»
 * (sang trái lật gương); đứng quá 0,45 giây thì thở. Đội Phù Sa (Hương, thầy Tú) và sảnh Thương Hiệu (ảnh doanh nghiệp) chưa có
 * tờ đi nên giữ ảnh tĩnh. «Giảm chuyển động» thì giữ ảnh tĩnh. */
'use strict';
const fs = require('fs'), path = require('path');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium; try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
let fails = 0; const check = (ok, msg) => { console.log((ok ? '  ✓ ' : '  ✗ ') + msg); if (!ok) fails++; };
const root = path.join(__dirname, '..');
const hub = fs.readFileSync(path.join(root, 'js/clay-hub.js'), 'utf8'), bps = fs.readFileSync(path.join(root, 'js/bps-hub.js'), 'utf8');
check(/player: \{img, name, tag, x, y, tranhDong\}/.test(hub) && /class="pt"/.test(hub), 'clay-hub nhận player.tranhDong và có khung phát tờ sprite');
check(/'minh-long-cut': 'ceo'/.test(bps) && /tranhDong: tdCua\(capImg\)/.test(bps), 'sảnh Bến Phù Sa nối thuyền trưởng với tờ sprite của vai');

async function moSanh(browser, reduce, team, cap) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, serviceWorkers: 'block', reducedMotion: reduce ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
  await p.route(/\.(woff2?|mp3|m4a|mp4)(\?|$)/, r => r.abort());
  await p.addInitScript(() => { try { localStorage.setItem('bizon-lang', 'vi'); localStorage.setItem('bizon-bps-tour-seen', '1'); sessionStorage.setItem('bps-hs', '1'); } catch (e) {} });
  await p.goto(BASE + '/ben-phu-sa-3d.html', { waitUntil: 'load', timeout: 60000 });
  await p.waitForFunction(() => window.BPSHub && window.ClayHub && window.__bps, null, { timeout: 60000 });
  await p.evaluate(([t, c]) => { window.ftTeam(t); window.ftCap(c); window.BPSHub.open(); }, [team, cap]);
  await p.waitForSelector('#chub .pl');
  return { ctx, p, errs };
}

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const { ctx, p, errs } = await moSanh(browser, false, 0, 1);   // đội mẫu, thuyền trưởng Thu Hà (CFO)
    const ok = await p.waitForFunction(() => document.getElementById('chub').__tranhDong().san, null, { timeout: 20000 }).then(() => true, () => false);
    check(ok, 'thuyền trưởng Thu Hà: tranh động CFO tải xong');
    if (ok) {
      const v = await p.evaluate(() => ({ img: getComputedStyle(document.querySelector('#chub .pi')).display, pt: getComputedStyle(document.querySelector('#chub .pt')).display, bg: document.querySelector('#chub .pt').style.backgroundImage }));
      check(v.img === 'none' && v.pt === 'block' && /cfo-dung-v2\.webp/.test(v.bg), 'ảnh tĩnh ẩn, khung tranh động hiện tờ «đứng» của CFO');
      await p.waitForFunction(() => document.getElementById('chub').__tranhDong().daNap.length === 4, null, { timeout: 20000 }).catch(() => {});
      // máy CI chậm (WebGL phần mềm, vài giây mới xong một khung hình): chờ tới khi đúng thay vì ngủ một khoảng cố định rồi đọc
      const di = async (k, want, lat) => { await p.keyboard.down(k); await p.waitForFunction(([w, l]) => { const t = document.getElementById('chub').__tranhDong(); return t.to === w && (l == null || t.lat === l); }, [want, lat], { timeout: 15000 }).catch(() => {}); const t = await p.evaluate(() => document.getElementById('chub').__tranhDong()); await p.keyboard.up(k); await p.waitForTimeout(700); return t; };
      const d = await di('d', 'di-ngang', 1), a = await di('a', 'di-ngang', -1), w = await di('w', 'di-sau'), s = await di('s', 'di-truoc');
      check(d.to === 'di-ngang' && d.lat === 1 && a.to === 'di-ngang' && a.lat === -1, 'đi sang phải: tờ «ngang»; sang trái: lật gương');
      check(w.to === 'di-sau' && s.to === 'di-truoc', 'đi lên màn hình: «đi sau» (quay lưng); đi xuống: «đi trước»');
      check(d.dem > 0 && s.dem > 0, 'khung hình chạy khi đi');
      await p.waitForTimeout(800);
      check((await p.evaluate(() => document.getElementById('chub').__tranhDong())).to === 'dung', 'đứng quá 0,45 giây: thở (tờ «đứng»)');
      check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'không tràn ngang');
    }
    check(errs.length === 0, 'không lỗi JS' + (errs.length ? ': ' + errs[0] : ''));
    await ctx.close();

    const r2 = await moSanh(browser, false, 1, 0);   // đội Phù Sa (Hương): chưa có tờ đi
    await r2.p.waitForTimeout(1500);
    check(await r2.p.evaluate(() => !document.getElementById('chub').__tranhDong().san && getComputedStyle(document.querySelector('#chub .pi')).display !== 'none'), 'đội Phù Sa (Hương): chưa có tờ đi, giữ ảnh tĩnh');
    await r2.ctx.close();

    const r3 = await moSanh(browser, true, 0, 0);
    await r3.p.waitForTimeout(1500);
    check(await r3.p.evaluate(() => !document.getElementById('chub').__tranhDong().san), 'giảm chuyển động: giữ ảnh tĩnh');
    await r3.ctx.close();
  } finally { await browser.close(); }
  console.log(fails ? '\n' + fails + ' kiểm tra hỏng' : '\nsanh-2d-tranh-dong: ok');
  process.exit(fails ? 1 : 0);
})();
