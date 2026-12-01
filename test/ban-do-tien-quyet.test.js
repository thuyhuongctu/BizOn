// Lab «Bản đồ tiên quyết» (lab/bo-do-tien-quyet.html) – giao diện sinh động hơn (01/12/2026):
// - mỗi cấp một màu, mỗi ô có biểu tượng và số thứ tự; đường nối (SVG) từ kiến thức cần nắm trước tới kiến thức sau;
// - chọn một ô: ô cần nắm trước viền cam, đường nối dẫn tới ô đang chọn sáng lên, ô «mở ra sau» viền xanh, ô không liên quan mờ đi;
// - bảng dưới có «Lộ trình» theo đúng thứ tự học (bước 1, 2, 3…), nút thực hành vẫn dẫn tới lab;
// - VI/EN; 360 px không tràn, ẩn đường nối khi một cột; giảm chuyển động thì tắt hiệu ứng; không lỗi JS.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
const { chromium } = require('playwright');
assert.ok(+(fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8').match(/const CACHE = 'bizon-v(\d+)'/) || [])[1] >= 1046, 'sw.js ≥ v1046');

(async () => {
  const b = await chromium.launch(); const errs = [];
  const open = async (vp, lang = 'vi', motion = 'no-preference') => {
    const c = await b.newContext({ viewport: vp, reducedMotion: motion });
    await c.addInitScript(l => { try { localStorage.setItem('bizon-lang', l); } catch (e) {} }, lang);
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.route(/\.(woff2?)(\?|$)/, r => r.abort());
    await p.goto(BASE + '/lab/bo-do-tien-quyet.html', { waitUntil: 'load' });
    await p.waitForSelector('.pq-node');
    return { c, p };
  };
  try {
    const { c, p } = await open({ width: 1280, height: 900 });
    assert.equal(await p.locator('.pq-node').count(), 8, '8 kiến thức');
    assert.equal(await p.locator('.pq-node .ic').count(), 8, 'mỗi ô có biểu tượng');
    assert.equal(await p.locator('.pq-node .no').count(), 8, 'mỗi ô có số thứ tự');
    const colors = await p.$$eval('.pq-col', cs => cs.map(c => getComputedStyle(c).getPropertyValue('--lv').trim()));
    assert.equal(new Set(colors).size, 5, 'mỗi cấp một màu: ' + colors);
    await p.waitForFunction(() => document.querySelectorAll('#links path.pq-edge').length === 10);
    assert.equal(await p.locator('#links path.pq-edge').count(), 10, '10 đường nối = 10 quan hệ tiên quyết');
    assert.ok(await p.locator('#links').isVisible(), 'màn rộng: thấy đường nối');

    await p.click('.pq-node[data-id="an-toan"]');
    const st = await p.$$eval('.pq-node', ns => Object.fromEntries(ns.map(n => [n.dataset.id, n.className])));
    for (const id of ['chi-phi', 'cm', 'cmr', 'bep']) assert.ok(/is-need/.test(st[id]), id + ' cần nắm trước');
    assert.ok(/is-sel/.test(st['an-toan']));
    assert.ok(/is-next/.test(st['chien-luoc']), 'ô mở ra sau');
    assert.ok(/is-dim/.test(st['thu-gia']) && /is-dim/.test(st['loi-nhuan']), 'ô không liên quan mờ đi');
    assert.equal(await p.locator('#links path.pq-edge.on').count(), 5, 'sáng 5 đường dẫn tới ô đang chọn (chi-phí→cm, cm→cmr, cm→bep, cmr→an-toàn, bep→an-toàn)');
    assert.equal(await p.locator('#links path.pq-edge.nx').count(), 1, 'một đường mở ra sau');
    const steps = await p.$$eval('#panel .pq-path li', ls => ls.map(l => l.textContent.trim()));
    assert.equal(steps.length, 5, 'lộ trình 5 bước: ' + steps);
    assert.ok(/Phân loại chi phí/.test(steps[0]) && /Vùng an toàn/.test(steps[4]), 'đúng thứ tự học: ' + steps);
    assert.ok(steps.findIndex(s => /CM\)/.test(s)) < steps.findIndex(s => /CMR/.test(s)), 'CM trước CMR');
    assert.equal(await p.getAttribute('#panel a.pq-lab', 'href'), 'cmr-lab.html');
    await p.click('#panel [data-go="chien-luoc"]');
    assert.equal(await p.getAttribute('.pq-node[data-id="chien-luoc"]', 'aria-pressed'), 'true', 'bấm «mở ra sau» chuyển sang ô đó');
    await p.click('.pq-node[data-id="chien-luoc"]');
    assert.equal(await p.locator('.pq-node.is-dim').count(), 0, 'bỏ chọn: hết mờ');
    await p.click('.pq-lang button[data-lang="en"]');
    assert.ok(/Pick a concept/.test(await p.textContent('#panel')));
    await p.click('.pq-node[data-id="bep"]');
    assert.ok(/Learning path/.test(await p.textContent('#panel')) && /Step 1/.test(await p.textContent('#panel .pq-path')), 'EN: lộ trình');
    await c.close();

    const m = await open({ width: 360, height: 780 }, 'vi', 'reduce');
    assert.ok(await m.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '360 px: không tràn ngang');
    assert.equal(await m.p.locator('#links').isVisible(), false, 'một cột: ẩn đường nối');
    const anim = await m.p.$eval('.pq-node', n => getComputedStyle(n).animationName);
    assert.equal(anim, 'none', 'giảm chuyển động: không hiệu ứng');
    await m.p.click('.pq-node[data-id="cmr"]');
    assert.ok(/Lộ trình/.test(await m.p.textContent('#panel')));
    await m.c.close();
  } finally { await b.close(); }
  assert.deepEqual(errs, []);
  console.log('ban-do-tien-quyet: ok');
})().catch(e => { console.error(e); process.exit(1); });
