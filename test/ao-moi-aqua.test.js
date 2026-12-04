/* Đặc tả 020, PR 1 – áo mới Aqua Splash 2027 làm mặc định, giữ Đất sét làm tùy chọn (câu chuyện 1 + 2).
 * Tĩnh: khối biến Aqua trong css/bizon-clay.css (giữ cam, nghệ, chữ cam, --clay-c2..c4), chép sang bizon-clay-chrome.css,
 * khóa 'bizon-bang-mau' trong js/bizon-boot.js, bộ chọn trong bảng menu (js/bizon-clay-nav.js) và chân trang
 * (js/bizon-clay-footer.js), sw.js nâng CACHE.
 * Trình duyệt (BIZON_URL): mặc định Aqua ở 5 trang; chọn Đất sét thì gắn data-bang-mau, lưu khóa, vẽ thẳng màu cũ
 * và màu khớp đúng bảng cũ; đồng bộ hai tab; giá trị lạ hay localStorage bị chặn thì về Aqua, không lỗi JS;
 * game (data-default-lang="vi") giữ màu; tương phản chữ ≥ 4,5 (chữ lớn ≥ 3) ở cả hai giao diện; 360 px không tràn. */
'use strict';
const path = require('path');
const fs = require('fs');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium;
try { chromium = require('playwright').chromium; } catch (e) {
  try { chromium = require('playwright-core').chromium; } catch (e2) { console.error('ao-moi-aqua: cần playwright'); process.exit(1); }
}
let fails = 0; const check = (ok, msg) => { console.log((ok ? '  ✓ ' : '  ✗ ') + msg); if (!ok) fails++; };
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

/* ---------- Kiểm tĩnh ---------- */
const css = read('css/bizon-clay.css'), chrome = read('css/bizon-clay-chrome.css'), boot = read('js/bizon-boot.js');
const nav = read('js/bizon-clay-nav.js'), foot = read('js/bizon-clay-footer.js'), sw = read('sw.js');
const SEL = 'html:not([data-bang-mau="dat-set"]):not([data-theme="dark"]):not([data-default-lang="vi"]):not([data-giu-mau])';
const tối = css.match(/\/\* === Aqua Splash 2027 – bản tối \(bắt đầu\)[\s\S]*?\/\* === Aqua Splash 2027 – bản tối \(hết\) === \*\//);
check(!!tối && tối[0].includes('html:not([data-bang-mau="dat-set"])[data-theme="dark"]:not([data-default-lang="vi"]):not([data-giu-mau]){') && !/--clay-(orange|gold|accent|c2|c3|c4):/.test(tối[0]), 'có khối Aqua tối, giữ cam/nghệ/chữ cam/--clay-c2..c4 của bản đêm');
check(!/data-theme="dark"\] #clay-nav \.cn-pmau,:root\[data-theme="dark"\] #clay-footer \.cf-mau\{display:none\}/.test(css), 'không còn ẩn bộ chọn ở chế độ tối');
const m = css.match(/\/\* === Aqua Splash 2027 \(bắt đầu\)[\s\S]*?\/\* === Aqua Splash 2027 \(hết\) === \*\//);
check(!!m, 'bizon-clay.css có khối Aqua có mốc bắt đầu/hết');
const blk = m ? m[0] : '';
check(blk.includes(SEL + '{'), 'khối Aqua dùng bộ chọn ' + SEL);
for (const [k, v] of [['--clay-bg', '#F2F9F9'], ['--clay-card', '#FFFFFF'], ['--clay-tray', '#E2F2F2'], ['--clay-ink', '#0F2E30'], ['--clay-sub', '#4A6668'], ['--clay-teal', '#0E6A6F']]) {
  check(new RegExp(k + ':' + v + '[;\\s]', 'i').test(blk), 'Aqua: ' + k + ' = ' + v);
}
check(!/--clay-(orange|gold|accent|c2|c3|c4):/.test(blk), 'Aqua giữ nguyên cam, nghệ, chữ cam, --clay-c2..c4 (chị chọn Q1: giữ cam nhấn)');
check(!/!important/.test(blk), 'khối Aqua không dùng !important');
check(m && chrome.includes(m[0]), 'bizon-clay-chrome.css có đúng khối Aqua (chạy node scripts/build-clay-chrome.mjs)');
check(boot.includes("'bizon-bang-mau'") && /clayApplyPalette/.test(boot) && /clayCurrentPalette/.test(boot) && /addEventListener\('storage'/.test(boot),
  'bizon-boot.js: khóa bizon-bang-mau, clayApplyPalette, clayCurrentPalette, nghe sự kiện storage');
check(/cn-pmau/.test(nav) && /data-bang="dat-set"/.test(nav) && /aria-pressed/.test(nav), 'bảng menu có nhóm «Giao diện: Aqua / Đất sét»');
check(/clayPaletteHtml\('cf-mau'\)/.test(foot) && /claySyncPalette/.test(foot), 'chân trang có nhóm chọn giao diện (lối vào ở màn máy tính, nơi nút ☰ ẩn)');
const KHONG_BOOT = ['truong-giang-vien.html', 'khao-sat-online.html', 'khao-sat.html', 'brand-passport-learning.html', 'lab/cmr-lab.html', 'lab/ie-lab.html', 'lab/nha-may-fdi.html', 'lab/cvp-studio.html'];
for (const f of KHONG_BOOT) {
  const h = read(f), i = h.indexOf("localStorage.getItem('bizon-bang-mau')"), c = h.search(/<link[^>]+\.css/);
  check(i > 0 && (c < 0 || i < c), f + ': không nạp boot nên có đoạn gắn data-bang-mau trong <head>, trước CSS');
}
check(/<html[^>]*data-giu-mau/.test(read('ben-phu-sa-3d.html')), 'ben-phu-sa-3d.html ghi data-giu-mau (cảnh 3D giữ màu)');
const ver = +((sw.match(/bizon-v(\d+)/) || [])[1] || 0);
check(ver >= 1082, 'sw.js CACHE ≥ bizon-v1082 (được v' + ver + ')');

/* ---------- Chạy thật ---------- */
const PAGES = ['index.html', 'games.html', 'giai-phap.html', 'tin-tuc.html', 'hoi-dap.html'];
const AQUA_BG = 'rgb(242, 249, 249)', CLAY_BG = 'rgb(251, 244, 232)';

function initStore(val) {
  return [({ v }) => { try { localStorage.clear(); localStorage.setItem('bizon-lang', 'vi'); localStorage.setItem('bizon-theme', 'light');
    if (v) localStorage.setItem('bizon-bang-mau', v); } catch (e) {} }, { v: val }];
}
/* Đo tương phản: mọi nút chữ nhìn thấy, so màu chữ với nền đặc gần nhất (bỏ qua chữ trên ảnh/gradient). */
async function doTuongPhan(pg) {
  return pg.evaluate(() => {
    const rgb = s => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const a = m[1].split(',').map(Number); return { r: a[0], g: a[1], b: a[2], a: a.length > 3 ? a[3] : 1 }; };
    const lum = c => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const nen = el => { for (let e = el; e; e = e.parentElement) { const cs = getComputedStyle(e);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return null;
      const c = rgb(cs.backgroundColor); if (c && c.a >= 0.95) return c; } return { r: 255, g: 255, b: 255, a: 1 }; };
    const bad = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const seen = new Set();
    while (w.nextNode()) {
      const t = w.currentNode; if (!t.textContent.trim()) continue;
      const el = t.parentElement; if (!el || seen.has(el)) continue; seen.add(el);
      const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
      const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity < 0.9 || el.closest('[hidden],[aria-hidden="true"],.clay-lang-wait,svg,canvas,video')) continue;
      if (el.closest('#clay-footer .cf-dis')) { /* đã đo riêng */ }
      const fg = rgb(cs.color), bg = nen(el); if (!fg || !bg || fg.a < 0.9) continue;
      const L1 = lum(fg), L2 = lum(bg), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      const size = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700;
      const can = (size >= 24 || (size >= 18.66 && bold)) ? 3 : 4.5;
      if (ratio < can - 0.01) bad.push(ratio.toFixed(2) + ' «' + t.textContent.trim().slice(0, 30) + '» ' + cs.color + '/' + `rgb(${bg.r}, ${bg.g}, ${bg.b})`);
    }
    return bad;
  });
}

(async () => {
  const browser = await chromium.launch();
  try {
    /* 1. Mặc định Aqua */
    for (const f of PAGES) {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' });
      const pg = await ctx.newPage(); const errors = []; pg.on('pageerror', e => errors.push(e.message));
      await pg.addInitScript(...initStore(null));
      await pg.goto(BASE + '/' + f, { waitUntil: 'load' }); await pg.waitForTimeout(500);
      const r = await pg.evaluate(() => ({ bg: getComputedStyle(document.body).backgroundColor, attr: document.documentElement.getAttribute('data-bang-mau'),
        teal: getComputedStyle(document.documentElement).getPropertyValue('--clay-teal').trim(), orange: getComputedStyle(document.documentElement).getPropertyValue('--clay-orange').trim() }));
      check(r.bg === AQUA_BG && r.attr === null && /0E6A6F/i.test(r.teal), f + ': mặc định Aqua (nền ' + r.bg + ', --clay-teal ' + r.teal + ')');
      check(/E8762D/i.test(r.orange), f + ': vẫn giữ cam nhấn ' + r.orange);
      const bad = await doTuongPhan(pg);
      check(bad.length === 0, f + ': Aqua – tương phản chữ đạt' + (bad.length ? ' (' + bad.length + ' chỗ: ' + bad.slice(0, 4).join(' | ') + ')' : ''));
      check(errors.length === 0, f + ': không lỗi JS' + (errors.length ? ' – ' + errors[0] : ''));
      await ctx.close();
    }

    /* 2. Chọn Đất sét qua bảng menu (390 px), lưu khóa, sang trang khác vẽ thẳng màu cũ */
    {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
      const pg = await ctx.newPage(); const errors = []; pg.on('pageerror', e => errors.push(e.message));
      await pg.addInitScript(() => { if (!sessionStorage.getItem('__da')) { sessionStorage.setItem('__da', '1'); try { localStorage.clear(); localStorage.setItem('bizon-lang', 'vi'); localStorage.setItem('bizon-theme', 'light'); } catch (e) {} } });
      await pg.goto(BASE + '/index.html', { waitUntil: 'load' }); await pg.waitForTimeout(400);
      await pg.click('#clay-nav .cn-menu');
      const nut = pg.locator('#clay-nav .cn-pmau [data-bang="dat-set"]');
      const box = await nut.boundingBox();
      check(!!box && box.height >= 44 && box.width >= 44, 'nút «Đất sét» trong bảng menu chạm ≥ 44 px' + (box ? ' (' + Math.round(box.width) + '×' + Math.round(box.height) + ')' : ''));
      await nut.click(); await pg.waitForTimeout(200);
      const r = await pg.evaluate(() => ({ attr: document.documentElement.getAttribute('data-bang-mau'), key: localStorage.getItem('bizon-bang-mau'), bg: getComputedStyle(document.body).backgroundColor,
        pressed: document.querySelector('#clay-nav .cn-pmau [data-bang="dat-set"]').getAttribute('aria-pressed'),
        pressedF: (document.querySelector('#clay-footer .cf-mau [data-bang="dat-set"]') || {}).getAttribute ? document.querySelector('#clay-footer .cf-mau [data-bang="dat-set"]').getAttribute('aria-pressed') : null }));
      check(r.attr === 'dat-set' && r.key === 'dat-set' && r.bg === CLAY_BG, 'chọn Đất sét: gắn data-bang-mau, lưu khóa, nền ' + r.bg);
      check(r.pressed === 'true' && r.pressedF === 'true', 'aria-pressed cập nhật ở bảng menu và chân trang');
      /* khung đầu: đo màu nền ngay khi DOM sẵn (trước ảnh) ở trang kế tiếp */
      await pg.goto(BASE + '/games.html', { waitUntil: 'domcontentloaded' });
      const dau = await pg.evaluate(() => ({ attr: document.documentElement.getAttribute('data-bang-mau'), bg: getComputedStyle(document.body).backgroundColor }));
      check(dau.attr === 'dat-set' && dau.bg === CLAY_BG, 'trang kế tiếp vẽ thẳng Đất sét ở khung đầu (' + dau.bg + ')');
      check(errors.length === 0, 'không lỗi JS khi đổi giao diện' + (errors.length ? ' – ' + errors[0] : ''));
      await ctx.close();
    }

    /* 3. Đất sét khớp đúng bảng cũ (biến :root gốc) ở 5 trang */
    for (const f of PAGES) {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' });
      const pg = await ctx.newPage();
      await pg.addInitScript(...initStore('dat-set'));
      await pg.goto(BASE + '/' + f, { waitUntil: 'load' }); await pg.waitForTimeout(300);
      const r = await pg.evaluate(() => { const cs = getComputedStyle(document.documentElement);
        return ['--clay-bg', '--clay-card', '--clay-tray', '--clay-ink', '--clay-teal', '--clay-sub'].map(k => cs.getPropertyValue(k).trim().toUpperCase()).join(' '); });
      check(r === '#FBF4E8 #FFFBF4 #F3E6CF #033337 #006687 #3E5A5C', f + ': Đất sét = đúng bảng cũ (' + r + ')');
      const bad = await doTuongPhan(pg);
      check(bad.length === 0, f + ': Đất sét – tương phản chữ đạt' + (bad.length ? ' (' + bad.length + ' chỗ: ' + bad.slice(0, 4).join(' | ') + ')' : ''));
      await ctx.close();
    }

    /* 4. Đồng bộ hai tab */
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' });
      await ctx.addInitScript(() => { if (!sessionStorage.getItem('__da')) { sessionStorage.setItem('__da', '1'); try { localStorage.setItem('bizon-lang', 'vi'); localStorage.setItem('bizon-theme', 'light'); localStorage.removeItem('bizon-bang-mau'); } catch (e) {} } });
      const a = await ctx.newPage(), b = await ctx.newPage();
      await a.goto(BASE + '/index.html'); await b.goto(BASE + '/giai-phap.html');
      await a.evaluate(() => window.clayApplyPalette('dat-set')); await b.waitForTimeout(400);
      const rb = await b.evaluate(() => ({ attr: document.documentElement.getAttribute('data-bang-mau'), bg: getComputedStyle(document.body).backgroundColor,
        pressed: (document.querySelector('#clay-footer .cf-mau [data-bang="dat-set"]') || { getAttribute: () => null }).getAttribute('aria-pressed') }));
      check(rb.attr === 'dat-set' && rb.bg === CLAY_BG && rb.pressed === 'true', 'tab 2 đổi theo tab 1 không cần tải lại');
      await a.evaluate(() => window.clayApplyPalette('aqua')); await b.waitForTimeout(400);
      const rb2 = await b.evaluate(() => getComputedStyle(document.body).backgroundColor);
      check(rb2 === AQUA_BG, 'tab 2 về Aqua khi tab 1 chọn lại Aqua');
      await b.evaluate(() => window.clayApplyPalette('dat-set')); await a.waitForTimeout(300);
      await b.evaluate(() => localStorage.clear()); await a.waitForTimeout(400);
      const ra = await a.evaluate(() => ({ p: window.clayCurrentPalette(), bg: getComputedStyle(document.body).backgroundColor }));
      check(ra.p === 'aqua' && ra.bg === AQUA_BG, 'tab khác xóa localStorage: tab này về Aqua (không giữ lựa chọn cũ trong bộ nhớ)');
      await ctx.close();
    }

    /* 4b. Bản tối (PR 2): Aqua tối mặc định, Đất sét tối = «đất sét đêm» cũ, bộ chọn hiện ở cả chế độ tối, tương phản đạt */
    for (const f of PAGES) for (const [bang, nen, ten] of [[null, 'rgb(11, 28, 30)', 'Aqua tối'], ['dat-set', 'rgb(30, 25, 21)', 'Đất sét tối']]) {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block', colorScheme: 'dark' });
      const pg = await ctx.newPage(); const errors = []; pg.on('pageerror', e => errors.push(e.message));
      await pg.addInitScript(v => { try { localStorage.clear(); localStorage.setItem('bizon-lang', 'vi'); localStorage.setItem('bizon-theme', 'dark'); if (v) localStorage.setItem('bizon-bang-mau', v); } catch (e) {} }, bang);
      await pg.goto(BASE + '/' + f, { waitUntil: 'load' }); await pg.waitForTimeout(400);
      const r = await pg.evaluate(() => { const e = document.querySelector('#clay-footer .cf-mau');
        return { bg: getComputedStyle(document.body).backgroundColor, hien: !!e && getComputedStyle(e).display !== 'none',
          cam: getComputedStyle(document.documentElement).getPropertyValue('--clay-orange').trim().toUpperCase() }; });
      check(r.bg === nen, f + ': ' + ten + ' – nền ' + r.bg);
      check(r.hien, f + ': ' + ten + ' – bộ chọn giao diện hiện ở chân trang');
      check(r.cam === '#F08A45', f + ': ' + ten + ' – giữ cam nhấn bản tối ' + r.cam);
      const bad = await doTuongPhan(pg);
      check(bad.length === 0, f + ': ' + ten + ' – tương phản chữ đạt' + (bad.length ? ' (' + bad.length + ' chỗ: ' + bad.slice(0, 4).join(' | ') + ')' : ''));
      check(errors.length === 0, f + ': ' + ten + ' – không lỗi JS' + (errors.length ? ' – ' + errors[0] : ''));
      await ctx.close();
    }
    /* 4c. Đổi Aqua ↔ Đất sét ngay trong chế độ tối thì nền đổi theo */
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block', colorScheme: 'dark' });
      const pg = await ctx.newPage();
      await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('bizon-lang', 'vi'); localStorage.setItem('bizon-theme', 'dark'); } catch (e) {} });
      await pg.goto(BASE + '/index.html', { waitUntil: 'load' }); await pg.waitForTimeout(300);
      await pg.click('#clay-footer .cf-mau [data-bang="dat-set"]'); await pg.waitForTimeout(200);
      const r1 = await pg.evaluate(() => getComputedStyle(document.body).backgroundColor);
      await pg.click('#clay-footer .cf-mau [data-bang="aqua"]'); await pg.waitForTimeout(200);
      const r2 = await pg.evaluate(() => getComputedStyle(document.body).backgroundColor);
      check(r1 === 'rgb(30, 25, 21)' && r2 === 'rgb(11, 28, 30)', 'chế độ tối: bấm Đất sét rồi Aqua ở chân trang, nền đổi theo (' + r1 + ' → ' + r2 + ')');
      await ctx.close();
    }

    /* 5. Giá trị lạ, localStorage bị chặn */
    for (const [ten, init] of [
      ['giá trị lạ', () => { try { localStorage.setItem('bizon-lang', 'vi'); localStorage.setItem('bizon-bang-mau', 'xyz'); } catch (e) {} }],
      ['localStorage bị chặn', () => { const no = () => { throw new Error('blocked'); }; try { Storage.prototype.getItem = no; Storage.prototype.setItem = no; } catch (e) {} }]]) {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' });
      const pg = await ctx.newPage(); const errors = []; pg.on('pageerror', e => errors.push(e.message));
      await pg.addInitScript(init);
      await pg.goto(BASE + '/index.html', { waitUntil: 'load' }); await pg.waitForTimeout(300);
      const bg = await pg.evaluate(() => getComputedStyle(document.body).backgroundColor);
      let doi = 'bỏ qua';
      if (ten === 'localStorage bị chặn') { await pg.evaluate(() => window.clayApplyPalette && window.clayApplyPalette('dat-set')); doi = await pg.evaluate(() => getComputedStyle(document.body).backgroundColor); }
      check(bg === AQUA_BG && errors.length === 0, ten + ': về Aqua, không lỗi JS (' + bg + (errors[0] ? ', ' + errors[0] : '') + ')');
      if (ten === 'localStorage bị chặn') check(doi === CLAY_BG, 'localStorage bị chặn: vẫn đổi được trong phiên (' + doi + ')');
      await ctx.close();
    }

    /* 6. Game giữ màu, 7. 360 px không tràn ngang */
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' });
      const pg = await ctx.newPage(); await pg.addInitScript(...initStore(null));
      await pg.goto(BASE + '/hanh-trinh.html', { waitUntil: 'load' }); await pg.waitForTimeout(300);
      const g = await pg.evaluate(() => ({ dl: document.documentElement.getAttribute('data-default-lang'), bg: getComputedStyle(document.documentElement).getPropertyValue('--clay-bg').trim().toUpperCase() }));
      check(g.dl === 'vi' && g.bg === '#FBF4E8', 'game/trang data-default-lang="vi" (hanh-trinh.html) giữ màu đất sét (' + g.bg + ')');
      check(await pg.locator('.cn-mau[data-bang]').count() === 0, 'hanh-trinh.html: không hiện bộ chọn giao diện (game giữ màu)');
      await pg.goto(BASE + '/ben-phu-sa-3d.html', { waitUntil: 'domcontentloaded' }); await pg.waitForTimeout(1500);
      const g3 = await pg.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--clay-bg').trim().toUpperCase());
      check(g3 === '#FBF4E8', 'ben-phu-sa-3d.html (cảnh 3D) giữ màu đất sét (' + g3 + ')');
      await ctx.close();
      for (const f of PAGES) {
        const c2 = await browser.newContext({ viewport: { width: 360, height: 760 }, serviceWorkers: 'block' });
        const p2 = await c2.newPage(); await p2.addInitScript(...initStore(null));
        await p2.goto(BASE + '/' + f, { waitUntil: 'load' }); await p2.waitForTimeout(300);
        const tran = await p2.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        check(tran <= 0, f + ': 360 px không tràn ngang (' + tran + ' px)');
        await c2.close();
      }
    }
  } finally { await browser.close(); }
  console.log(fails ? '\n✗ ' + fails + ' mục hỏng' : '\n✓ ao-moi-aqua đạt');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
