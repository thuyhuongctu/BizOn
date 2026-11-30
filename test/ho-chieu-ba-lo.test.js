/* Hộ Chiếu Sầu Riêng – Gửi theo 3 lô (đặc tả 014, PR 2).
 * Phần Node: quy đổi lô ↔ alloc (null khi tỷ trọng lẻ), quy tròn, gửi/rút, lô ở cửa vừa đóng trả về chợ, khối lô hiện đủ lý do khóa,
 * tấn mỗi lô và phần vượt hạn mức; SC-002: 4 doanh nghiệp × 2 hạt giống, ván 6 vụ chơi bằng lô = engine nhập thẳng alloc.
 * Phần tĩnh: ba bản nạp lab/ho-chieu-sau-rieng-lo.js, bundle 3D có asset, sw.js cache tệp mới, hướng dẫn có mục mới.
 * Phần trình duyệt (BIZON_URL): bản gọn mở ván mới với 3 lô trống, 3 lần chạm + chốt vụ 1 trong ≤ 60 giây (SC-003), nhật ký
 * CHANGE_ALLOC_<kênh>, rút lô, cảnh báo vượt hạn mức, «Chia chi tiết» trả lại thanh trượt, vụ sau giữ 3 lô; bản lớp học mở ván lưu
 * tỷ trọng lẻ ở chế độ chi tiết kèm một dòng báo; 360 px không tràn ngang; bản 3D có khối lô ở thẻ «Kênh» và hàng lô trên bàn. */
'use strict';
const path = require('path');
const fs = require('fs');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium;
try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
let fails = 0; const check = (ok, msg) => { console.log((ok ? '  ✓ ' : '  ✗ ') + msg); if (!ok) fails++; };
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const E = require('../lab/ho-chieu-sau-rieng-engine.js');
const D = require('../lab/ho-chieu-sau-rieng-data.js');
let Lo = null;
try { Lo = require('../lab/ho-chieu-sau-rieng-lo.js'); } catch (e) { check(false, 'có mô-đun lab/ho-chieu-sau-rieng-lo.js'); }
const near = (a, b, eps) => Math.abs(a - b) <= (eps || 1e-9);

if (Lo) {
  // --- quy đổi lô ↔ alloc ---
  const pk = E.newGame(D, 'packer', 7), open = Lo.openIds(D, pk, {});
  check(open.join(',') === 'BORDER,TW,DOM', 'cơ sở đóng gói vụ 1: mở tiểu ngạch, Đài Loan, nội địa');
  const a1 = Lo.lotsToAlloc(D, ['BORDER', 'TW', null], open);
  check(near(a1.BORDER, 100 / 3) && near(a1.TW, 100 / 3) && near(a1.DOM, 100 / 3) && a1.CN === 0 && a1.JP === 0, 'lô 1 tiểu ngạch, lô 2 Đài Loan, lô 3 trống → mỗi kênh 1/3, trống về nội địa');
  check(near(Lo.lotsToAlloc(D, ['CN', 'TW', 'TW'], open).DOM, 100 / 3), 'lô gửi vào cửa khóa tính về nội địa');
  check(JSON.stringify(Lo.allocToLots(D, a1)) === '["BORDER","TW",null]', 'alloc 1/3 → 3 lô (theo thứ tự kênh, lô trống ở cuối)');
  check(JSON.stringify(Lo.allocToLots(D, { BORDER: 1, TW: 2 })) === '["BORDER","TW","TW"]' && JSON.stringify(Lo.allocToLots(D, { DOM: 100 })) === '[null,null,null]', 'alloc chưa chuẩn hóa vẫn nhận ra bội số 1/3');
  check(Lo.allocToLots(D, { BORDER: 25, TW: 45, DOM: 30 }) === null && Lo.allocToLots(D, { BORDER: 33, TW: 33, DOM: 34 }) === null, 'tỷ trọng lẻ (25/45/30, 33/33/34) → null');
  check(JSON.stringify(Lo.roundToLots(D, { BORDER: 50, DOM: 40, TW: 10 }, open)) === '["BORDER","BORDER",null]', 'quy tròn 50/40/10 về 3 lô theo phần dư lớn nhất');
  check(JSON.stringify(Lo.roundToLots(D, { CN: 90, TW: 10 }, open)) === '["TW","TW","TW"]', 'quy tròn chỉ tính cửa đang mở (chính ngạch khóa: Đài Loan chiếm trọn, như engine chuẩn hóa)');
  // --- gửi, rút, giữ thứ tự, cửa vừa đóng ---
  let lots = Lo.send([null, null, null], 'TW'); lots = Lo.send(lots, 'BORDER'); lots = Lo.send(lots, 'TW');
  check(JSON.stringify(lots) === '["TW","BORDER","TW"]' && JSON.stringify(Lo.send(lots, 'BORDER')) === JSON.stringify(lots), 'gửi lần lượt vào ô trống; đủ 3 lô thì không gửi thêm');
  const u = Lo.undo(lots);
  check(u.id === 'TW' && JSON.stringify(u.lots) === '["TW","BORDER",null]', '«Rút lô vừa gửi» trả lô 3 về chợ');
  check(near(Lo.lotsToAlloc(D, lots, open).TW - Lo.lotsToAlloc(D, u.lots, open).TW, 100 / 3), 'rút lô: tỷ trọng cửa vừa rút giảm đúng 1/3');
  check(JSON.stringify(Lo.reconcile(['TW', 'BORDER', null], ['BORDER', 'TW', null])) === '["TW","BORDER",null]' && JSON.stringify(Lo.reconcile(['TW', 'TW', null], ['BORDER', 'TW', null])) === '["BORDER","TW",null]', 'giữ thứ tự gửi khi cùng bộ lô; khác bộ thì lấy bộ mới');
  const sn = Lo.sanitize(['JP', 'TW', 'JP'], ['TW', 'DOM']);
  check(JSON.stringify(sn.lots) === '[null,"TW",null]' && sn.returned.join() === 'JP,JP', 'cửa vừa đóng giữa ván: lô đã gửi vào đó trả về chợ');
  check(JSON.stringify(Lo.allocDiff(D, { BORDER: 0, DOM: 100 }, a1)) === '[["BORDER",0,33.33],["TW",0,33.33],["DOM",100,33.33]]', 'nhật ký: CHANGE_ALLOC theo từng kênh, số làm tròn 2 chữ số');

  // --- khối lô: lý do khóa lấy từ lockReason (PR 1) ---
  const dec0 = { priority: 'area', linked: 0.3, induce: false, alloc: Lo.lotsToAlloc(D, [null, null, null]), intel: [], option: 0 };
  const v1 = Lo.view(D, pk, dec0, {}, null), gate = (v, id) => v.gates.find(g => g.id === id);
  check(gate(v1, 'CN').reason.code === 'code' && gate(v1, 'FROZEN').reason.code === 'freezer' && gate(v1, 'JP').reason.code === 'test' && gate(v1, 'TW').open && gate(v1, 'BORDER').open, 'khối lô: chính ngạch thiếu mã, đông lạnh thiếu hầm đông, Nhật thiếu kiểm nghiệm; tiểu ngạch, Đài Loan mở');
  const ok = JSON.parse(JSON.stringify(pk)); ok.assets.area = true; ok.assets.pack = true; ok.assets.test = 1;
  check(gate(Lo.view(D, ok, dec0, { closeJP: true }, null), 'JP').reason.code === 'closed', 'khối lô: Nhật đóng do biến cố');
  const sus = JSON.parse(JSON.stringify(ok)); sus.suspendedUntil = sus.n;
  check(gate(Lo.view(D, sus, dec0, {}, null), 'CN').reason.code === 'suspended', 'khối lô: mã chính ngạch tạm dừng');
  const D2 = JSON.parse(JSON.stringify(D)); D2.seasons[0].borderCut = 1;
  check(gate(Lo.view(D2, pk, dec0, {}, null), 'BORDER').reason.code === 'border', 'khối lô: cửa khẩu đóng');
  const vJP = Lo.view(D, ok, Object.assign({}, dec0, { alloc: Lo.lotsToAlloc(D, ['JP', 'TW', null]) }), { closeJP: true }, null);
  check(vJP.returned.join() === 'JP' && near(vJP.alloc.DOM, 200 / 3) && vJP.alloc.JP === 0, 'đổi phương án biến cố đóng Nhật: lô Nhật về chợ, alloc cập nhật');
  check(Lo.view(D, pk, Object.assign({}, dec0, { alloc: { BORDER: 25, TW: 45, DOM: 30 } }), {}, null) === null, 'alloc lẻ: không vẽ khối lô (giao diện phải ở «Chia chi tiết»)');

  // --- tấn mỗi lô, phần vượt hạn mức ---
  const sold = E.playSeason(D, pk, dec0, { expected: true }).history[0].sellable;
  check(near(v1.tons.each, Math.round(sold / 3 * 10) / 10, 1e-9) && v1.tons.each > 0, 'tấn mỗi lô = lượng bán được / 3, làm tròn 1 chữ số (' + v1.tons.each + ' t)');
  const v2 = Lo.view(D, pk, Object.assign({}, dec0, { alloc: Lo.lotsToAlloc(D, ['TW', 'TW', null]) }), {}, null);
  const ov = v2.tons.over.find(x => x.id === 'TW');
  check(!!ov && near(ov.t, Math.round((sold * 2 / 3 - 50) * 10) / 10, 0.11) && /vượt hạn mức/.test(Lo.lotsHtml(D, v2, 'vi')), 'hai lô Đài Loan (hạn mức 50 t): báo phần vượt về nội địa');
  check(gate(v1, 'BORDER').cap === 260 && gate(v2, 'TW').cap === 50, 'nút cửa ghi hạn mức thật của vụ');
  const D3 = JSON.parse(JSON.stringify(D)); D3.seasons[0].borderCut = 0.5;
  check(gate(Lo.view(D3, pk, dec0, {}, null), 'BORDER').cap === 130, 'cửa khẩu siết 50 %: nút tiểu ngạch ghi tối đa 130 t');
  // --- HTML ---
  const h = Lo.lotsHtml(D, v1, 'vi'), hen = Lo.lotsHtml(D, v1, 'en');
  check((h.match(/class="durian-lot /g) || []).length === 3 && /data-lot-send="TW"/.test(h) && /data-lot-undo/.test(h) && /data-lot-mode="chitiet"/.test(h), 'khối lô: 3 ô lô, nút gửi theo cửa, «Rút lô vừa gửi», «Chia chi tiết»');
  check(/🔒 Cần hầm đông/.test(h) && /Ship in 3 lots/.test(hen) && /Recall last lot/.test(hen) && /Detailed split/.test(hen), 'lý do khóa trong khối lô; chữ EN đủ');
  check(!(/<script|\son\w+=/i.test(h)) && (h.match(/<button /g) || []).length === (h.match(/type="button"/g) || []).length, 'không có script hay thuộc tính sự kiện; mọi nút có type="button"');
  check(/min-height:44px/.test(fs.readFileSync(path.join(root, 'lab/ho-chieu-sau-rieng-lo.js'), 'utf8')), 'vùng chạm ≥ 44 px');

  // --- SC-002: chơi bằng 3 lô = engine nhập thẳng alloc (4 doanh nghiệp × 2 hạt giống × 6 vụ) ---
  let same = 0, total = 0;
  for (const roleId of Object.keys(D.roles)) {
    for (const seed of [11, 2027]) {
      let sLot = E.newGame(D, roleId, seed), sDir = E.newGame(D, roleId, seed);
      for (let k = 0; k < D.seasons.length; k++) {
        const ev = E.eventFor(D, sLot), option = ev ? k % ev.options.length : 0, eff = ev ? ev.options[option].eff || {} : {};
        const op = Lo.openIds(D, sLot, eff).filter(id => id !== 'DOM');
        const pickLots = [op[k % op.length] || null, op[(k + 1) % op.length] || null, k % 3 === 0 ? null : (op[0] || null)];
        const pri = D.priorities[k % D.priorities.length].id, base = { priority: pri, linked: [1, 0.5, 0][k % 3], induce: k % 2 === 0, intel: [], option };
        const counts = {}; pickLots.forEach(id => { const key = id && op.includes(id) ? id : 'DOM'; counts[key] = (counts[key] || 0) + 1; });
        sLot = E.playSeason(D, sLot, Object.assign({}, base, { alloc: Lo.lotsToAlloc(D, pickLots, Lo.openIds(D, sLot, eff)) }));
        sDir = E.playSeason(D, sDir, Object.assign({}, base, { alloc: counts }));
      }
      total++;
      const a = E.summary(D, sLot), b = E.summary(D, sDir);
      if (near(sLot.cash, sDir.cash, 1e-9) && near(sLot.rep, sDir.rep, 1e-9) && near(a.total, b.total, 1e-9)) same++;
    }
  }
  check(same === total && total === 8, `SC-002: ${same}/${total} ván 6 vụ chơi bằng 3 lô cho tiền, uy tín, điểm bằng hệt engine nhập alloc trực tiếp`);
  // so với thanh trượt 33/33/34: lệch nhỏ (vì vậy lô giữ giá trị 100/3 chính xác)
  const g1 = E.playSeason(D, pk, Object.assign({}, dec0, { alloc: Lo.lotsToAlloc(D, ['BORDER', 'TW', null]) }));
  const g2 = E.playSeason(D, pk, Object.assign({}, dec0, { alloc: { BORDER: 33, TW: 33, DOM: 34 } }));
  check(Math.abs(g1.cash - g2.cash) < 0.5, '3 lô so với 33/33/34: chênh dưới 0,5 tỷ một vụ (' + Math.abs(g1.cash - g2.cash).toFixed(3) + ')');

  // --- chế độ nhớ theo máy, chịu được trình duyệt chặn lưu ---
  const mem = { v: {}, getItem(k) { return this.v[k] || null; }, setItem(k, x) { this.v[k] = x; } };
  check(Lo.getMode(mem) === 'lo', 'mặc định chế độ 3 lô');
  Lo.setMode('chitiet', mem); check(Lo.getMode(mem) === 'chitiet' && mem.v.durian_mode === 'chitiet', 'nhớ «Chia chi tiết» ở localStorage[durian_mode]');
  const bad = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  let threw = false; try { Lo.setMode('lo', bad); check(Lo.getMode(bad) === 'lo', 'localStorage bị chặn: vẫn chạy, về mặc định 3 lô'); } catch (e) { threw = true; }
  check(!threw, 'getMode/setMode có try/catch');
}

// --- tĩnh ---
const p2d = read('lab/ho-chieu-sau-rieng.html'), pv2 = read('lab/ho-chieu-sau-rieng-v2.html'), dp2 = read('js/dp2-ui.js'), sw = read('sw.js'), core = read('lab/ho-chieu-sau-rieng-core.js');
check(p2d.includes('<script src="ho-chieu-sau-rieng-lo.js"></script>') && /Lo\.lotsHtml\(/.test(p2d), 'bản lớp học nạp mô-đun lô và vẽ khối lô');
check(pv2.includes('<script src="ho-chieu-sau-rieng-lo.js"></script>') && /Lo\.lotsHtml\(/.test(dp2), 'bản gọn nạp mô-đun lô và vẽ khối lô');
check(/DurianLots/.test(core) && /lotsToAlloc\(D, \[null, null, null\]\)/.test(core), 'lõi chung: ván mới mở với 3 lô trống, vụ sau giữ 3 lô');
check(sw.includes("'./lab/ho-chieu-sau-rieng-lo.js'"), 'sw.js cache lab/ho-chieu-sau-rieng-lo.js');
const rb = read('scripts/release/rebundle-ho-chieu-sau-rieng-3d.mjs');
const m = rb.match(/'([0-9a-f-]{36})': 'lab\/ho-chieu-sau-rieng-lo\.js'/);
check(!!m, 'công cụ đóng gói 3D có asset mô-đun lô');
const lines = read('lab/ho-chieu-sau-rieng-3d.html').split('\n');
const tpl = JSON.parse(lines[lines.findIndex(l => l.trim() === '<script type="__bundler/template">') + 1]);
check(!!m && tpl.includes('<script src="' + m[1] + '"') && /data-lots="dock"/.test(tpl) && /data-lots="board"/.test(tpl), 'template 3D nạp mô-đun lô, có khối lô ở thẻ «Kênh» và hàng lô trên «Bàn chia kênh»');
const guide = read('docs/huong-dan-ho-chieu-sau-rieng.md');
check(/Gửi theo 3 lô/.test(guide) && /Chia chi tiết/.test(guide), 'hướng dẫn có mục «Gửi theo 3 lô» và «Chia chi tiết»');

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    // --- bản gọn: ván mới, 3 lần chạm + chốt ---
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
    const pg = await ctx.newPage(); const errors = []; pg.on('pageerror', e => errors.push(e.message)); pg.on('dialog', d => d.accept());
    await pg.addInitScript(() => { try { if (!sessionStorage.getItem('blo')) { localStorage.clear(); sessionStorage.setItem('blo', '1'); } localStorage.setItem('bizon-lang', 'vi'); } catch (e) {} });
    await pg.route(/\.(woff2?|mp3|m4a)(\?|$)/, r => r.abort());
    await pg.goto(BASE + '/lab/ho-chieu-sau-rieng-v2.html', { waitUntil: 'load', timeout: 60000 });
    await pg.waitForFunction(() => window.DP2 && DP2.phase() === 'start', null, { timeout: 20000 });
    await pg.fill('input[name=cls]', 'KT330H-BALO'); await pg.fill('input[name=team]', 'team_07');
    await pg.click('[data-act=role][data-v=packer]'); await pg.click('#dp2-login button[type=submit]');
    await pg.waitForSelector('#dp2-commit');
    const s0 = await pg.evaluate(() => ({ lots: [...document.querySelectorAll('.durian-lot')].map(e => e.dataset.to), sliders: document.querySelectorAll('input[data-ch]').length, tons: (document.querySelector('.durian-lot .tn') || {}).textContent }));
    check(s0.lots.join() === 'DOM,DOM,DOM' && s0.sliders === 0 && / t$/.test(s0.tons || ''), 'bản gọn: ván mới mở ở chế độ 3 lô, cả 3 lô trống, ghi tấn mỗi lô, không có thanh trượt');
    const t0 = Date.now();
    await pg.click('[data-lot-send=BORDER]'); await pg.click('[data-lot-send=TW]'); await pg.click('[data-lot-send=BORDER]');
    const s1 = await pg.evaluate(() => ({ lots: [...document.querySelectorAll('.durian-lot')].map(e => e.dataset.to), full: [...document.querySelectorAll('[data-lot-send]')].every(b => b.disabled), atlas: (document.querySelector('.durian-atlas path[data-ch=TW]') || {}).dataset }));
    check(s1.lots.join() === 'BORDER,TW,BORDER' && s1.full, '3 lần chạm: lô 1 tiểu ngạch, lô 2 Đài Loan, lô 3 tiểu ngạch; đủ 3 lô thì khóa nút gửi');
    check(s1.atlas && s1.atlas.st === 'go', 'Atlas vẽ lại theo lô: tuyến Cao Hùng tô vàng');
    await pg.click('[data-act=goal]');
    await pg.fill('[data-field=why]', 'Chia hai lô tiểu ngạch vì Đài Loan chỉ nhận 50 tấn.');
    await pg.dispatchEvent('[data-field=why]', 'change');
    await pg.click('#dp2-commit');
    await pg.waitForFunction(() => DP2.phase() === 'result', null, { timeout: 10000 }).catch(() => {});
    const secs = (Date.now() - t0) / 1000;
    check(await pg.evaluate(() => DP2.phase() === 'result') && secs <= 60, 'SC-003: 3 lần chạm và chốt vụ 1 xong trong ' + secs.toFixed(1) + ' giây (≤ 60)');
    const saved = await pg.evaluate(() => JSON.parse(localStorage.getItem('durian_class_v2')));
    const r1 = saved.game.history[0];
    check(Math.abs(r1.decision.alloc.BORDER - 2 / 3) < 1e-9 && Math.abs(r1.decision.alloc.TW - 1 / 3) < 1e-9, 'vụ 1 chốt đúng 2/3 tiểu ngạch, 1/3 Đài Loan');
    const ev = saved.events.filter(e => /^CHANGE_ALLOC_/.test(e.event_type));
    check(ev.length >= 4 && ev.some(e => e.event_type === 'CHANGE_ALLOC_BORDER' && e.old_value === '0' && e.new_value === '33.33') && ev.some(e => e.event_type === 'CHANGE_ALLOC_DOM'), 'nhật ký ghi CHANGE_ALLOC_<kênh> như thanh trượt (0 → 33.33)');
    check(JSON.stringify(Object.keys(saved.dec).sort()) === JSON.stringify(['alloc', 'induce', 'intel', 'linked', 'option', 'priority']) && !('lots' in saved) && !('lotMode' in saved), 'ván lưu giữ nguyên định dạng (không thêm trường lô hay chế độ)');
    // vụ 2: ghi nhật ký rồi xem lô còn giữ
    await pg.click('[data-act=cause]').catch(() => {});
    if (await pg.$('[data-field=next]')) { await pg.fill('[data-field=next]', 'Giữ 2 lô tiểu ngạch, thử thêm kiểm nghiệm.'); await pg.dispatchEvent('[data-field=next]', 'input'); }
    await pg.click('[data-act=journal]').catch(() => {});
    await pg.waitForSelector('.durian-lots', { timeout: 10000 }).catch(() => {});
    check((await pg.$$eval('.durian-lot', x => x.map(e => e.dataset.to))).sort().join() === 'BORDER,BORDER,TW', 'vụ 2: giữ nguyên 3 lô của vụ trước');
    // rút lô, vượt hạn mức, chi tiết
    await pg.click('[data-lot-undo]'); await pg.click('[data-lot-undo]');
    await pg.click('[data-lot-send=TW]');
    const s2 = await pg.evaluate(() => ({ lots: [...document.querySelectorAll('.durian-lot')].map(e => e.dataset.to), warn: (document.querySelector('.durian-lot-warn[data-over=TW]') || {}).textContent || '' }));
    check(s2.lots.join() === 'BORDER,TW,DOM' || s2.lots.filter(x => x === 'TW').length === 2, 'rút 2 lô rồi gửi lại: lô cuối về chợ, lô mới vào ô trống');
    if (s2.lots.filter(x => x === 'TW').length < 2) await pg.click('[data-lot-send=TW]');
    check(/vượt hạn mức/.test(await pg.evaluate(() => (document.querySelector('.durian-lot-warn[data-over=TW]') || {}).textContent || '')), 'hai lô Đài Loan: cảnh báo phần vượt hạn mức về nội địa');
    await pg.click('[data-lot-mode=chitiet]');
    check(await pg.evaluate(() => document.querySelectorAll('input[data-ch]').length === 6 && !document.querySelector('.durian-lots') && localStorage.getItem('durian_mode') === 'chitiet'), '«Chia chi tiết» trả lại 6 thanh trượt, nhớ chế độ theo máy');
    await pg.click('[data-lot-mode=lo]');
    check(await pg.evaluate(() => document.querySelectorAll('.durian-lot').length === 3 && localStorage.getItem('durian_mode') === 'lo'), 'bấm «Gửi theo 3 lô» thì về khối lô');
    for (const w of [360, 390]) {
      await pg.setViewportSize({ width: w, height: 800 }); await pg.waitForTimeout(150);
      check(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && [...document.querySelectorAll('.durian-gate, .durian-lot-undo')].every(b => b.getBoundingClientRect().height >= 44)), 'bản gọn ' + w + ' px: không tràn ngang, nút cửa và nút rút cao ≥ 44 px');
    }
    // --- bản lớp học: ván lưu có tỷ trọng lẻ ---
    await pg.setViewportSize({ width: 1280, height: 900 });
    await pg.evaluate(() => { const a = JSON.parse(localStorage.getItem('durian_class_v2')); a.dec.alloc = { BORDER: 25, TW: 45, DOM: 30 }; localStorage.setItem('durian_class_v2', JSON.stringify(a)); });
    await pg.goto(BASE + '/lab/ho-chieu-sau-rieng.html?resume=1', { waitUntil: 'load', timeout: 60000 });
    await pg.waitForSelector('.durian-atlas svg', { timeout: 20000 }).catch(() => {});
    const s3 = await pg.evaluate(() => ({ sliders: document.querySelectorAll('input[data-ch]').length, lots: !!document.querySelector('.durian-lots'), note: [...document.querySelectorAll('[role=status]')].map(e => e.textContent).join(' '), tw: (document.querySelector('input[data-ch=TW]') || {}).value, saved: JSON.parse(localStorage.getItem('durian_class_v2')).dec.alloc }));
    check(s3.sliders === 6 && !s3.lots && /chia kênh lẻ/.test(s3.note), 'bản lớp học: ván lưu tỷ trọng 25/45/30 tự mở ở «Chia chi tiết» và báo một dòng');
    check(s3.tw === '45' && s3.saved.TW === 45, 'không âm thầm đổi quyết định đã lưu');
    await pg.click('[data-lot-mode=lo]');
    const s4 = await pg.evaluate(() => ({ lots: [...document.querySelectorAll('.durian-lot')].map(e => e.dataset.to), alloc: JSON.parse(localStorage.getItem('durian_class_v2')).dec.alloc }));
    check(s4.lots.length === 3 && Math.abs(s4.alloc.TW - 100 / 3) < 1e-6, 'bấm «Gửi theo 3 lô» (đồng ý quy tròn): về 3 lô bội số 1/3');
    await pg.click('[data-lot-send=BORDER]').catch(() => {});
    await pg.setViewportSize({ width: 360, height: 800 }); await pg.waitForTimeout(150);
    check(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'bản lớp học 360 px: khối lô không tràn ngang');
    check(errors.length === 0, 'bản gọn và bản lớp học không lỗi JS' + (errors.length ? ': ' + errors[0] : ''));
    await ctx.close();

    // --- bản 3D ---
    const c3 = await browser.newContext({ viewport: { width: 1280, height: 760 } });
    const p3 = await c3.newPage(); const e3 = []; p3.on('pageerror', e => e3.push(e.message)); p3.on('dialog', d => d.accept());
    await p3.goto(BASE + '/lab/ho-chieu-sau-rieng-3d.html?test=1', { waitUntil: 'load', timeout: 120000 });
    const ready = await p3.waitForFunction(() => window.__hsr3d && window.__hsr3d.state.ready && window.DurianLots, null, { timeout: 120000 }).then(() => true, () => false);
    check(ready, 'bản 3D sẵn sàng và có DurianLots');
    if (ready) {
      await p3.evaluate(() => { localStorage.removeItem('durian_mode'); window.__hsr3d.joinBusiness('packer'); });
      await p3.waitForFunction(() => window.__hsr3d.state.phase === 'team', null, { timeout: 15000 }).catch(() => {});
      await p3.evaluate(() => { window.__hsr3d.startGame(); });
      await p3.waitForFunction(() => window.__hsr3d.state.phase === 'play', null, { timeout: 20000 }).catch(() => {});
      await p3.evaluate(() => window.__hsr3d.setState({ tab: 'channel', showEvent: false, rv: false }));
      await p3.waitForSelector('[data-lots=dock] [data-lot]', { timeout: 10000 }).catch(() => {});
      const c0 = await p3.evaluate(() => ({ lots: [...document.querySelectorAll('[data-lots=dock] [data-lot]')].map(e => e.dataset.to), dom: window.__hsr3d.state.dec.alloc.DOM }));
      check(c0.lots.join() === 'DOM,DOM,DOM' && c0.dom === 100, 'bản 3D: ván mới mở 3 lô trống ở thẻ «Kênh»');
      const tap = q => p3.evaluate(sel => document.querySelector(sel).click(), q);
      await tap('[data-lots=dock] [data-lot-send=BORDER]'); await tap('[data-lots=dock] [data-lot-send=TW]');
      await p3.waitForTimeout(300);
      const c1 = await p3.evaluate(() => { const im = document.querySelector('[data-obj="board-map"] img[data-atlas]'); const svg = im ? decodeURIComponent(im.getAttribute('src').replace(/^data:image\/svg\+xml;charset=utf-8,/, '')) : ''; return { a: window.__hsr3d.state.dec.alloc, ok: window.__hsr3d.state.dec.chOk, board: [...document.querySelectorAll('[data-lots=board] [data-lot]')].map(e => e.dataset.to), tw: /data-ch="TW" data-st="go"/.test(svg) }; });
      check(Math.abs(c1.a.BORDER - 100 / 3) < 1e-9 && Math.abs(c1.a.TW - 100 / 3) < 1e-9 && Math.abs(c1.a.DOM - 100 / 3) < 1e-9 && c1.ok, 'bản 3D: gửi 2 lô → alloc đúng 1/3 mỗi phần (không làm tròn 33/33/34), đánh dấu đã chia kênh');
      check(c1.board.join() === 'BORDER,TW,DOM' && c1.tw, 'bản 3D: «Bàn chia kênh» có hàng 3 lô; Atlas vẽ lại theo lô');
      check(await p3.evaluate(() => !/\d\.\d{3,}\s?%/.test(document.body.innerText)), 'bản 3D: mọi chỗ ghi % đều làm tròn (không hiện 33.333…%)');
      await tap('[data-lots=dock] [data-lot-undo]'); await p3.waitForTimeout(200);
      check(await p3.evaluate(() => Math.abs(window.__hsr3d.state.dec.alloc.DOM - 200 / 3) < 1e-9), 'bản 3D: «Rút lô vừa gửi» trả lô về chợ');
      await tap('[data-lot-mode=chitiet]'); await p3.waitForTimeout(200);
      check(await p3.evaluate(() => !document.querySelector('[data-lots=dock]') && document.querySelectorAll('[data-lot-mode=lo]').length > 0 && localStorage.getItem('durian_mode') === 'chitiet'), 'bản 3D: «Chia chi tiết» trả lại thanh trượt, có nút về 3 lô');
      await p3.evaluate(() => localStorage.removeItem('durian_mode'));
    }
    check(e3.length === 0, 'bản 3D không lỗi JS' + (e3.length ? ': ' + e3[0] : ''));
    await c3.close();
  } finally { await browser.close(); }
  console.log(fails ? '\n' + fails + ' kiểm tra hỏng' : '\nho-chieu-ba-lo: ok');
  process.exit(fails ? 1 : 0);
})();
