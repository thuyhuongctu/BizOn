/* Hộ Chiếu Sầu Riêng – Atlas giao thương (đặc tả 014, PR 1)
 * © 2026 PGS.TS. Phan Anh Tú & NCS. Đỗ Thùy Hương. Bảo lưu mọi quyền.
 *
 * Bản đồ châu Á giản lược, vẽ tuyến từ Cần Thơ tới năm cửa xuất khẩu theo tỷ trọng kênh của vụ đang chơi.
 * Chỉ ĐỌC trạng thái: dùng DurianEngine.eligible và normalizeAlloc, không tính lại luật, không đụng DOM.
 * Dùng chung cho bản lớp học 2D, bản gọn và bản 3D (texture trên «Bàn chia kênh»).
 *
 * Bờ biển vẽ tay ít điểm (khung kinh độ 62–148, vĩ độ −8…44), chỉ để định hướng, không dùng làm bản đồ chính xác.
 */
(function (root) {
  'use strict';

  const W = 430, H = 260, LON0 = 62, LAT0 = 44, K = 5;
  const px = (lon, lat) => [+((lon - LON0) * K).toFixed(1), +((LAT0 - lat) * K).toFixed(1)];

  // Bờ biển giản lược (kinh độ, vĩ độ). Lục địa đi theo chiều kim đồng hồ từ góc trên trái của khung.
  const LAND = [
    [[62, 44], [135.5, 44], [133, 42.8], [131, 42.6], [129.7, 40.8], [129.4, 37], [129.1, 35.2], [126.5, 34.4], [126.2, 36.8], [124.8, 38], [124.4, 39.8],
      [121.5, 40.9], [121.3, 39], [118.9, 39.2], [117.7, 38.8], [119, 37.4], [122.5, 37.3], [120.4, 35.9], [119.4, 34.7], [120.8, 32.2], [121.9, 30.9],
      [121.9, 29.9], [120.6, 27.6], [119.6, 25.6], [118.1, 24.5], [116.5, 23], [114.2, 22.3], [113.3, 22.2], [111.3, 21.5], [110.4, 20.3], [109.8, 21.4],
      [108.4, 21.6], [106.7, 20.6], [105.7, 18.9], [106.5, 17.4], [108.3, 16], [109.2, 13.6], [109.1, 11.6], [107.2, 10.4], [106.6, 9.5], [105, 8.6],
      [104.8, 10.2], [103.2, 10.6], [102.6, 12.2], [100.9, 12.7], [100.3, 13.4], [99.2, 10.3], [99.9, 8.4], [100.4, 7], [102.2, 6.2], [103.4, 4.5],
      [103.6, 2.6], [104.3, 1.4], [103.5, 1.3], [101.3, 2.8], [100.4, 4.2], [100.2, 5.6], [98.3, 8.2], [98.6, 10.5], [98.4, 12.6], [97.7, 16.5], [96, 16.3],
      [94.3, 16], [94.4, 18.8], [93, 20], [92.2, 21.6], [91.8, 22.4], [90.4, 22], [88.6, 21.6], [86.9, 20.6], [85, 19.3], [82.3, 16.6], [80.3, 15.5],
      [80.2, 13], [79.8, 10.3], [78.3, 8.9], [77.5, 8.1], [76.4, 9.6], [75, 12.6], [73.7, 15.8], [72.8, 19], [72.6, 21.4], [70.2, 20.9], [69, 22.4],
      [68.5, 23.6], [67, 24.9], [66.5, 25.4], [64.6, 25.2], [62, 25.1]],
    [[79.9, 9.7], [81.9, 7.5], [81, 5.9], [79.9, 6.9]],                                                   // Sri Lanka
    [[108.6, 19.2], [110.5, 20.1], [111, 19.6], [109.6, 18.2], [108.7, 18.5]],                             // Hải Nam
    [[121, 25.2], [122, 24.9], [121.5, 23.4], [120.8, 21.9], [120.1, 23.1], [120.2, 24.5]],               // Đài Loan
    [[130.2, 33.6], [129.8, 32.6], [130.6, 31.2], [131.9, 32.6], [132.9, 34.3], [135.2, 33.9], [136.9, 34.3], [138.7, 34.6], [140.9, 35.7],
      [140.9, 38.3], [141.9, 39.8], [141.4, 41.4], [140, 40.7], [139.9, 39.2], [139.4, 38.2], [137.2, 36.9], [135.8, 35.6], [133, 35.5], [131, 34.4]], // Nhật Bản
    [[139.9, 42.6], [141.2, 41.8], [143.3, 42], [145.5, 43.3], [144.6, 44], [141.5, 44], [141.2, 43.2]],      // Hokkaido (cắt ở mép khung)
    [[120.6, 18.6], [122.3, 18.4], [121.6, 15.8], [124.2, 13], [121.3, 13.6], [120.6, 14.4], [119.8, 16.3]], // Luzon
    [[122, 11.8], [125.6, 11.2], [126.6, 7.3], [125.4, 5.6], [122.1, 6.9], [123.5, 8.6], [122.9, 10.5]],     // Visayas – Mindanao
    [[109, 1.8], [111.5, 2.7], [114, 4.6], [116.1, 6.9], [117.7, 6.4], [119.2, 5.1], [117.6, 3.6], [118, 1], [116.6, -1.4], [116.4, -3.9],
      [114.5, -3.5], [111, -3.1], [110, -1.6], [109, 0.4]],                                                // Borneo
    [[95.3, 5.6], [97.5, 5.2], [100.4, 2.3], [103.8, -1], [106, -3], [105.8, -5.8], [104.5, -5.9], [102.3, -4], [100.3, -0.8], [98.6, 1.8]], // Sumatra
    [[105.2, -6.8], [106.1, -5.9], [108.6, -6.7], [110.4, -6.9], [112.7, -6.9], [114.4, -7.8], [114.6, -8.7], [111, -8.2], [108, -7.8], [106.4, -7.4]], // Java
    [[119.4, -5.5], [119.6, -3.5], [118.8, -2.6], [119.8, 0], [120.9, 1.3], [124.9, 1.5], [121.4, 0.5], [123.2, -0.9], [121.3, -1.9], [122.8, -4.6],
      [121.4, -4.8], [120.4, -5.6]],                                                                       // Sulawesi
    [[131, -1.3], [134.2, -0.8], [137.9, -1.5], [141, -2.6], [144.5, -3.8], [146, -5], [147.6, -6.3], [148, -8], [138.5, -8], [137.8, -5.3],
      [135, -4.4], [132.9, -4.1], [132.2, -2.8]]                                                           // New Guinea (phần trong khung)
  ];

  // Điểm trên bản đồ. Gốc là Cần Thơ; nội địa không vẽ tuyến (chợ đầu mối TP.HCM nằm ngay cạnh gốc).
  const ORIGIN = { lon: 105.8, lat: 10.0, vi: 'Cần Thơ', en: 'Can Tho' };
  const DEST = {
    BORDER: { lon: 106.8, lat: 21.9, vi: 'Lạng Sơn', en: 'Lang Son', bend: 0.18, lab: [-7, -4, 'end'] },
    CN: { lon: 113.3, lat: 23.1, vi: 'Quảng Châu', en: 'Guangzhou', bend: -0.2, lab: [-4, -9, 'middle'] },
    FROZEN: { lon: 121.5, lat: 31.2, vi: 'Thượng Hải', en: 'Shanghai', bend: -0.22, lab: [7, 4, 'start'] },
    TW: { lon: 120.3, lat: 22.6, vi: 'Cao Hùng', en: 'Kaohsiung', bend: 0.12, lab: [7, 12, 'start'] },
    JP: { lon: 139.7, lat: 35.7, vi: 'Tokyo', en: 'Tokyo', bend: -0.16, lab: [-2, 16, 'middle'] }
  };
  const ASK = [
    { id: 'SG', lon: 103.8, lat: 1.35, vi: 'Singapore', en: 'Singapore', bend: 0.3 },
    { id: 'EU', lon: 62, lat: 12, vi: '← Châu Âu', en: '← Europe', bend: 0.18, edge: true }
  ];

  const T = {
    title: { vi: 'Atlas giao thương: vụ này trái đi đâu?', en: 'Trade atlas: where does the fruit go this season?' },
    desc: { vi: 'Tuyến vàng là kênh vụ này có hàng, nét càng dày tỷ trọng càng lớn. Tuyến nhạt nét đứt là cửa đang khóa. Chấm rỗng là thị trường đang hỏi, chưa mở trong game.', en: 'Gold routes carry fruit this season; thicker means a larger share. Faint dashed routes are locked gates. Hollow dots are markets asking, not open in the game.' },
    go: { vi: 'vụ này', en: 'this season' },
    idle: { vi: 'mở, chưa gửi', en: 'open, nothing sent' },
    ask: { vi: 'đang hỏi, chưa mở trong game', en: 'asking, not open in the game' },
    dom: { vi: 'Nội địa (chợ đầu mối)', en: 'Domestic (wholesale market)' },
    legendGo: { vi: 'vụ này đang đi', en: 'shipping this season' },
    legendLock: { vi: 'cửa khóa', en: 'locked' },
    legendAsk: { vi: 'đang hỏi', en: 'asking' },
    origin: { vi: 'Việt Nam xuất phát', en: 'Vietnam, origin' }
  };
  const REASON = {
    code: { vi: 'Cần mã vùng trồng và mã đóng gói', en: 'Needs a growing-area code and a packing code' },
    suspended: { vi: 'Mã chính ngạch đang tạm dừng vụ này', en: 'The official-trade code is suspended this season' },
    freezer: { vi: 'Cần hầm đông', en: 'Needs a freezing line' },
    test: { vi: 'Cần ít nhất một bậc kiểm nghiệm', en: 'Needs at least one testing level' },
    border: { vi: 'Cửa khẩu đóng vụ này', en: 'The border gate is closed this season' },
    closed: { vi: 'Cửa đóng vụ này do biến cố', en: 'Closed this season by an event' }
  };
  const NEXT = { vi: 'Xin hôm nay thì vụ sau mới kịp.', en: 'Apply today and it opens next season.' };

  const pick = (o, lang) => (lang === 'en' ? o.en : o.vi);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const engine = () => root.DurianEngine || (typeof require === 'function' ? require('./ho-chieu-sau-rieng-engine.js') : null);

  // Lý do một cửa đang khóa ở vụ hiện tại; null nếu cửa mở. eff = hiệu ứng của phương án biến cố đang chọn (closeJP…).
  function lockReason(D, state, chId, eff) {
    const a = state.assets || {}, s = D.seasons[state.n - 1] || {};
    let r = null;
    if (chId === 'CN') r = !(a.area && a.pack) ? 'code' : (state.suspendedUntil >= state.n ? 'suspended' : null);
    else if (chId === 'FROZEN') r = a.freezer ? null : 'freezer';
    else if (chId === 'JP') r = a.test >= 1 ? ((eff && eff.closeJP) ? 'closed' : null) : 'test';
    else if (chId === 'BORDER') r = (s.borderCut || 0) >= 1 ? 'border' : null;
    if (!r) return null;
    const out = { code: r, vi: REASON[r].vi, en: REASON[r].en };
    if (r === 'code' || r === 'freezer' || r === 'test') { out.vi += '. ' + NEXT.vi; out.en += '. ' + NEXT.en; }
    return out;
  }

  // Trạng thái từng tuyến: go (có hàng), idle (mở, 0 %), lock (khóa). Tỷ trọng chuẩn hóa như engine trên các cửa đang mở.
  function atlasState(D, state, alloc, eff) {
    const E = engine();
    const ok = D.channels.filter(c => !lockReason(D, state, c.id, eff) && (!E || E.eligible(D, state, c))).map(c => c.id);
    const raw = {}; ok.forEach(id => { raw[id] = (alloc || {})[id]; });
    const share = E ? E.normalizeAlloc(raw, ok) : raw;
    const routes = D.channels.filter(c => c.id !== 'DOM').map(c => {
      const reason = lockReason(D, state, c.id, eff) || (ok.includes(c.id) ? null : { code: 'closed', vi: REASON.closed.vi, en: REASON.closed.en });
      const sh = reason ? 0 : (share[c.id] || 0);
      return { id: c.id, status: reason ? 'lock' : (sh > 1e-9 ? 'go' : 'idle'), share: sh, reason, width: +(1.5 + 8 * sh).toFixed(2) };
    });
    return { routes, dom: share.DOM || 0, ask: ASK.map(a => ({ id: a.id, status: 'ask' })) };
  }

  function curve(from, to, bend) {
    const [x1, y1] = px(from.lon, from.lat), [x2, y2] = px(to.lon, to.lat);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1;
    const cx = +(mx - dy * bend).toFixed(1), cy = +(my + dx * bend).toFixed(1);
    return { d: `M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`, x: x2, y: y2 };
  }

  const pct = x => Math.round(x * 100) + ' %';

  function routeTitle(D, r, lang) {
    const ch = D.channels.find(c => c.id === r.id), name = ch ? pick(ch, lang) : r.id;
    if (r.status === 'lock') return name + ': 🔒 ' + pick(r.reason, lang);
    if (r.status === 'go') return name + ': ' + pick(T.go, lang) + ' ' + pct(r.share);
    return name + ': ' + pick(T.idle, lang);
  }

  // Chuỗi SVG tự đứng được (không CSS ngoài). opts.compact: bỏ nhãn tên thành phố (dùng cho texture 3D nhỏ).
  function atlasSvg(D, st, lang, opts) {
    const o = opts || {};
    const land = LAND.map(poly => '<path d="M' + poly.map(p => px(p[0], p[1]).join(' ')).join(' L') + 'Z"/>').join('');
    const [ox, oy] = px(ORIGIN.lon, ORIGIN.lat);
    const lines = [], dots = [];
    ASK.forEach(a => {
      const c = curve(ORIGIN, a, a.bend);
      lines.push(`<path class="ask" d="${c.d}" fill="none" stroke="#2F6F73" stroke-width="1.4" stroke-dasharray="1.5 4" stroke-linecap="round" opacity=".75"><title>${esc(pick(a, lang).replace('← ', '') + ': ' + pick(T.ask, lang))}</title></path>`);
      if (!a.edge) dots.push(`<circle cx="${c.x}" cy="${c.y}" r="4" fill="#F6EFE3" stroke="#2F6F73" stroke-width="1.4"/>`);
      if (!o.compact) dots.push(`<text x="${a.edge ? 3 : c.x + 6}" y="${a.edge ? c.y - 5 : c.y + 4}" class="lb">${esc(pick(a, lang))}</text>`);
    });
    st.routes.forEach(r => {
      const dst = DEST[r.id]; if (!dst) return;
      const c = curve(ORIGIN, dst, dst.bend), title = `<title>${esc(routeTitle(D, r, lang))}</title>`;
      if (r.status === 'go') lines.push(`<path data-ch="${r.id}" data-st="go" d="${c.d}" fill="none" stroke="#E0A21B" stroke-width="${r.width}" stroke-linecap="round">${title}</path>`);
      else if (r.status === 'lock') lines.push(`<path data-ch="${r.id}" data-st="lock" d="${c.d}" fill="none" stroke="#7A7268" stroke-width="1.4" stroke-dasharray="5 4" opacity=".55">${title}</path>`);
      else lines.push(`<path data-ch="${r.id}" data-st="idle" d="${c.d}" fill="none" stroke="#2F6F73" stroke-width="1.4" opacity=".6">${title}</path>`);
      dots.push(`<circle cx="${c.x}" cy="${c.y}" r="${r.status === 'go' ? 4.5 : 3.5}" fill="${r.status === 'go' ? '#E0A21B' : r.status === 'lock' ? '#B9B0A4' : '#2F6F73'}" stroke="#3D2A22" stroke-width=".8"/>`);
      if (!o.compact) dots.push(`<text x="${c.x + dst.lab[0]}" y="${c.y + dst.lab[1]}" text-anchor="${dst.lab[2]}" class="lb">${esc(pick(dst, lang))}</text>`);
    });
    const title = pick(T.title, lang), desc = pick(T.desc, lang);
    return `<svg class="durian-atlas-svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="atlas-t atlas-d" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">`
      + `<title id="atlas-t">${esc(title)}</title><desc id="atlas-d">${esc(desc)}</desc>`
      + `<style>.lb{font:600 12px system-ui,-apple-system,"Segoe UI",sans-serif;fill:#3D2A22;paint-order:stroke;stroke:#F6EFE3;stroke-width:3px}</style>`
      + `<rect width="${W}" height="${H}" fill="#CFE6E3"/>`
      + `<g fill="#EADBC0" stroke="#C9B48F" stroke-width=".8" stroke-linejoin="round">${land}</g>`
      + lines.join('') + dots.join('')
      + `<circle cx="${ox}" cy="${oy}" r="5.5" fill="#2E8B57" stroke="#fff" stroke-width="1.6"/>`
      + (o.compact ? '' : `<text x="${ox - 8}" y="${oy + 17}" class="lb" text-anchor="end">${esc(pick(ORIGIN, lang))}</text>`)
      + `</svg>`;
  }

  // Khối HTML đầy đủ: bản đồ + chú giải + danh sách tuyến (chữ HTML để đọc rõ trên điện thoại).
  function atlasHtml(D, state, alloc, eff, lang) {
    const st = atlasState(D, state, alloc, eff);
    const items = st.routes.map(r => {
      const ch = D.channels.find(c => c.id === r.id);
      const tag = r.status === 'go' ? `<b>${pct(r.share)}</b>` : r.status === 'lock' ? '🔒 ' + esc(pick(r.reason, lang)) : esc(pick(T.idle, lang));
      return `<li data-ch="${r.id}" data-st="${r.status}"><span class="sw sw-${r.status}" aria-hidden="true"></span><span class="nm">${esc(ch.emoji || '')} ${esc(pick(ch, lang))}</span><span class="vl">${tag}</span></li>`;
    }).join('');
    const dom = `<li data-ch="DOM" data-st="${st.dom > 1e-9 ? 'go' : 'idle'}"><span class="sw sw-dom" aria-hidden="true"></span><span class="nm">🏪 ${esc(pick(T.dom, lang))}</span><span class="vl"><b>${pct(st.dom)}</b></span></li>`;
    const leg = `<p class="durian-atlas-leg"><span><i class="sw sw-origin"></i>${esc(pick(T.origin, lang))}</span><span><i class="sw sw-go"></i>${esc(pick(T.legendGo, lang))}</span><span><i class="sw sw-lock"></i>${esc(pick(T.legendLock, lang))}</span><span><i class="sw sw-ask"></i>${esc(pick(T.legendAsk, lang))}</span></p>`;
    return `<figure class="durian-atlas" data-dom="${Math.round(st.dom * 100)}">${atlasSvg(D, st, lang)}<figcaption>${leg}<ul class="durian-atlas-list">${items}${dom}</ul></figcaption></figure>`;
  }

  // CSS dùng chung (chèn một lần vào <head>), để ba bản giao diện không phải sửa tệp CSS riêng.
  const CSS = '.durian-atlas{margin:0 0 12px;max-width:100%}.durian-atlas-svg{display:block;width:100%;height:auto;border-radius:12px;border:1px solid #C9B48F}'
    + '.durian-atlas figcaption{font-size:13px;line-height:1.45;margin-top:6px}.durian-atlas-leg{display:flex;flex-wrap:wrap;gap:4px 12px;margin:0 0 6px}'
    + '.durian-atlas-leg span{display:inline-flex;align-items:center;gap:5px}.durian-atlas .sw{display:inline-block;width:18px;height:0;border-top:3px solid #2F6F73;flex:none}'
    + '.durian-atlas .sw-go{border-top:5px solid #E0A21B}.durian-atlas .sw-lock{border-top:2px dashed #7A7268}.durian-atlas .sw-ask{border-top:2px dotted #2F6F73}'
    + '.durian-atlas .sw-dom{width:10px;height:10px;border:0;border-radius:3px;background:#C9B48F}.durian-atlas .sw-origin{width:10px;height:10px;border:0;border-radius:50%;background:#2E8B57}'
    + '.durian-atlas-list{list-style:none;margin:0;padding:0;display:grid;gap:2px}.durian-atlas-list li{display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:6px;align-items:center;min-width:0}'
    + '.durian-atlas-list .nm{overflow-wrap:anywhere}.durian-atlas-list .vl{text-align:right;overflow-wrap:anywhere;max-width:14em}.durian-atlas-list li[data-st=lock]{opacity:.85}.durian-atlas-list li[data-st=lock] .vl{grid-column:2/4;text-align:left;max-width:none;font-size:12px;margin-top:-2px}';
  function injectCss(doc) {
    const d = doc || (typeof document !== 'undefined' ? document : null);
    if (!d || d.getElementById('durian-atlas-css')) return;
    const st = d.createElement('style'); st.id = 'durian-atlas-css'; st.textContent = CSS; (d.head || d.documentElement).appendChild(st);
  }

  const api = { lockReason, atlasState, atlasSvg, atlasHtml, injectCss, DEST, ASK, ORIGIN, px, W, H };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DurianAtlas = api;
})(typeof window !== 'undefined' ? window : globalThis);
