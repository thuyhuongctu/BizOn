/* Hộ Chiếu Sầu Riêng – đặc tả 016, PR 1: dải hành trình và «Ai ăn trái của bạn».
 * Phần Node: SC-001 (khâu có đi khớp byChannel, linked, vai với 4 doanh nghiệp × 2 hạt giống × 6 vụ), SC-002 (số tấn trong
 * câu «Ai ăn» khớp byChannel), các trường hợp bị chặn / bị hủy / chỉ nội địa / HTX tiểu ngạch, VI/EN, phương thức thâm nhập.
 * Phần tĩnh: ba bản nạp lab/ho-chieu-sau-rieng-chuoi.js; bundle 3D có asset; sw.js cache tệp mới.
 * Phần trình duyệt (BIZON_URL): bản gọn chốt vụ 1 rồi thấy dải + «Ai ăn» ở màn kết quả; bản lớp học mở lại ván ấy thấy cùng
 * khối; 360 px không tràn ngang; bản tiếng Anh; bản 3D có dải ở thẻ kết quả vụ sau khi chốt. */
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
let C = null;
try { C = require('../lab/ho-chieu-sau-rieng-chuoi.js'); } catch (e) { check(false, 'có mô-đun lab/ho-chieu-sau-rieng-chuoi.js'); }

if (C) {
  // --- SC-001 / SC-002: 4 doanh nghiệp × 2 hạt giống × 6 vụ, nhiều cách chia ---
  const ALLOCS = [{ DOM: 100 }, { BORDER: 60, TW: 40 }, { CN: 50, FROZEN: 30, DOM: 20 }, { JP: 30, TW: 30, BORDER: 40 }, { FROZEN: 50, BORDER: 50 }, { CN: 100 }];
  let n = 0, ok1 = 0, ok2 = 0;
  for (const role of ['htx', 'packer', 'exporter', 'frozen']) {
    for (const seed of [11, 2026]) {
      let s = E.newGame(D, role, seed);
      for (let k = 0; k < 6; k++) {
        const ev = E.eventFor(D, s);
        const dec = { priority: ['area', 'pack', 'freezer', 'test', 'finance', 'finance'][k], linked: [0, 0.5, 1, 0, 1, 0.5][k], induce: k % 2 === 1, alloc: ALLOCS[(k + seed) % ALLOCS.length], intel: [], option: ev ? 0 : null };
        s = E.playSeason(D, s, dec);
        const r = s.history[s.history.length - 1], tk = C.taken(D, r, role), role0 = D.roles[role];
        const used = id => (r.byChannel.find(c => c.id === id) || {}).qty >= 0.5;
        const want = {
          trader: !role0.ownFarm && r.decision.linked < 0.999,
          freeze: used('FROZEN'),
          docs: ['CN', 'FROZEN', 'TW', 'JP'].some(used),
          exit: D.channels.some(c => used(c.id))
        };
        const gatesOk = D.channels.every(c => tk.gates[c.id] === (used(c.id) ? (r.byChannel.find(b => b.id === c.id).status || 'ok') : 'off'));
        n++;
        if (tk.farm && tk.trader === want.trader && tk.freeze === want.freeze && tk.docs === want.docs && tk.exit === want.exit && tk.pack === want.exit && gatesOk) ok1++;
        const L = C.eaters(D, r, 'vi');
        const tons = L.every(x => { const b = r.byChannel.find(c => c.id === x.id); return Math.abs(b.qty - x.qty) <= 0.1 && x.text.includes((Math.round(b.qty * 10) / 10).toLocaleString('vi-VN', { maximumFractionDigits: 1 })); });
        const sorted = L.every((x, i) => i === 0 || L[i - 1].qty >= x.qty);
        if (tons && sorted && L.length === r.byChannel.filter(c => c.qty >= 0.5).length) ok2++;
      }
    }
  }
  check(ok1 === n && n === 48, `SC-001: ${ok1}/${n} vụ có dải hành trình khớp byChannel, linked, vai`);
  check(ok2 === n, `SC-002: ${ok2}/${n} vụ có câu «Ai ăn» ghi đúng số tấn, kênh lớn nhất đứng đầu`);

  // --- các trường hợp cụ thể ---
  const fake = (byChannel, linked) => ({ decision: { linked }, byChannel: D.channels.map(c => Object.assign({ id: c.id, qty: 0, status: 'ok' }, byChannel[c.id] || {})) });
  const dom = fake({ DOM: { qty: 300 } }, 0), tkd = C.taken(D, dom, 'packer');
  check(tkd.trader && tkd.pack && tkd.exit && tkd.eater && !tkd.freeze && !tkd.docs && tkd.gates.DOM === 'ok' && tkd.gates.CN === 'off', 'nhà đóng gói chỉ nội địa: sáng thương lái, đóng gói, ra cửa, nội địa, khách cuối; mờ cấp đông, giấy tờ');
  check(/chợ đầu mối TP\.HCM/.test(C.eaters(D, dom, 'vi')[0].text), '«Ai ăn» nội địa nói chợ đầu mối TP.HCM');
  const htx = fake({ BORDER: { qty: 160 }, DOM: { qty: 80 } }, 1), tkh = C.taken(D, htx, 'htx');
  check(!tkh.trader && !tkh.freeze && !tkh.docs && tkh.pack && tkh.gates.BORDER === 'ok' && tkh.gates.DOM === 'ok' && tkh.eater, 'HTX 2 lô tiểu ngạch + 1 lô nội địa: thương lái, cấp đông, giấy tờ mờ; đóng gói, các cửa, khách cuối sáng (nghiệm thu 1)');
  const blk = fake({ CN: { qty: 120, status: 'blocked' }, DOM: { qty: 60 } }, 1), lb = C.eaters(D, blk, 'vi');
  check(C.taken(D, blk, 'exporter').gates.CN === 'blocked' && /bị chặn/.test(lb[0].text) && lb[0].text.includes('120'), 'chính ngạch bị chặn: cửa ghi «bị chặn», câu «Ai ăn» kèm số tấn (nghiệm thu 2)');
  const jp = fake({ JP: { qty: 30, status: 'destroyed' }, TW: { qty: 50 } }, 1), lj = C.eaters(D, jp, 'vi').find(x => x.id === 'JP');
  check(C.taken(D, jp, 'exporter').gates.JP === 'destroyed' && /không ai ăn/.test(lj.text), 'lô Nhật bị hủy: cửa Nhật «bị tiêu hủy», câu «Ai ăn» nói không ai ăn (nghiệm thu 3)');
  const strip = C.stripHtml(D, jp, 'exporter', 'vi');
  check(/data-gate="JP" data-st="destroyed"/.test(strip) && /dc-destroyed/.test(strip) && /bị tiêu hủy/.test(strip), 'dải: cửa Nhật viền đỏ, ghi «bị tiêu hủy»');
  check(!/data-gate="CN"/.test(strip) && /data-stage="farm"/.test(strip) && /data-stage="eater"/.test(strip), 'dải chỉ hiện cửa có hàng, luôn có Vườn và Khách cuối');
  // tiếng Anh, phương thức thâm nhập, đoạn giải thích
  const en = C.journeyHtml(D, blk, 'exporter', 'en');
  check(/Who eats your fruit\?/.test(en) && /This season's fruit journey|This season&#39;s fruit journey/.test(en) && !/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(en), 'bản tiếng Anh: mọi chữ là tiếng Anh (nghiệm thu 4)');
  const vi = C.journeyHtml(D, blk, 'exporter', 'vi');
  check(/Phương thức thâm nhập: Xuất khẩu trực tiếp chính ngạch/.test(vi) && /Không xuất khẩu – thị trường nội địa/.test(vi), 'mỗi kênh có dòng phương thức thâm nhập lấy từ entryModes');
  check(/<details class="dc-why">/.test(vi) && /cấp phép/.test(vi) && /nhượng quyền/.test(vi) && /liên doanh/.test(vi) && /FDI/.test(vi), 'có đoạn gập lại giải thích vì sao cấp phép, nhượng quyền, liên doanh, FDI không áp dụng cho trái tươi');
  check(C.journeyHtml(D, null, 'htx', 'vi') === '' && C.journeyHtml(D, { revenue: 1 }, 'htx', 'vi') === '', 'ván lưu cũ thiếu byChannel: không vẽ, không lỗi');
  const none = C.eatersHtml(D, fake({}, 0), 'vi');
  check(/không có trái nào ra chợ/.test(none), 'vụ không có hàng: báo một câu');
}

// --- tĩnh ---
check(read('lab/ho-chieu-sau-rieng.html').includes('<script src="ho-chieu-sau-rieng-chuoi.js"></script>') && /DurianChain\.journeyHtml\(/.test(read('lab/ho-chieu-sau-rieng.html')), 'bản lớp học nạp mô-đun chuỗi và vẽ dải ở màn kết quả');
check(read('lab/ho-chieu-sau-rieng-v2.html').includes('<script src="ho-chieu-sau-rieng-chuoi.js"></script>') && /DurianChain\.journeyHtml\(/.test(read('js/dp2-ui.js')), 'bản gọn nạp mô-đun chuỗi và vẽ dải ở màn kết quả');
check(read('sw.js').includes("'./lab/ho-chieu-sau-rieng-chuoi.js'"), 'sw.js cache lab/ho-chieu-sau-rieng-chuoi.js');
const rb = read('scripts/release/rebundle-ho-chieu-sau-rieng-3d.mjs'), m = rb.match(/'([0-9a-f-]{36})': 'lab\/ho-chieu-sau-rieng-chuoi\.js'/);
check(!!m, 'công cụ đóng gói 3D có asset mô-đun chuỗi');
const lines = read('lab/ho-chieu-sau-rieng-3d.html').split('\n');
const tpl = JSON.parse(lines[lines.findIndex(l => l.trim() === '<script type="__bundler/template">') + 1]);
check(!!m && tpl.includes('<script src="' + m[1] + '"') && /data-journey="last"/.test(tpl), 'template 3D nạp mô-đun chuỗi, có khối dải hành trình ở thẻ kết quả vụ');

(async () => {
  if (!C) { console.log('\n' + fails + ' kiểm tra hỏng'); process.exit(1); }
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
    const pg = await ctx.newPage(); const errors = []; pg.on('pageerror', e => errors.push(e.message)); pg.on('dialog', d => d.accept());
    await pg.addInitScript(() => { try { if (!sessionStorage.getItem('dc')) { localStorage.clear(); sessionStorage.setItem('dc', '1'); localStorage.setItem('bizon-lang', 'vi'); } } catch (e) {} });
    await pg.route(/\.(woff2?|mp3|m4a)(\?|$)/, r => r.abort());
    await pg.goto(BASE + '/lab/ho-chieu-sau-rieng-v2.html', { waitUntil: 'load', timeout: 60000 });
    await pg.waitForFunction(() => window.DP2 && DP2.phase() === 'start', null, { timeout: 20000 });
    await pg.fill('input[name=cls]', 'KT330H-CHUOI'); await pg.fill('input[name=team]', 'team_16');
    await pg.click('[data-act=role][data-v=packer]'); await pg.click('#dp2-login button[type=submit]');
    await pg.waitForSelector('#dp2-commit');
    await pg.click('[data-lot-send=BORDER]'); await pg.click('[data-lot-send=TW]');
    await pg.click('[data-act=goal]');
    await pg.fill('[data-field=why]', 'Một lô tiểu ngạch, một lô Đài Loan, một lô nội địa.');
    await pg.dispatchEvent('[data-field=why]', 'change');
    await pg.click('#dp2-commit');
    await pg.waitForFunction(() => DP2.phase() === 'result', null, { timeout: 10000 }).catch(() => {});
    const r1 = await pg.evaluate(() => ({
      j: !!document.querySelector('.dc-journey'), on: [...document.querySelectorAll('.dc-strip [data-on="1"]')].map(e => e.dataset.stage),
      gates: [...document.querySelectorAll('.dc-strip [data-gate]')].map(e => e.dataset.gate), eat: [...document.querySelectorAll('.dc-eat li')].map(e => e.dataset.ch),
      why: !!document.querySelector('.dc-why summary')
    }));
    check(r1.j && r1.on.includes('farm') && r1.on.includes('trader') && r1.on.includes('pack') && r1.on.includes('docs') && !r1.on.includes('freeze') && r1.on.includes('eater'), 'bản gọn: màn kết quả có dải hành trình, sáng đúng khâu (Đài Loan có giấy tờ, không cấp đông)');
    check(r1.gates.sort().join() === 'BORDER,DOM,TW' && r1.eat.length === 3 && r1.why, 'bản gọn: dải có 3 cửa đã gửi, «Ai ăn» 3 dòng, có đoạn «vì sao»');
    for (const w of [360, 390]) {
      await pg.setViewportSize({ width: w, height: 800 }); await pg.waitForTimeout(150);
      check(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && document.querySelector('.dc-why summary').getBoundingClientRect().height >= 44), 'bản gọn ' + w + ' px: không tràn ngang, nút «vì sao» cao ≥ 44 px');
    }
    // bản lớp học mở lại cùng ván
    await pg.setViewportSize({ width: 1280, height: 900 });
    await pg.goto(BASE + '/lab/ho-chieu-sau-rieng.html?resume=1', { waitUntil: 'load', timeout: 60000 });
    await pg.waitForSelector('.dc-journey', { timeout: 20000 }).catch(() => {});
    const r2 = await pg.evaluate(() => ({ j: !!document.querySelector('.dc-journey'), gates: [...document.querySelectorAll('.dc-strip [data-gate]')].map(e => e.dataset.gate).sort().join() }));
    check(r2.j && r2.gates === 'BORDER,DOM,TW', 'bản lớp học: màn kết quả vụ có cùng dải hành trình');
    await pg.setViewportSize({ width: 360, height: 800 }); await pg.waitForTimeout(150);
    check(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'bản lớp học 360 px: không tràn ngang');
    await pg.evaluate(() => localStorage.setItem('bizon-lang', 'en')); await pg.reload({ waitUntil: 'load' });
    await pg.waitForSelector('.dc-journey', { timeout: 20000 }).catch(() => {});
    check(await pg.evaluate(() => /Who eats your fruit\?/.test((document.querySelector('.dc-journey') || {}).textContent || '')), 'bản lớp học tiếng Anh: «Who eats your fruit?»');
    check(errors.length === 0, 'bản gọn và bản lớp học không lỗi JS' + (errors.length ? ': ' + errors[0] : ''));
    await ctx.close();

    // --- bản 3D ---
    const c3 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const p3 = await c3.newPage(); const e3 = []; p3.on('pageerror', e => e3.push(e.message)); p3.on('dialog', d => d.accept());
    await p3.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('bizon-lang', 'vi'); } catch (e) {} });
    await p3.goto(BASE + '/lab/ho-chieu-sau-rieng-3d.html?test=1', { waitUntil: 'load', timeout: 120000 });
    const ready = await p3.waitForFunction(() => window.__hsr3d && window.__hsr3d.state.ready && window.DurianChain, null, { timeout: 120000 }).then(() => true, () => false);
    check(ready, 'bản 3D sẵn sàng và có DurianChain');
    if (ready) {
      await p3.evaluate(() => window.__hsr3d.joinBusiness('packer'));
      await p3.waitForFunction(() => window.__hsr3d.state.phase === 'team', null, { timeout: 15000 }).catch(() => {});
      await p3.evaluate(() => window.__hsr3d.startGame());
      await p3.waitForFunction(() => window.__hsr3d.state.phase === 'play', null, { timeout: 20000 }).catch(() => {});
      await p3.evaluate(() => { const h = window.__hsr3d; h.setState({ dec: Object.assign({}, h.state.dec, { alloc: { BORDER: 100 / 3, TW: 100 / 3, DOM: 100 / 3 } }) }); h.doCommit(true); });
      await p3.waitForFunction(() => window.__hsr3d.state.last, null, { timeout: 15000 }).catch(() => {});
      await p3.evaluate(() => window.__hsr3d.setState({ showEvent: true, focus: null, talk: null }));
      await p3.waitForSelector('[data-journey="last"] [data-stage]', { timeout: 15000 }).catch(() => {});
      const j3 = await p3.evaluate(() => ({ st: [...document.querySelectorAll('[data-journey="last"] [data-stage]')].map(e => e.dataset.stage + ':' + e.dataset.on), eat: document.querySelectorAll('[data-journey="last"] [data-eat]').length, why: !!document.querySelector('[data-journey="last"] details') }));
      check(j3.st.includes('farm:1') && j3.st.includes('docs:1') && j3.st.includes('freeze:0') && j3.st.includes('eater:1') && j3.st.some(x => /^gate-TW:1/.test(x)), 'bản 3D: thẻ kết quả vụ có dải hành trình, sáng đúng khâu');
      check(j3.eat === 3 && j3.why, 'bản 3D: «Ai ăn» 3 dòng và đoạn «vì sao»');
    }
    check(e3.length === 0, 'bản 3D không lỗi JS' + (e3.length ? ': ' + e3[0] : ''));
    await c3.close();
  } finally { await browser.close(); }
  console.log(fails ? '\n' + fails + ' kiểm tra hỏng' : '\nho-chieu-chuoi-hanh-trinh: ok');
  process.exit(fails ? 1 : 0);
})();
