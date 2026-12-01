/* Hộ Chiếu Sầu Riêng – đặc tả 016, PR 2: Hồ sơ thương vụ (Ai / Giấy / Tiền / Rủi ro).
 * Phần Node: đủ 7 nhóm, ≥ 22 khâu, mỗi khâu đủ bốn mục VI/EN; vụ chỉ nội địa thì «Giấy tờ xuất» và «Cửa nhập» bỏ qua; vụ
 * chỉ tiểu ngạch thì không có hợp đồng FOB/CIF hay C/O; HTX không đặt cọc; cột Tiền khớp purchase, logistics, thuế Đài Loan,
 * lợi nhuận; loại thương vụ đúng 4 dạng; tiếng Anh giữ thuật ngữ FOB, CIF, C/O, invoice, packing list.
 * Phần tĩnh: hướng dẫn giảng viên có mục mới; bundle 3D có nút mở hồ sơ.
 * Phần trình duyệt: bản gọn và bản lớp học có nút «📑 Hồ sơ thương vụ», mở hộp thoại, lọc «Chỉ khâu vụ này / Mọi khâu»,
 * Esc đóng; 360 px không tràn ngang, nút ≥ 44 px; bản 3D mở được hồ sơ từ thẻ kết quả vụ; không lỗi JS. */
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
const C = require('../lab/ho-chieu-sau-rieng-chuoi.js');
const VI_RE = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;

check(typeof C.dossier === 'function' && typeof C.dealType === 'function' && typeof C.openDossier === 'function', 'mô-đun chuỗi có dossier, dealType, openDossier');
if (C.dossier) {
  check(C.GROUPS.length === 7 && C.DOSSIER.length >= 22, `đủ 7 nhóm, ${C.DOSSIER.length} khâu (≥ 22)`);
  const fields = ['who', 'paper', 'money', 'risk'];
  check(C.DOSSIER.every(s => s.vi && s.en && fields.every(k => s[k] && s[k].vi && s[k].en)) && C.DOSSIER.every(s => C.GROUPS.some(g => g.id === s.g)), 'mỗi khâu có tên và đủ Ai / Giấy / Tiền / Rủi ro bằng cả VI và EN');
  const fake = (byChannel, extra) => Object.assign({ decision: { linked: 0, priority: 'finance' }, depot: 70, loss: 0.15, purchase: 20, logistics: 2.5, priorityCost: 0, intelCost: 0, finance: 0, revenue: 30, profit: 7.5,
    byChannel: D.channels.map(c => Object.assign({ id: c.id, qty: 0, status: 'ok', revenue: 0, cost: 0 }, byChannel[c.id] || {})) }, extra || {});
  const flat = d => d.flatMap(g => g.steps.map(s => Object.assign({ g: g.id }, s)));
  // chỉ nội địa
  const dom = flat(C.dossier(D, fake({ DOM: { qty: 300, revenue: 30 } }), 'packer', 'vi'));
  check(dom.filter(s => s.g === 'docs' || s.g === 'gate').every(s => !s.taken && s.skip), 'vụ chỉ nội địa: «Giấy tờ xuất» và «Cửa nhập» đều «Bỏ qua», có lý do');
  check(C.dealType(fake({ DOM: { qty: 300 } })) === 'domestic', 'loại thương vụ: ở lại nội địa');
  // chỉ tiểu ngạch (nghiệm thu 2)
  const bd = fake({ BORDER: { qty: 200, revenue: 25 } }), fb = flat(C.dossier(D, bd, 'packer', 'vi'));
  check(!fb.find(s => s.id === 'hop-dong').taken && !fb.find(s => s.id === 'co').taken && fb.find(s => s.id === 'thong-quan').taken, 'vụ chỉ tiểu ngạch: không có hợp đồng FOB/CIF, không C/O; vẫn qua cửa nhập');
  const kb = C.dossierHtml(D, bd, 'packer', 'vi');
  check(C.dealType(bd) === 'border' && /Tiểu ngạch: không hợp đồng ngoại thương, rủi ro bị siết cửa/.test(kb), 'tóm tắt ghi «Tiểu ngạch: không hợp đồng ngoại thương, rủi ro bị siết cửa» (nghiệm thu 2)');
  // đông lạnh (nghiệm thu 1)
  const fz = fake({ FROZEN: { qty: 100, revenue: 18, cost: 4.8 } }), ff = flat(C.dossier(D, fz, 'frozen', 'vi'));
  check(ff.find(s => s.id === 'cap-dong').taken && /hầm đông/.test(ff.find(s => s.id === 'cap-dong').risk) && C.dealType(fz) === 'processing', 'vụ có lô đông lạnh: «Cấp đông» có đi, Rủi ro nói về hầm đông; loại thương vụ chế biến/đông lạnh (nghiệm thu 1)');
  check(Math.abs(C.freezeCost(fz, D) - 100 * 0.6 * 70 / 1000) < 1e-9 && /4,2 tỷ đ/.test(ff.find(s => s.id === 'cap-dong').money), 'phí cấp đông = tấn × hệ số × giá vựa (4,2 tỷ đ)');
  // HTX không đặt cọc, không qua thương lái
  const hx = flat(C.dossier(D, fake({ BORDER: { qty: 100 } }, { decision: { linked: 1 } }), 'htx', 'vi'));
  check(!hx.find(s => s.id === 'dat-coc').taken && /HTX tự trồng/.test(hx.find(s => s.id === 'dat-coc').skip) && !hx.find(s => s.id === 'thuong-lai').taken, 'HTX: không đặt cọc (có lý do), không qua thương lái');
  // Tiền khớp engine trên ván thật
  let s = E.newGame(D, 'exporter', 9); s = E.playSeason(D, s, { priority: 'test', linked: 0.5, alloc: { CN: 40, TW: 30, DOM: 30 }, intel: [], option: 0 });
  const r = s.history[0], fr = flat(C.dossier(D, r, 'exporter', 'vi'));
  const tw = r.byChannel.find(c => c.id === 'TW'), twT = tw.revenue / (1 - 0.17) * 0.17;
  const ty = x => (Math.round(x * 100) / 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 });
  check(fr.find(s => s.id === 'dat-coc').money.includes(ty(r.purchase)) && fr.find(s => s.id === 'xe-lanh').money.includes(ty(r.logistics)) && fr.find(s => s.id === 'thue').money.includes(ty(twT)) && Math.abs(C.twTariff(r, D) - twT) < 1e-9, 'Tiền khớp engine: mua trái, logistics, thuế 17 % Đài Loan');
  check(fr.find(s => s.id === 'doi-soat').money.includes(ty(r.profit)) && fr.find(s => s.id === 'lay-mau').money.includes(ty(r.priorityCost)) && fr.find(s => s.id === 'chao-gia').money.includes(r.depot.toLocaleString('vi-VN', { maximumFractionDigits: 1 })), 'Tiền khớp engine: lợi nhuận, phí kiểm nghiệm khi chọn ưu tiên «kiểm nghiệm», giá vựa');
  check(C.dealType(r) === 'official' && fr.find(s => s.id === 'hop-dong').taken && fr.find(s => s.id === 'co').taken, 'vụ chính ngạch: có hợp đồng FOB/CIF và C/O; loại thương vụ chính ngạch');
  // tiếng Anh (nghiệm thu 3)
  const en = C.dossierHtml(D, r, 'exporter', 'en');
  check(!VI_RE.test(en.replace(/Bến Phù Sa|Việt/g, '')) && /FOB/.test(en) && /CIF/.test(en) && /C\/O/.test(en) && /invoice/i.test(en) && /packing list/i.test(en), 'bản tiếng Anh: không còn chữ Việt; giữ FOB, CIF, C/O, invoice, packing list (nghiệm thu 3)');
  check(/data-only="1"/.test(en) && /data-dd-filter="1" aria-pressed="true"/.test(en), 'mặc định lọc «Chỉ khâu vụ này»');
}
// --- tĩnh ---
const guide = read('docs/huong-dan-ho-chieu-sau-rieng.md');
check(/Hồ sơ thương vụ/.test(guide) && /FOB/.test(guide) && /C\/O/.test(guide), 'hướng dẫn giảng viên có mục Hồ sơ thương vụ và câu hỏi debrief FOB/CIF, C/O');
const lines = read('lab/ho-chieu-sau-rieng-3d.html').split('\n');
const tpl = JSON.parse(lines[lines.findIndex(l => l.trim() === '<script type="__bundler/template">') + 1]);
check(/data-dd-open3d/.test(tpl) && /openDossier/.test(tpl), 'bản 3D có nút mở hồ sơ ở thẻ kết quả vụ');

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 800 }, serviceWorkers: 'block' });
    const pg = await ctx.newPage(); const errors = []; pg.on('pageerror', e => errors.push(e.message)); pg.on('dialog', d => d.accept());
    await pg.addInitScript(() => { try { if (!sessionStorage.getItem('dd')) { localStorage.clear(); sessionStorage.setItem('dd', '1'); localStorage.setItem('bizon-lang', 'vi'); } } catch (e) {} });
    await pg.route(/\.(woff2?|mp3|m4a)(\?|$)/, r => r.abort());
    await pg.goto(BASE + '/lab/ho-chieu-sau-rieng-v2.html', { waitUntil: 'load', timeout: 60000 });
    await pg.waitForFunction(() => window.DP2 && DP2.phase() === 'start', null, { timeout: 20000 });
    await pg.fill('input[name=cls]', 'KT330H-HOSO'); await pg.fill('input[name=team]', 'team_02');
    await pg.click('[data-act=role][data-v=packer]'); await pg.click('#dp2-login button[type=submit]');
    await pg.waitForSelector('#dp2-commit');
    await pg.click('[data-lot-send=BORDER]'); await pg.click('[data-lot-send=TW]');
    await pg.click('[data-act=goal]');
    await pg.fill('[data-field=why]', 'Một lô tiểu ngạch, một lô Đài Loan, một lô nội địa.');
    await pg.dispatchEvent('[data-field=why]', 'change');
    await pg.click('#dp2-commit');
    await pg.waitForFunction(() => DP2.phase() === 'result', null, { timeout: 10000 }).catch(() => {});
    const btn = await pg.$('[data-dd-open]');
    check(!!btn && (await btn.boundingBox()).height >= 44, 'bản gọn: có nút «📑 Hồ sơ thương vụ» cao ≥ 44 px');
    if (btn) {
      await btn.click(); await pg.waitForSelector('#dd-dlg[open]', { timeout: 5000 }).catch(() => {});
      const a = await pg.evaluate(() => { const d = document.getElementById('dd-dlg'); const vis = [...d.querySelectorAll('.dd-step')].filter(x => x.offsetParent !== null); return { open: !!(d && d.open), vis: vis.length, all: d.querySelectorAll('.dd-step').length, co: !!vis.find(x => x.dataset.step === 'co'), kind: d.querySelector('.dd-kind').dataset.kind, sw: document.documentElement.scrollWidth, iw: innerWidth, dw: d.getBoundingClientRect().right }; });
      check(a.open && a.vis > 0 && a.vis < a.all, `hộp thoại mở, mặc định chỉ hiện khâu vụ này (${a.vis}/${a.all})`);
      check(a.co && a.kind === 'border', 'lô Đài Loan có giấy tờ (C/O hiện); loại thương vụ theo kênh xuất lớn nhất (tiểu ngạch)');
      check(a.sw <= a.iw + 1 && a.dw <= a.iw + 1, '360 px: hộp thoại không tràn ngang');
      await pg.click('[data-dd-filter="0"]');
      check(await pg.evaluate(() => [...document.querySelectorAll('#dd-dlg .dd-step')].every(x => x.offsetParent !== null) && document.querySelector('[data-dd-filter="0"]').getAttribute('aria-pressed') === 'true'), '«Mọi khâu»: hiện cả khâu bỏ qua');
      check(await pg.evaluate(() => [...document.querySelectorAll('#dd-dlg button')].every(b => b.getBoundingClientRect().height >= 44)), 'mọi nút trong hộp thoại cao ≥ 44 px');
      // Chờ hộp thoại đóng thật (sự kiện close rồi remove) thay vì đợi cứng 200 ms: máy CI chậm có lúc chưa kịp xong
      await pg.keyboard.press('Escape');
      await pg.waitForFunction(() => !document.getElementById('dd-dlg'), null, { timeout: 5000 }).catch(() => {});
      check(await pg.evaluate(() => !document.getElementById('dd-dlg')), 'Esc đóng hộp thoại');
    }
    await pg.setViewportSize({ width: 1280, height: 900 });
    await pg.goto(BASE + '/lab/ho-chieu-sau-rieng.html?resume=1', { waitUntil: 'load', timeout: 60000 });
    await pg.waitForSelector('[data-dd-open]', { timeout: 20000 }).catch(() => {});
    if (await pg.$('[data-dd-open]')) { await pg.click('[data-dd-open]'); await pg.waitForTimeout(300); }
    check(await pg.evaluate(() => !!(document.getElementById('dd-dlg') || {}).open && /Hồ sơ thương vụ/.test(document.getElementById('dd-t').textContent)), 'bản lớp học: nút mở hồ sơ của vụ vừa chốt');
    await pg.evaluate(() => { const d = document.getElementById('dd-dlg'); if (d) d.close(); });
    check(errors.length === 0, 'bản gọn và bản lớp học không lỗi JS' + (errors.length ? ': ' + errors[0] : ''));
    await ctx.close();

    const c3 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const p3 = await c3.newPage(); const e3 = []; p3.on('pageerror', e => e3.push(e.message)); p3.on('dialog', d => d.accept());
    await p3.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('bizon-lang', 'vi'); } catch (e) {} });
    await p3.goto(BASE + '/lab/ho-chieu-sau-rieng-3d.html?test=1', { waitUntil: 'load', timeout: 120000 });
    const ready = await p3.waitForFunction(() => window.__hsr3d && window.__hsr3d.state.ready && window.DurianChain, null, { timeout: 120000 }).then(() => true, () => false);
    check(ready, 'bản 3D sẵn sàng');
    if (ready) {
      await p3.evaluate(() => window.__hsr3d.joinBusiness('exporter'));
      await p3.waitForFunction(() => window.__hsr3d.state.phase === 'team', null, { timeout: 15000 }).catch(() => {});
      await p3.evaluate(() => window.__hsr3d.startGame());
      await p3.waitForFunction(() => window.__hsr3d.state.phase === 'play', null, { timeout: 20000 }).catch(() => {});
      await p3.evaluate(() => { const h = window.__hsr3d; h.setState({ dec: Object.assign({}, h.state.dec, { alloc: { BORDER: 100 / 3, TW: 100 / 3, DOM: 100 / 3 } }) }); h.doCommit(true); });
      await p3.waitForFunction(() => window.__hsr3d.state.last, null, { timeout: 15000 }).catch(() => {});
      await p3.evaluate(() => window.__hsr3d.setState({ showEvent: true, focus: null, talk: null }));
      await p3.waitForSelector('[data-dd-open3d]', { timeout: 15000 }).catch(() => {});
      await p3.evaluate(() => { const b = document.querySelector('[data-dd-open3d]'); if (b) b.click(); });
      await p3.waitForTimeout(400);
      check(await p3.evaluate(() => !!(document.getElementById('dd-dlg') || {}).open && document.querySelectorAll('#dd-dlg .dd-step').length >= 22), 'bản 3D: bấm «📑 Hồ sơ thương vụ» ở thẻ kết quả vụ thì mở hồ sơ');
    }
    check(e3.length === 0, 'bản 3D không lỗi JS' + (e3.length ? ': ' + e3[0] : ''));
    await c3.close();
  } finally { await browser.close(); }
  console.log(fails ? '\n' + fails + ' kiểm tra hỏng' : '\nho-chieu-chuoi-ho-so: ok');
  process.exit(fails ? 1 : 0);
})();
