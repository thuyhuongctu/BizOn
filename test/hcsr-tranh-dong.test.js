/* Hộ Chiếu Sầu Riêng 3D – «Bạn» đi bằng tranh động như Bến BizOn 3D (30/11/2026, Hương chọn).
 * Trước: người chơi là một ảnh đứng (cậu bé / cô bé nón lá) nhún lắc khi đi, không có bước chân. Nay: khi đã chọn vị trí C-suite,
 * người chơi hiện thành chính vai ấy bằng tờ sprite tranh động dùng chung với Bến BizOn (assets/character/tranh-dong/<vai>-*-v2):
 * đi từ trước, ngang (lật gương khi sang trái), từ sau theo góc với máy quay; nhịp khung theo tốc độ; đứng yên thì thở (tờ «dung»).
 * Chưa chọn vị trí, hoặc tờ chưa tải xong / tải hỏng thì vẫn dùng ảnh nón lá. Giảm chuyển động thì khung không chạy. */
'use strict';
const path = require('path');
const fs = require('fs');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium;
try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
let fails = 0; const check = (ok, msg) => { console.log((ok ? '  ✓ ' : '  ✗ ') + msg); if (!ok) fails++; };
const root = path.join(__dirname, '..');
const lines = fs.readFileSync(path.join(root, 'lab/ho-chieu-sau-rieng-3d.html'), 'utf8').split('\n');
const tpl = JSON.parse(lines[lines.findIndex(l => l.trim() === '<script type="__bundler/template">') + 1]);

check(/tranhDong\(id, o\)/.test(tpl) && /static TD = \{ dir: 'assets\/character\/tranh-dong\/', bo: \{ ceo: 1, cmo: 1, coo: 1, cfo: 1, sec: 1 \}/.test(tpl), 'template có tranh động cho 5 vai đội');
check(/this\.avatarCard\.g\.visible = !tdOk/.test(tpl), 'tranh động sẵn sàng thì ẩn ảnh nón lá; chưa sẵn sàng thì giữ ảnh nón lá');
const sheets = ['ceo', 'cmo', 'coo', 'cfo', 'sec'].flatMap(v => ['dung', 'di-sau', 'di-truoc', 'di-ngang'].flatMap(t => [v + '-' + t + '-v2.webp', v + '-' + t + '-v2.json']));
check(sheets.every(f => fs.existsSync(path.join(root, 'assets/character/tranh-dong', f))), 'đủ 20 tờ sprite và 20 tệp JSON của 5 vai');

async function vao(browser, pos, reduce) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 760 }, reducedMotion: reduce ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(BASE + '/lab/ho-chieu-sau-rieng-3d.html?test=1', { waitUntil: 'load', timeout: 120000 });
  await p.waitForFunction(() => window.__hsr3d && window.__hsr3d.state.ready, null, { timeout: 120000 });
  await p.evaluate(() => window.__hsr3d.joinBusiness('packer'));
  await p.waitForFunction(() => window.__hsr3d.state.phase === 'team', null, { timeout: 15000 }).catch(() => {});
  if (pos) await p.evaluate(pos => new Promise(ok => { const h = window.__hsr3d; h.setState({ pos }, () => { h.setAvatar('packer'); h.layoutNpcs(); ok(); }); }), pos);
  await p.evaluate(() => window.__hsr3d.startGame());
  await p.waitForFunction(() => window.__hsr3d.state.phase === 'play', null, { timeout: 20000 }).catch(() => {});
  await p.evaluate(() => window.__hsr3d.setState({ rv: false, showEvent: false, focus: null, talk: null }));
  return { ctx, p, errs };
}

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const { ctx, p, errs } = await vao(browser, 'coo', false);
    const ready = await p.waitForFunction(() => window.__hsr3d.avatarTD && window.__hsr3d.avatarTD.sanSang, null, { timeout: 30000 }).then(() => true, () => false);
    check(ready, 'chọn vị trí COO: tranh động của COO Bảo Ngọc tải xong');
    if (ready) {
      // máy CI chậm (WebGL phần mềm, vài giây mới xong một khung hình): chờ tới khi đúng thay vì ngủ một khoảng cố định rồi đọc
      await p.waitForFunction(() => !window.__hsr3d.avatarCard.g.visible, null, { timeout: 20000 }).catch(() => {});
      check(await p.evaluate(() => !window.__hsr3d.avatarCard.g.visible), 'ảnh nón lá ẩn khi tranh động đã sẵn sàng');
      await p.waitForTimeout(800);
      check((await p.evaluate(() => window.__hsr3d.avatarTD.thongSo())).to === 'dung', 'đứng yên: tờ «dung» (đứng thở)');
      // trong game: bấm W thì đi và khung hình chạy
      await p.evaluate(() => { const h = window.__hsr3d; h.player.position.set(0, 0, 22); h.setState({ focus: null, talk: null, near: null }); });
      await p.keyboard.down('w'); await p.waitForFunction(() => { const t = window.__hsr3d.avatarTD.thongSo(); return t.to.startsWith('di-') && t.dem > 0; }, null, { timeout: 20000 }).catch(() => {});
      const tw = await p.evaluate(() => window.__hsr3d.avatarTD.thongSo()); await p.keyboard.up('w');
      check(tw.to.startsWith('di-') && tw.dem > 0, 'bấm W: tờ đi, khung hình chạy (' + tw.to + ')');
      // logic chọn tờ (độc lập với tốc độ khung hình của máy CI): một tranh động riêng, máy quay đặt ở phía +z của nhân vật
      const r = await p.evaluate(async () => {
        const h = window.__hsr3d, td = h.tranhDong('cmo', { cao: 2.5, tocDi: 3.4 });
        for (let i = 0; i < 100 && td.thongSo().daNap.length < 4; i++) await new Promise(ok => setTimeout(ok, 100));
        const di = (yaw, n) => { for (let i = 0; i < (n || 6); i++) td.capNhat(1 / 30, 6, yaw, 0, 0, 0, 10); return td.thongSo(); };
        const out = { nap: td.thongSo().daNap.length, ve: di(0), xa: di(Math.PI), phai: di(Math.PI / 2), trai: di(-Math.PI / 2) };
        td.capNhat(0.2, 0, 0, 0, 0, 0, 10); out.vuaDung = td.thongSo().to; td.capNhat(0.4, 0, 0, 0, 0, 0, 10); out.dung = td.thongSo().to;
        const a = di(0, 1).dem; di(0, 1); const b = td.thongSo().dem; const c0 = di(0, 1).dem; td.capNhat(1 / 30, 12, 0, 0, 0, 0, 10); const c1 = td.thongSo().dem;
        out.nhip = { cham: b - a, nhanh: c1 - c0 }; td.huy(); return out;
      });
      check(r.nap === 4, 'tải đủ 4 tờ (đứng, đi sau, đi trước, đi ngang)');
      check(r.ve.to === 'di-truoc' && r.xa.to === 'di-sau', 'đi về phía máy quay: tờ «đi trước»; đi ra xa: tờ «đi sau»');
      check(r.phai.to === 'di-ngang' && r.trai.to === 'di-ngang' && r.phai.lat === -r.trai.lat, 'đi ngang sang phải và sang trái: tờ «ngang», lật gương ngược nhau');
      check(r.vuaDung !== 'dung' && r.dung === 'dung', 'vừa dừng giữ khung đi; đứng quá 0,45 giây thì về tờ đứng thở');
      check(r.nhip.nhanh > r.nhip.cham, 'đi nhanh thì khung hình chạy nhanh hơn (nhịp theo tốc độ)');
    }
    // bạn đội đi theo (4 vai còn lại) cũng là tranh động: chỉ nạp tờ đứng trước, ảnh tĩnh ẩn khi sẵn sàng
    const mates = await p.waitForFunction(() => { const h = window.__hsr3d; return ['ceo', 'cmo', 'cfo', 'sec'].every(id => h.npcs[id] && h.npcs[id].td && h.npcs[id].td.sanSang); }, null, { timeout: 30000 }).then(() => true, () => false);
    check(mates, '4 bạn đội (CEO, CMO, CFO, SEC) có tranh động khi người chơi giữ vị trí COO');
    if (mates) {
      await p.waitForFunction(() => ['ceo', 'cmo', 'cfo', 'sec'].every(id => !window.__hsr3d.npcs[id].card.visible), null, { timeout: 20000 }).catch(() => {});
      const m = await p.evaluate(() => { const h = window.__hsr3d; return ['ceo', 'cmo', 'cfo', 'sec'].map(id => ({ card: h.npcs[id].card.visible, nap: h.npcs[id].td.thongSo().daNap })); });
      check(m.every(x => !x.card), 'ảnh tĩnh của bạn đội ẩn khi tranh động đã sẵn sàng');
      check(m.every(x => x.nap.includes('dung')) && m.some(x => x.nap.length < 4), 'bạn đội nạp tờ đứng trước, tờ đi chỉ nạp khi cần (không tải hết cùng lúc)');
      check(await p.evaluate(() => !window.__hsr3d.npcs.coo.on), 'nhân vật trùng vị trí người chơi (COO) không hiện thêm lần nữa');
    }
    check(errs.length === 0, 'không lỗi JS' + (errs.length ? ': ' + errs[0] : ''));
    await ctx.close();

    const r2 = await vao(browser, null, false);
    check(await r2.p.evaluate(() => !window.__hsr3d.avatarTD && window.__hsr3d.avatarCard && window.__hsr3d.avatarCard.g.visible), 'chưa chọn vị trí: vẫn là ảnh cậu bé / cô bé nón lá');
    await r2.ctx.close();

    const r3 = await vao(browser, 'ceo', true);
    const ok3 = await r3.p.waitForFunction(() => window.__hsr3d.avatarTD && window.__hsr3d.avatarTD.sanSang, null, { timeout: 30000 }).then(() => true, () => false);
    if (ok3) { await r3.p.keyboard.down('w'); await r3.p.waitForFunction(() => window.__hsr3d.avatarTD.thongSo().to === 'di-sau', null, { timeout: 20000 }).catch(() => {}); const ts = await r3.p.evaluate(() => window.__hsr3d.avatarTD.thongSo()); await r3.p.keyboard.up('w');
      check(ts.to === 'di-sau' && ts.dem === 0, 'giảm chuyển động: vẫn đổi hướng nhưng khung hình đứng yên'); }
    else check(false, 'giảm chuyển động: tranh động CEO tải xong');
    await r3.ctx.close();
  } finally { await browser.close(); }
  console.log(fails ? '\n' + fails + ' kiểm tra hỏng' : '\nhcsr-tranh-dong: ok');
  process.exit(fails ? 1 : 0);
})();
