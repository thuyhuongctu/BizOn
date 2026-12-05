/* Đặc tả 021, PR 2 – bấm vào chi tiết trên hero 3D để vào game (câu chuyện 2).
 * Bốn nhãn là liên kết thật (VI/EN): Vườn sầu riêng → lab/ho-chieu-sau-rieng.html, Bến Phù Sa → ben-phu-sa.html,
 * Cảng Cái Mép → BizOn Game 3D.html, Go Global → global.html. Tab tới nhãn thì nơi đó sáng lên; rê chuột vào mô hình thì
 * nơi đó nhô lên, con trỏ thành bàn tay, bấm thì mở đúng trang; rê lên ảnh nhân vật thì không chọn gì.
 * Sân khấu không còn aria-hidden (ảnh đều alt=""), canvas vẫn aria-hidden; nhãn có độ tương phản ≥ 4,5:1 ở 4 tổ hợp giao diện. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const BASE = process.env.BIZON_URL || 'http://127.0.0.1:8899';
let chromium; try { chromium = require('playwright').chromium; } catch (e) { chromium = require('playwright-core').chromium; }
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const idx = read('index.html');
assert.ok(idx === read('academia3d-v2.html'), 'index.html trùng byte academia3d-v2.html');
assert.ok(!/class="hp-stage" aria-hidden="true"/.test(idx), 'sân khấu không còn aria-hidden (nhãn liên kết nằm trong đó)');
assert.ok((idx.match(/<div class="hp-stage">[\s\S]*?<\/div>\s*<\/div>/) || [''])[0].match(/<img [^>]*alt=""/g).length >= 5, 'ảnh trên sân khấu đều alt="" (trang trí)');
assert.ok(+(read('sw.js').match(/bizon-v(\d+)/) || [])[1] >= 1090, 'sw.js ≥ bizon-v1090');

const DICH = { vuon: 'lab/ho-chieu-sau-rieng.html', ben: 'ben-phu-sa.html', cang: 'BizOn%20Game%203D.html', cau: 'global.html' };
const CHU = { vi: { vuon: 'Vườn sầu riêng', ben: 'Bến Phù Sa', cang: 'Cảng Cái Mép', cau: 'Go Global' }, en: { vuon: 'Durian orchard', ben: 'Phù Sa Wharf', cang: 'Cái Mép Port', cau: 'Go Global' } };
const lum = h => { const c = h.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };

(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const mo = async ({ lang = 'vi', theme = 'light', bang = null } = {}) => {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: theme, serviceWorkers: 'block' });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.route(/supabase\.co/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await p.route(/\.(mp3|m4a|mp4)(\?|$)/, r => r.abort());
    await p.route(/\/(lab\/ho-chieu-sau-rieng|ben-phu-sa|BizOn%20Game%203D|global)\.html/, r => r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>dich</title>' }));
    await p.addInitScript(([l, t, bm]) => { try { localStorage.setItem('bizon-lang', l); localStorage.setItem('bizon-theme', t); if (bm) localStorage.setItem('bizon-bang-mau', bm); } catch (e) {} }, [lang, theme, bang]);
    await p.goto(BASE + '/index.html', { waitUntil: 'load' });
    await p.waitForFunction(() => window.__bzTrangChu3d && window.__bzTrangChu3d.khung > 15 && document.querySelectorAll('.hp-3d-nhan a').length === 4, null, { timeout: 60000 });
    return { ctx, p, errs };
  };
  try {
    /* VI: nhãn, href, Tab, rê, bấm */
    {
      const { ctx, p, errs } = await mo();
      const nhan = await p.$$eval('.hp-3d-nhan a', as => as.map(a => ({ id: a.dataset.noi, href: a.getAttribute('href'), chu: a.textContent.trim(), aria: a.getAttribute('aria-label') })));
      assert.deepEqual(nhan.map(n => n.id).sort(), Object.keys(DICH).sort(), '4 nhãn: vườn, bến, cảng, địa cầu');
      for (const n of nhan) {
        assert.equal(n.href, DICH[n.id], n.id + ': href đúng (' + n.href + ')');
        assert.ok(n.chu.includes(CHU.vi[n.id]) && n.aria && n.aria.length > n.chu.length, n.id + ': chữ VI «' + n.chu + '», có aria-label mô tả');
      }
      assert.ok(await p.evaluate(() => !document.querySelector('.hp-stage').hasAttribute('aria-hidden') && document.querySelector('canvas.hp-3d').getAttribute('aria-hidden') === 'true'), 'sân khấu không aria-hidden, canvas aria-hidden');
      /* Tab tới nhãn thì nơi đó sáng lên */
      await p.focus('.hp-3d-nhan a[data-noi="ben"]');
      assert.equal(await p.evaluate(() => window.__bzTrangChu3d.chon), 'ben', 'Tab tới nhãn Bến Phù Sa: nơi đó được chọn');
      await p.keyboard.press('Enter'); await p.waitForURL(/ben-phu-sa\.html$/, { timeout: 15000 });
      await p.goBack(); await p.waitForFunction(() => window.__bzTrangChu3d && window.__bzTrangChu3d.khung > 10 && document.querySelectorAll('.hp-3d-nhan a').length === 4, null, { timeout: 60000 });
      /* rê chuột vào mô hình */
      for (const id of ['cang', 'vuon', 'cau']) {
        await p.evaluate(() => scrollTo(0, 0));
        let d = await p.evaluate(id => window.__bzTrangChu3d.diem(id), id);
        if (d) { await p.mouse.move(d.x, d.y); await p.waitForTimeout(1800); d = await p.evaluate(id => window.__bzTrangChu3d.diem(id), id); }   // sa bàn nghiêng theo chuột: chờ yên rồi tìm lại điểm
        assert.ok(d, id + ': có chỗ trên mô hình rê chuột tới được (không bị ảnh, nhãn che)');
        const tren = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e && e.tagName; }, [d.x, d.y]);
        assert.ok(tren !== 'IMG' && tren !== 'A', id + ': điểm thử không bị ảnh hay nhãn che (' + tren + ')');
        await p.mouse.move(d.x, d.y); await p.waitForTimeout(300);
        const r = await p.evaluate(() => ({ chon: window.__bzTrangChu3d.chon, tro: getComputedStyle(document.querySelector('.hp-stage')).cursor }));
        assert.ok(r.chon === id && r.tro === 'pointer', id + ': rê chuột thì được chọn, con trỏ bàn tay (' + r.chon + ', ' + r.tro + ')');
        assert.ok(await p.evaluate(id => document.querySelector('.hp-3d-nhan a[data-noi="' + id + '"]').classList.contains('sang'), id), id + ': nhãn sáng lên');
        if (id === 'cang') { await p.mouse.click(d.x, d.y); await p.waitForURL(/BizOn%20Game%203D\.html$/, { timeout: 15000 }); await p.goBack(); await p.waitForFunction(() => window.__bzTrangChu3d && window.__bzTrangChu3d.khung > 10 && document.querySelectorAll('.hp-3d-nhan a').length === 4, null, { timeout: 60000 }); }
      }
      /* rê lên ảnh nhân vật: không chọn gì */
      const anh = await p.$eval('.hp-stage img[src*="anh-tu"]', i => { const r = i.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * .45]; });
      await p.mouse.move(anh[0], anh[1]); await p.waitForTimeout(300);
      assert.equal(await p.evaluate(() => window.__bzTrangChu3d.chon), null, 'rê lên ảnh thầy Tu Phan: không chọn nơi nào');
      assert.deepEqual(errs, [], 'VI: không lỗi JS');
      await ctx.close();
    }
    /* EN và tương phản ở 4 tổ hợp */
    for (const [lang, theme, bang] of [['en', 'light', null], ['vi', 'dark', null], ['vi', 'light', 'dat-set'], ['vi', 'dark', 'dat-set']]) {
      const { ctx, p, errs } = await mo({ lang, theme, bang });
      const tag = lang + ' ' + theme + (bang ? ' Đất sét' : ' Aqua');
      const r = await p.$$eval('.hp-3d-nhan a', as => as.map(a => { const s = getComputedStyle(a); return { id: a.dataset.noi, chu: a.textContent.trim(), mau: s.color, nen: s.backgroundColor }; }));
      for (const n of r) {
        if (lang === 'en') assert.ok(n.chu.includes(CHU.en[n.id]), tag + ': chữ EN «' + n.chu + '»');
        const [a, c] = [lum(n.mau), lum(n.nen)], tl = (Math.max(a, c) + .05) / (Math.min(a, c) + .05);
        assert.ok(tl >= 4.5, tag + ' ' + n.id + ': tương phản nhãn ' + tl.toFixed(2) + ' ≥ 4,5');
      }
      assert.deepEqual(errs, [], tag + ': không lỗi JS');
      await ctx.close();
    }
  } finally { await b.close(); }
  console.log('✓ trang-chu-3d-bam đạt');
})().catch(e => { console.error(e); process.exit(1); });
