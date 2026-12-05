/* Đặc tả 022, PR 6 – bài khám phá «Nhưng…»: một container sầu riêng bị trả về (câu chuyện 6), hướng C
 * «Bạn là người xuất khẩu» (chị chọn 05/12/2026, specs/022-…/demo/huong-da-chon.md).
 * container-bi-tra-ve.html:
 *  - mở bằng câu hỏi; bốn cửa (mã vùng trồng, kiểm nghiệm, Incoterms, L/C), mỗi cửa một câu «Đã có / Chưa»;
 *    trả lời thì hiện lời giải «Nhưng…», con dấu QUA CỬA hoặc TRẢ VỀ, container trên đường đi tới hoặc quay đầu;
 *  - mỗi cửa có ít nhất một nguồn chính thống (Nghị định thư/GACC, cơ quan kiểm nghiệm, ICC Incoterms 2020, ICC UCP 600);
 *  - thuật ngữ mở tại chỗ bằng <details>; nội dung nằm sẵn trong HTML (VI/EN), script chỉ ẩn/hiện;
 *  - kết bằng ba câu tự kiểm tra có phản hồi, «Dữ liệu và phương pháp», nút sang Hộ Chiếu Sầu Riêng (ghi rõ cần mã lớp)
 *    và lối thử miễn phí;
 *  - canonical, sitemap, menu nhóm Nghiên cứu, tin mới, sw.js.
 * Lời mời chơi đúng chủ đề ở cuối hoi-dap, bang-chung, khi-hau-dau-tu (doi-ngu.html đang khóa theo hồ sơ quyền tác giả). */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium; try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const chu = h => h.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const TRANG = 'container-bi-tra-ve.html';

/* ---- tĩnh: trang ---- */
const h = read(TRANG);
assert.ok(h.includes('<link rel="canonical" href="https://bizonland.com/' + TRANG + '">'), 'có canonical');
assert.ok(read('sitemap.xml').includes('<loc>https://bizonland.com/' + TRANG + '</loc>'), 'có trong sitemap.xml');
const sw = read('sw.js');
assert.ok(sw.includes("'./" + TRANG + "'"), 'sw.js lưu sẵn trang');
assert.ok(+((sw.match(/bizon-v(\d+)/) || [])[1]) >= 1097, 'sw.js nâng CACHE (≥ v1097)');
const SITE = vm.runInNewContext('(' + read('js/bizon-clay-nav.js').match(/var SITE = window\.BZ_SITE = window\.BZ_SITE \|\| (\{[\s\S]*?\n {2}\});/)[1] + ')');
assert.ok(SITE.groups.find(g => g.id === 'nghien-cuu').items.some(i => i.href === TRANG), 'menu nhóm Nghiên cứu có trang');
global.window = {}; vm.runInThisContext(read('js/tin-tuc-data.js'));
assert.equal(global.window.BZ_NEWS[0].href, TRANG, 'tin mới nhất trỏ tới trang');

assert.ok(/<h1[^>]*data-en="[^"]+"[^>]*>[^<]*\?<\/h1>/.test(h), 'mở bằng câu hỏi (h1 kết thúc bằng dấu hỏi, có bản EN)');
const cua = [...h.matchAll(/<section class="ctr-cua" id="cua-(\d)"[\s\S]*?<\/section>/g)].map(m => m[0]);
assert.equal(cua.length, 4, 'có đúng bốn cửa');
const NGUON = [/Nghị định thư|GACC|Tổng cục Hải quan Trung Quốc/, /cadimi|Cadimi/, /Incoterms® 2020|Incoterms 2020/, /UCP 600/];
cua.forEach((c, i) => {
  assert.ok(/data-tl="co"/.test(c) && /data-tl="chua"/.test(c), 'cửa ' + (i + 1) + ': có hai nút Đã có / Chưa');
  assert.ok(/<button type="button"/.test(c), 'cửa ' + (i + 1) + ': nút có type="button"');
  assert.ok(/class="ctr-nhung"[^>]*>Nhưng…/.test(c), 'cửa ' + (i + 1) + ': có lời «Nhưng…»');
  assert.ok(/<details class="ctr-tn">\s*<summary/.test(c), 'cửa ' + (i + 1) + ': có thuật ngữ mở tại chỗ bằng <details>');
  const ng = (c.match(/<p class="ctr-ng"[\s\S]*?<\/p>/) || [''])[0];
  assert.ok(ng && NGUON[i].test(ng), 'cửa ' + (i + 1) + ': ghi nguồn chính thống');
});
assert.ok(/30 lô/.test(chu(cua[1])) && /5\/2023/.test(chu(cua[1])), 'số liệu cadimi (30 lô, 5/2023–1/2024) có trong cửa kiểm nghiệm');
assert.ok(/Điều 5/.test(chu(cua[3])), 'cửa L/C dẫn UCP 600, Điều 5');
const kt = (h.match(/<section class="ctr-sec" id="tu-kiem-tra"[\s\S]*?<\/section>/) || [''])[0];
assert.equal((kt.match(/class="kh-q"/g) || []).length, 3, 'có ba câu tự kiểm tra');
assert.equal((kt.match(/data-dung="1"/g) || []).length, 3, 'mỗi câu có đúng một đáp án đúng');
const pp = (h.match(/<section class="ctr-sec" id="du-lieu"[\s\S]*?<\/section>/) || [''])[0];
for (const s of ['Nghị định thư', 'Thông báo số 66/2022', 'Incoterms® 2020', 'UCP 600']) assert.ok(pp.includes(s), '«Dữ liệu và phương pháp» có ' + s);
assert.ok(/href="lab\/ho-chieu-sau-rieng-3d\.html"/.test(h) && /mã lớp/.test(chu(h.match(/<section class="ctr-sec" id="thu-trong-game"[\s\S]*?<\/section>/)[0])), 'nút sang Hộ Chiếu Sầu Riêng, ghi rõ cần mã lớp');
assert.ok(/href="index\.html#thu-30-giay"/.test(h), 'có lối thử miễn phí «Thử 30 giây»');
assert.ok(!/innerHTML/.test((h.match(/<script>[\s\S]*?<\/script>/) || [''])[0]), 'script trang không dùng innerHTML');

/* ---- tĩnh: lời mời chơi ở cuối ba trang ---- */
const MOI = { 'hoi-dap.html': 'ben-phu-sa.html', 'bang-chung.html': 'index.html#thu-30-giay', 'khi-hau-dau-tu.html': TRANG };
for (const [f, dich] of Object.entries(MOI)) {
  const t = read(f), m = t.match(/<aside class="moi-choi"[\s\S]*?<\/aside>/);
  assert.ok(m, f + ': có lời mời chơi');
  assert.ok(m[0].includes('href="' + dich + '"'), f + ': lời mời trỏ đúng chủ đề (' + dich + ')');
  assert.ok(/data-en="[^"]+"/.test(m[0]), f + ': lời mời có bản EN');
  assert.ok(t.indexOf(m[0]) > t.lastIndexOf('</section>') - 2000 && t.indexOf(m[0]) < t.indexOf('</main>'), f + ': lời mời nằm cuối nội dung, trước </main>');
}

/* ---- trình duyệt ---- */
(async () => {
  const b = await chromium.launch();
  const mo = async (trang, { w = 1440, lang = 'vi' } = {}) => {
    const ctx = await b.newContext({ viewport: { width: w, height: w > 500 ? 900 : 844 }, serviceWorkers: 'block' });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.addInitScript(l => { try { localStorage.setItem('bizon-lang', l); } catch (e) {} }, lang);
    await p.goto(BASE + '/' + trang, { waitUntil: 'load' }); await p.waitForTimeout(600);
    return { ctx, p, errs };
  };
  try {
    {
      const { ctx, p, errs } = await mo(TRANG);
      const tt = () => p.evaluate(() => ({ buoc: +document.querySelector('.ctr-duong').dataset.buoc, quay: document.querySelector('.ctr-duong').classList.contains('quay'), giai: [...document.querySelectorAll('.ctr-giai')].map(g => !g.hidden), dau: [...document.querySelectorAll('.ctr-dau')].map(d => d.hidden ? '' : d.innerText.trim()), tong: document.getElementById('ctr-ket').innerText.trim() }));
      let r = await tt();
      assert.deepEqual(r.giai, [false, false, false, false], 'lúc đầu lời giải còn ẩn');
      assert.equal(r.buoc, 0, 'container ở vạch xuất phát');
      await p.click('#cua-1 button[data-tl="co"]'); await p.waitForTimeout(100);
      await p.click('#cua-2 button[data-tl="chua"]'); await p.waitForTimeout(100);
      r = await tt();
      assert.deepEqual(r.giai.slice(0, 2), [true, true], 'trả lời thì hiện lời giải «Nhưng…»');
      assert.ok(/QUA CỬA/.test(r.dau[0]) && /TRẢ VỀ/.test(r.dau[1]), 'con dấu QUA CỬA / TRẢ VỀ (' + r.dau.join(' | ') + ')');
      assert.ok(r.buoc === 1 && r.quay, 'qua cửa 1, quay đầu ở cửa 2');
      assert.ok(/1\s*\/\s*4/.test(r.tong) && /trả về/i.test(r.tong), 'tổng kết: qua 1/4 cửa, bị trả về («' + r.tong + '»)');
      await p.click('#cua-2 button[data-tl="co"]');
      await p.click('#cua-3 button[data-tl="co"]');
      await p.click('#cua-4 button[data-tl="co"]'); await p.waitForTimeout(100);
      r = await tt();
      assert.ok(r.buoc === 4 && !r.quay && /4\s*\/\s*4/.test(r.tong) && /thông quan/i.test(r.tong), 'đủ bốn cửa thì thông quan («' + r.tong + '»)');
      await p.click('#cua-3 .ctr-tn summary');
      assert.ok(await p.$eval('#cua-3 .ctr-tn', d => d.open), 'bấm thuật ngữ thì mở định nghĩa tại chỗ');
      await p.click('#tu-kiem-tra .kh-q:nth-of-type(1) button[data-dung="0"]');
      const f1 = await p.$eval('#tu-kiem-tra .kh-q:nth-of-type(1) .kh-fb', e => ({ an: e.hidden, sai: e.classList.contains('sai') }));
      assert.ok(!f1.an && f1.sai, 'chọn sai thì phản hồi «chưa đúng» ngay');
      await p.click('#tu-kiem-tra .kh-q:nth-of-type(1) button[data-dung="1"]');
      assert.ok(await p.$eval('#tu-kiem-tra .kh-q:nth-of-type(1) .kh-fb', e => e.classList.contains('dung')), 'chọn đúng thì phản hồi «đúng»');
      await p.click('#ctr-lai'); await p.waitForTimeout(100);
      r = await tt();
      assert.ok(r.buoc === 0 && r.giai.every(g => !g), 'nút «Chơi lại» đưa về đầu');
      assert.deepEqual(errs, [], 'không lỗi JS');
      await ctx.close();
    }
    {
      const { ctx, p, errs } = await mo(TRANG, { w: 390, lang: 'en' });
      const r = await p.evaluate(() => ({ h1: document.querySelector('h1').textContent, nut: document.querySelector('#cua-1 button[data-tl="chua"]').textContent, tran: document.documentElement.scrollWidth > innerWidth, nho: [...document.querySelectorAll('main p, main li, main button, main summary')].filter(e => e.offsetParent && parseFloat(getComputedStyle(e).fontSize) < 13).length }));
      assert.ok(/\?$/.test(r.h1.trim()) && /container/i.test(r.h1) && /Not yet/.test(r.nut), 'EN: tiêu đề và nút tiếng Anh («' + r.h1 + '»)');
      assert.ok(!r.tran, '390 px: không tràn ngang');
      assert.equal(r.nho, 0, 'chữ ≥ 13 px');
      await p.click('#cua-1 button[data-tl="chua"]'); await p.waitForTimeout(100);
      assert.ok(/RETURNED/.test(await p.$eval('#cua-1 .ctr-dau', e => e.innerText)), 'EN: con dấu RETURNED');
      assert.deepEqual(errs, [], 'EN: không lỗi JS');
      await ctx.close();
    }
    for (const f of Object.keys(MOI)) {
      const { ctx, p, errs } = await mo(f, { w: 390 });
      const r = await p.evaluate(() => { const a = document.querySelector('.moi-choi'); return { hien: !!a && a.offsetParent !== null, tran: document.documentElement.scrollWidth > innerWidth }; });
      assert.ok(r.hien && !r.tran, f + ' 390 px: lời mời hiện, không tràn ngang');
      assert.deepEqual(errs, [], f + ': không lỗi JS');
      await ctx.close();
    }
  } finally { await b.close(); }
  console.log('✓ container-bi-tra-ve đạt');
})().catch(e => { console.error(e); process.exit(1); });
