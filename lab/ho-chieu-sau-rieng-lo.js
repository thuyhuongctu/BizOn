/* Hộ Chiếu Sầu Riêng – Gửi theo 3 lô (đặc tả 014, PR 2)
 * © 2026 PGS.TS. Phan Anh Tú & NCS. Đỗ Thùy Hương. Bảo lưu mọi quyền.
 *
 * Đổi cách NHẬP quyết định chia kênh, không đổi engine: sản lượng vụ chia thành 3 lô bằng nhau,
 * mỗi lô gửi vào một cửa đang mở (hoặc để trống thì về chợ nội địa). Ba lô quy thành `alloc`
 * với bội số 1/3 (giá trị 100·k/3) trước khi gọi DurianEngine. Lô chỉ là trạng thái giao diện,
 * không ghi vào ván lưu: luôn dựng lại được từ `alloc`.
 *
 * Dùng chung cho bản lớp học 2D, bản gọn và bản 3D. Hàm thuần, không đụng DOM (trừ injectCss).
 */
(function (root) {
  'use strict';

  const N = 3, EPS = 1e-6, MODE_KEY = 'durian_mode';
  const ids = D => D.channels.map(c => c.id);
  const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
  const pick = (o, lang) => (lang === 'en' ? o.en : o.vi);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const engine = () => root.DurianEngine || (typeof require === 'function' ? require('./ho-chieu-sau-rieng-engine.js') : null);
  const atlas = () => root.DurianAtlas || (typeof require === 'function' ? require('./ho-chieu-sau-rieng-atlas.js') : null);

  // Cửa đang mở vụ này: engine cho phép và không bị biến cố đang chọn đóng (closeJP…). Luôn có DOM.
  function openIds(D, state, eff) {
    const E = engine(), A = atlas();
    return D.channels.filter(c => c.id === 'DOM' || ((!E || E.eligible(D, state, c)) && !(A && A.lockReason(D, state, c.id, eff)))).map(c => c.id);
  }

  // lots = [kênh|null, kênh|null, kênh|null] → alloc trên mọi kênh (tổng 100). Lô trống hoặc gửi vào cửa khóa → DOM.
  function lotsToAlloc(D, lots, open) {
    const out = {}; ids(D).forEach(id => { out[id] = 0; });
    let dom = 0;
    for (let i = 0; i < N; i++) {
      const id = lots && lots[i];
      if (id && id !== 'DOM' && (!open || open.includes(id)) && id in out) out[id] += 100 / N; else dom += 100 / N;
    }
    out.DOM = dom;
    return out;
  }

  // alloc → lots (theo thứ tự kênh, lô trống ở cuối); null nếu tỷ trọng không phải bội số 1/3.
  function allocToLots(D, alloc) {
    const list = ids(D), raw = list.map(id => Math.max(0, Number((alloc || {})[id]) || 0)), sum = raw.reduce((x, y) => x + y, 0);
    if (sum <= 0) return [null, null, null];
    const lots = [];
    for (let i = 0; i < list.length; i++) {
      const k = raw[i] / sum * N, kr = Math.round(k);
      if (Math.abs(k - kr) > EPS) return null;
      if (list[i] !== 'DOM') for (let j = 0; j < kr; j++) lots.push(list[i]);
    }
    while (lots.length < N) lots.push(null);
    return lots.length === N ? lots : null;
  }

  // Quy tròn một alloc lẻ về 3 lô (phần dư lớn nhất), chỉ trên các cửa đang mở. Dùng khi đội tự chọn quy tròn.
  function roundToLots(D, alloc, open) {
    const list = (open || ids(D)).slice(), raw = list.map(id => Math.max(0, Number((alloc || {})[id]) || 0)), sum = raw.reduce((x, y) => x + y, 0);
    if (sum <= 0) return [null, null, null];
    const exact = raw.map(v => v / sum * N), cnt = exact.map(Math.floor);
    let left = N - cnt.reduce((x, y) => x + y, 0);
    exact.map((v, i) => [v - cnt[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).forEach(([, i]) => { if (left > 0) { cnt[i]++; left--; } });
    const lots = [];
    list.forEach((id, i) => { if (id !== 'DOM') for (let j = 0; j < cnt[i]; j++) lots.push(id); });
    while (lots.length < N) lots.push(null);
    return lots.slice(0, N);
  }

  const sig = lots => (lots || []).map(x => x || '').slice().sort().join('|');
  // Giữ thứ tự gửi của lần trước nếu cùng một bộ lô; khác thì lấy bộ mới.
  function reconcile(prev, lots) { return prev && lots && prev.length === N && sig(prev) === sig(lots) ? prev.slice() : (lots ? lots.slice() : null); }

  // Lô nằm ở cửa vừa khóa (biến cố, tạm dừng mã) trả về chợ. returned = các cửa có lô bị trả.
  function sanitize(lots, open) {
    const returned = [];
    const out = lots.map(id => { if (id && id !== 'DOM' && !open.includes(id)) { returned.push(id); return null; } return id || null; });
    return { lots: out, returned };
  }

  // Gửi lô kế tiếp (ô trống đầu tiên) vào cửa id. Không còn ô trống thì giữ nguyên.
  function send(lots, id) {
    const out = lots.slice(), i = out.indexOf(null);
    if (i >= 0 && id && id !== 'DOM') out[i] = id;
    return out;
  }
  // Rút lô vừa gửi: lô có chỉ số lớn nhất đang có hàng trở về chợ.
  function undo(lots) {
    const out = lots.slice();
    for (let i = N - 1; i >= 0; i--) if (out[i]) { const id = out[i]; out[i] = null; return { lots: out, id }; }
    return { lots: out, id: null };
  }

  // Các dòng nhật ký CHANGE_ALLOC_<kênh> cho một lần đổi (giống thanh trượt), số làm tròn 2 chữ số.
  function allocDiff(D, before, after) {
    return ids(D).map(id => [id, r2(Number((before || {})[id]) || 0), r2(Number((after || {})[id]) || 0)]).filter(x => x[1] !== x[2]);
  }

  // Tấn mỗi lô và phần vượt hạn mức về nội địa, đọc từ engine ở chế độ kỳ vọng (không rút ngẫu nhiên).
  function lotTons(D, state, decision) {
    const E = engine();
    if (!E || !state || state.n > D.seasons.length) return { each: 0, sellable: 0, over: [], caps: {} };
    const next = E.playSeason(D, state, decision, { expected: true });
    const r = next.history[next.history.length - 1], share = r.decision.alloc || {};
    const over = r.byChannel.filter(b => b.id !== 'DOM').map(b => ({ id: b.id, t: r1(r.sellable * (share[b.id] || 0) - b.qty), cap: b.cap }))
      .filter(x => x.t >= 0.1);
    // Hạn mức thật vụ này, theo đúng cách engine tính: tiểu ngạch giảm theo borderCut, biến cố có thể nới (capBoost)
    const sz = D.seasons[state.n - 1] || {}, ev = E.eventFor(D, state), opt = ev ? (ev.options[decision.option] || ev.options[0]) : null, eff = (opt && opt.eff) || {};
    const caps = {}; D.channels.forEach(ch => { let cap = ch.cap; if (cap !== null && ch.id === 'BORDER') cap *= 1 - (sz.borderCut || 0); if (cap !== null && eff.capBoost && eff.capBoost[ch.id]) cap += eff.capBoost[ch.id]; caps[ch.id] = cap === null ? null : r1(cap); });
    return { each: r1(r.sellable / N), sellable: r1(r.sellable), over, caps };
  }

  // Chế độ nhập theo máy: 'lo' (mặc định) hoặc 'chitiet'. Không ghi vào ván lưu.
  function getMode(store) {
    try { const s = store || root.localStorage; const v = s && s.getItem(MODE_KEY); return v === 'chitiet' ? 'chitiet' : 'lo'; } catch (e) { return 'lo'; }
  }
  function setMode(m, store) {
    try { const s = store || root.localStorage; if (s) s.setItem(MODE_KEY, m === 'chitiet' ? 'chitiet' : 'lo'); } catch (e) { /* trình duyệt chặn lưu: vẫn chơi được */ }
  }

  // Mọi thứ giao diện cần để vẽ khối lô. prev = lots lần vẽ trước (giữ thứ tự gửi).
  // Trả về null nếu alloc đang lẻ (giao diện phải ở chế độ «Chia chi tiết»).
  function view(D, state, decision, eff, prev) {
    const A = atlas(), open = openIds(D, state, eff);
    const fromAlloc = allocToLots(D, decision.alloc);
    if (!fromAlloc) return null;
    const s = sanitize(reconcile(prev, fromAlloc), open);
    const alloc = lotsToAlloc(D, s.lots, open);
    const tons = lotTons(D, state, Object.assign({}, decision, { alloc }));
    const count = id => s.lots.filter(x => x === id).length;
    const gates = D.channels.filter(c => c.id !== 'DOM').map(c => {
      const reason = open.includes(c.id) ? null : ((A && A.lockReason(D, state, c.id, eff)) || { code: 'closed', vi: 'Cửa đóng vụ này', en: 'Closed this season' });
      return { id: c.id, emoji: c.emoji || '', vi: c.vi, en: c.en, cap: c.id in tons.caps ? tons.caps[c.id] : c.cap, open: !reason, reason, count: count(c.id) };
    });
    return { lots: s.lots, returned: s.returned, alloc, open, tons, gates, full: s.lots.indexOf(null) < 0, empty: s.lots.every(x => !x) };
  }

  const T = {
    title: { vi: 'Gửi theo 3 lô', en: 'Ship in 3 lots' },
    how: { vi: 'Sản lượng vụ chia 3 lô bằng nhau. Chạm một cửa đang mở để gửi lô kế tiếp; nhiều lô vào cùng một cửa cũng được. Lô để trống thì về chợ nội địa.', en: 'This season\'s output splits into 3 equal lots. Tap an open gate to ship the next lot; several lots can go to the same gate. Empty lots go to the domestic market.' },
    lot: { vi: 'Lô', en: 'Lot' },
    market: { vi: 'Chợ nội địa (để trống)', en: 'Domestic market (empty)' },
    send: { vi: 'Gửi lô', en: 'Ship lot' },
    undo: { vi: 'Rút lô vừa gửi', en: 'Recall last lot' },
    detail: { vi: 'Chia chi tiết', en: 'Detailed split' },
    detailHint: { vi: 'thanh trượt 6 kênh như cũ', en: 'the old 6-channel sliders' },
    lots: { vi: 'Gửi theo 3 lô', en: 'Ship in 3 lots' },
    full: { vi: 'Đã gửi đủ 3 lô. Rút lô vừa gửi để đổi.', en: 'All 3 lots shipped. Recall the last lot to change.' },
    over: { vi: 'vượt hạn mức, phần vượt về nội địa', en: 'over the cap; the excess goes domestic' },
    returned: { vi: 'Cửa vừa đóng vụ này, lô đã gửi vào đó trả về chợ:', en: 'Gate closed this season; lots sent there returned to the market:' },
    cap: { vi: 'tối đa', en: 'max' },
    t: { vi: 't', en: 't' }
  };
  const num = (x, lang) => (lang === 'en' ? String(x) : String(x).replace('.', ','));

  // Khối HTML cho bản 2D và bản gọn. Sự kiện gắn qua data-lot-send / data-lot-undo / data-lot-mode
  // (bản gọn bắt sự kiện chung qua data-act="lot-…" và data-v).
  function lotsHtml(D, v, lang, opts) {
    const o = opts || {}, name = id => { const g = v.gates.find(x => x.id === id); return g ? `${esc(g.emoji)} ${esc(pick(g, lang))}` : ''; };
    const slots = v.lots.map((id, i) => `<li class="durian-lot ${id ? 'sent' : 'empty'}" data-lot="${i + 1}" data-to="${id || 'DOM'}"><span class="no">${esc(pick(T.lot, lang))} ${i + 1}</span><span class="tn">${num(v.tons.each, lang)} ${T.t[lang === 'en' ? 'en' : 'vi']}</span><span class="to">→ ${id ? name(id) : '🏪 ' + esc(pick(T.market, lang))}</span></li>`).join('');
    const gates = v.gates.map(g => {
      const capTxt = g.cap == null ? '' : ` · ${esc(pick(T.cap, lang))} ${num(g.cap, lang)} t`;
      if (!g.open) return `<button type="button" class="durian-gate lock" disabled data-gate="${g.id}"><span>${esc(g.emoji)} ${esc(pick(g, lang))}</span><small>🔒 ${esc(pick(g.reason, lang))}</small></button>`;
      return `<button type="button" class="durian-gate" data-lot-send="${g.id}" data-act="lot-send" data-v="${g.id}" ${v.full ? 'disabled' : ''} aria-label="${esc(pick(T.send, lang))} → ${esc(pick(g, lang))}"><span>${esc(g.emoji)} ${esc(pick(g, lang))}${g.count ? ` <b class="cnt">×${g.count}</b>` : ''}</span><small>${esc(pick(T.send, lang))}${capTxt}</small></button>`;
    }).join('');
    const over = v.tons.over.map(x => `<p class="durian-lot-warn" data-over="${x.id}">⚠ ${name(x.id)}: ${num(x.t, lang)} t ${esc(pick(T.over, lang))}</p>`).join('');
    const ret = v.returned.length ? `<p class="durian-lot-note" role="status">${esc(pick(T.returned, lang))} ${v.returned.map(name).join(', ')}</p>` : '';
    return `<section class="durian-lots" aria-label="${esc(pick(T.title, lang))}">`
      + `<div class="durian-lots-hd"><h3>📦 ${esc(pick(T.title, lang))}</h3>${o.noToggle ? '' : `<button type="button" class="durian-lot-mode" data-lot-mode="chitiet" data-act="lot-mode" data-v="chitiet">${esc(pick(T.detail, lang))}<small> · ${esc(pick(T.detailHint, lang))}</small></button>`}</div>`
      + `<p class="durian-lots-how">${esc(pick(T.how, lang))}</p>${ret}`
      + `<ol class="durian-lot-row">${slots}</ol>`
      + `<div class="durian-gates">${gates}</div>`
      + (v.full ? `<p class="durian-lot-note">${esc(pick(T.full, lang))}</p>` : '')
      + over
      + `<p><button type="button" class="durian-lot-undo" data-lot-undo data-act="lot-undo" ${v.empty ? 'disabled' : ''}>↩ ${esc(pick(T.undo, lang))}</button></p>`
      + `</section>`;
  }

  // Nút quay lại 3 lô, đặt trên thanh trượt ở chế độ chi tiết.
  function backHtml(lang) {
    return `<p class="durian-lot-back"><button type="button" class="durian-lot-mode" data-lot-mode="lo" data-act="lot-mode" data-v="lo">📦 ${esc(pick(T.lots, lang))}</button></p>`;
  }

  const CSS = '.durian-lots{border:1px solid #C9B48F;border-radius:12px;padding:10px;margin:0 0 12px;background:#FFFBF2}'
    + '.durian-lots-hd{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;justify-content:space-between}.durian-lots-hd h3{margin:0;font-size:16px}'
    + '.durian-lots-how{font-size:13px;line-height:1.45;margin:6px 0}.durian-lot-row{list-style:none;margin:0 0 8px;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}'
    + '.durian-lot{border:1px dashed #B9A684;border-radius:10px;padding:6px;display:flex;flex-direction:column;gap:2px;min-width:0;font-size:12.5px;overflow-wrap:anywhere}'
    + '.durian-lot.sent{border:2px solid #E0A21B;background:#FFF3D6}.durian-lot .no{font-weight:800}.durian-lot .tn{font-variant-numeric:tabular-nums}'
    + '.durian-gates{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px}'
    + '.durian-gate,.durian-lot-undo,.durian-lot-mode{min-height:44px;border-radius:10px;border:1px solid #B9A684;background:#fff;color:#3D2A22;font:inherit;cursor:pointer;padding:6px 10px;text-align:left}'
    + '.durian-gate{display:flex;flex-direction:column;gap:2px;min-width:0;overflow-wrap:anywhere}.durian-gate small{font-size:12px;color:#5A4A3E}.durian-gate .cnt{color:#9A6A00}'
    + '.durian-gate:not(:disabled):hover,.durian-lot-undo:not(:disabled):hover,.durian-lot-mode:hover{background:#FFF3D6}.durian-gate.lock{background:#F4EFE6;cursor:not-allowed}'
    + '.durian-gate:disabled,.durian-lot-undo:disabled{opacity:.7;cursor:not-allowed}.durian-lot-mode small{font-size:12px;color:#5A4A3E}'
    + '.durian-lot-warn{color:#B4341B;font-size:13px;margin:6px 0 0}.durian-lot-note{font-size:13px;margin:6px 0 0}.durian-lot-back{margin:0 0 8px}'
    + '@media (max-width:420px){.durian-lot-row{grid-template-columns:1fr}.durian-gates{grid-template-columns:1fr}}';
  function injectCss(doc) {
    const d = doc || (typeof document !== 'undefined' ? document : null);
    if (!d || d.getElementById('durian-lots-css')) return;
    const st = d.createElement('style'); st.id = 'durian-lots-css'; st.textContent = CSS; (d.head || d.documentElement).appendChild(st);
  }

  const api = { N, MODE_KEY, openIds, lotsToAlloc, allocToLots, roundToLots, reconcile, sanitize, send, undo, allocDiff, lotTons, getMode, setMode, view, lotsHtml, backHtml, injectCss, T };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DurianLots = api;
})(typeof window !== 'undefined' ? window : globalThis);
