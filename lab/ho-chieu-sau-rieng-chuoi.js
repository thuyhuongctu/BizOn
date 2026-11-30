/* Hộ Chiếu Sầu Riêng – kể chuyện chuỗi cung ứng (đặc tả 016)
 * © 2026 PGS.TS. Phan Anh Tú & NCS. Đỗ Thùy Hương. Bảo lưu mọi quyền.
 *
 * PR 1: dải hành trình (Vườn → Thương lái → Đóng gói → Cấp đông → Giấy tờ → Ra cửa → các cửa → Khách cuối)
 * và câu «Ai ăn trái của bạn» theo kênh, kèm phương thức thâm nhập của từng kênh.
 * Chỉ ĐỌC kết quả vụ engine đã trả về (history[i]); không đổi luật, điểm hay ván lưu.
 * Dùng chung cho bản lớp học 2D, bản gọn và bản 3D. Hàm thuần, không đụng DOM (trừ injectCss).
 */
(function (root) {
  'use strict';

  const MIN_T = 0.5;   // cùng ngưỡng với engine: kênh dưới 0,5 t coi như không đi
  const EXPORT_DOCS = ['CN', 'FROZEN', 'TW', 'JP'];   // kênh có hợp đồng ngoại, kiểm dịch, C/O; tiểu ngạch thì không
  const pick = (o, lang) => (lang === 'en' ? o.en : o.vi);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const nf = (x, lang) => (Math.round(x * 10) / 10).toLocaleString(lang === 'en' ? 'en-US' : 'vi-VN', { maximumFractionDigits: 1 });

  // Các khâu của dải hành trình. Cửa xuất nằm giữa «Ra cửa» và «Khách cuối», theo thứ tự kênh của dữ liệu.
  const STAGES = [
    { id: 'farm', icon: '🌳', vi: 'Vườn', en: 'Orchard' },
    { id: 'trader', icon: '🛶', vi: 'Thương lái', en: 'Traders' },
    { id: 'pack', icon: '📦', vi: 'Đóng gói', en: 'Packing' },
    { id: 'freeze', icon: '❄️', vi: 'Cấp đông', en: 'Freezing' },
    { id: 'docs', icon: '📑', vi: 'Giấy tờ', en: 'Paperwork' },
    { id: 'exit', icon: '🚚', vi: 'Ra cửa', en: 'Out the gate' },
    { id: 'gates', gates: true },
    { id: 'eater', icon: '🍽️', vi: 'Khách cuối', en: 'End buyer' }
  ];

  // Người ăn cuối chuỗi theo kênh và tình trạng. {q} = số tấn.
  const EAT = {
    CN: { ok: { vi: '{q} t tới tay người mua ở các đô thị Trung Quốc (sạp trái cây, sàn thương mại điện tử), qua nhà nhập chính ngạch.', en: '{q} t reach buyers in Chinese cities (fruit stalls, e-commerce) through an official importer.' },
      blocked: { vi: '{q} t chính ngạch bị chặn tại cửa: quay về bán trong nước như hàng loại, người mua Trung Quốc không nhận được.', en: '{q} t of the official lot are blocked at the border: they come back and sell at home as rejects, never reaching Chinese buyers.' } },
    BORDER: { ok: { vi: '{q} t qua tiểu ngạch: thương lái biên giới bán lại cho đầu mối Trung Quốc, không có nhà nhập chính thức; người ăn không biết trái từ Việt Nam.', en: '{q} t go through border trade: border traders resell to Chinese wholesalers with no official importer; the eater never knows the fruit is Vietnamese.' } },
    FROZEN: { ok: { vi: '{q} t đông lạnh vào kho lạnh, rồi thành kem, bánh và hàng siêu thị đông lạnh.', en: '{q} t of frozen fruit go into cold storage, then into ice cream, pastry and frozen-food aisles.' } },
    TW: { ok: { vi: '{q} t tới siêu thị Đài Loan, đứng cạnh sầu riêng Thái Lan trên cùng một kệ.', en: '{q} t reach Taiwanese supermarkets, side by side with Thai durian on the same shelf.' } },
    JP: { ok: { vi: '{q} t tới quầy trái cây cao cấp ở Nhật Bản, nơi giá cao nhất trong các kênh.', en: '{q} t reach premium fruit counters in Japan, the highest price of any channel.' },
      destroyed: { vi: '{q} t lô Nhật bị tiêu hủy tại cửa vì dư lượng: không ai ăn số trái này.', en: '{q} t of the Japan lot are destroyed at the border for residues: nobody eats this fruit.' } },
    DOM: { ok: { vi: '{q} t ở lại trong nước: chợ đầu mối TP.HCM rồi sạp chợ, cửa hàng trái cây các tỉnh.', en: '{q} t stay at home: the HCMC wholesale market, then market stalls and fruit shops in the provinces.' } }
  };
  const T = {
    title: { vi: 'Hành trình của trái vụ này', en: 'This season\'s fruit journey' },
    eaters: { vi: 'Ai ăn trái của bạn?', en: 'Who eats your fruit?' },
    most: { vi: 'Phần lớn ({p}%):', en: 'Most of it ({p}%):' },
    rest: { vi: 'Phần còn lại:', en: 'The rest:' },
    none: { vi: 'Vụ này không có trái nào ra chợ.', en: 'No fruit went to market this season.' },
    mode: { vi: 'Phương thức thâm nhập', en: 'Entry mode' },
    why: { vi: 'Vì sao trái tươi không đi bằng cấp phép, nhượng quyền, liên doanh hay FDI?', en: 'Why doesn\'t fresh fruit go abroad by licensing, franchising, joint venture or FDI?' },
    off: { vi: 'không đi qua', en: 'not used' },
    blocked: { vi: 'bị chặn', en: 'blocked' },
    destroyed: { vi: 'bị tiêu hủy', en: 'destroyed' }
  };
  const ENTRY_NOTE = {
    vi: 'Trái sầu riêng tươi là hàng mau hỏng và chưa có thương hiệu hay công nghệ riêng để <b>cấp phép</b> (licensing) hay <b>nhượng quyền</b> (franchising). '
      + 'Còn <b>liên doanh</b> hay <b>đầu tư trực tiếp (FDI)</b> lập vườn ở nước nhập thì không hợp: cây cần đất và khí hậu miền Tây, 4–5 năm mới cho trái. '
      + 'Vì vậy doanh nghiệp trái tươi ra nước ngoài bằng <b>xuất khẩu</b>: gián tiếp qua thương lái (tiểu ngạch), trực tiếp chính ngạch, hoặc nâng cấp qua chế biến (đông lạnh). '
      + 'Các con đường kia chỉ mở ra về sau, khi có thương hiệu để cấp phép tên vùng, nhượng quyền cửa hàng, hay khi đầu tư kho lạnh, nhà máy chế biến ở nước nhập.',
    en: 'Fresh durian is perishable and carries no brand or proprietary technology to <b>license</b> or <b>franchise</b>. '
      + 'A <b>joint venture</b> or <b>FDI</b> orchard in the importing country does not fit either: the trees need Mekong Delta soil and climate and take 4–5 years to bear fruit. '
      + 'So fresh-fruit firms go abroad by <b>exporting</b>: indirectly through traders (border trade), directly through official channels, or by upgrading through processing (frozen). '
      + 'The other routes open up only later, with a brand to license a regional name or franchise shops, or with investment in cold stores and processing plants abroad.'
  };

  const roleOf = (D, roleId) => (D.roles && D.roles[roleId]) || {};
  const qtyOf = (r, id) => { const b = (r.byChannel || []).find(c => c.id === id); return b ? b.qty || 0 : 0; };
  const statusOf = (r, id) => { const b = (r.byChannel || []).find(c => c.id === id); return b ? b.status || 'ok' : 'ok'; };

  // Khâu nào lô vụ này có đi qua. Trả { farm, trader, pack, freeze, docs, exit, eater, gates: {kênh: 'ok'|'blocked'|'destroyed'|'off'} }.
  function taken(D, r, roleId) {
    const role = roleOf(D, roleId), linked = r.decision && r.decision.linked != null ? r.decision.linked : 0;
    const gates = {}, used = id => qtyOf(r, id) >= MIN_T;
    D.channels.forEach(ch => { gates[ch.id] = used(ch.id) ? statusOf(r, ch.id) : 'off'; });
    const any = D.channels.some(ch => used(ch.id));
    return {
      farm: true,
      trader: !role.ownFarm && linked < 0.999,   // tự trồng (HTX) hay mua thẳng vườn có mã thì không qua thương lái
      pack: any,
      freeze: used('FROZEN'),
      docs: EXPORT_DOCS.some(used),
      exit: any,
      eater: D.channels.some(ch => used(ch.id) && gates[ch.id] !== 'destroyed' && gates[ch.id] !== 'blocked'),
      gates
    };
  }

  // Câu «Ai ăn»: kênh lớn nhất trước, rồi các kênh còn lại. Mỗi dòng { id, qty, status, text, mode }.
  function eaters(D, r, lang) {
    const list = (r.byChannel || []).filter(c => (c.qty || 0) >= MIN_T).slice().sort((a, b) => b.qty - a.qty);
    const tot = list.reduce((s, c) => s + c.qty, 0) || 1;
    return list.map(c => {
      const e = EAT[c.id] || {}, txt = e[c.status] || e.ok || { vi: '{q} t', en: '{q} t' };
      const ch = D.channels.find(x => x.id === c.id) || {}, m = D.entryModes && D.entryModes[ch.entryMode];
      return { id: c.id, qty: c.qty, share: c.qty / tot, status: c.status || 'ok', text: pick(txt, lang).split('{q}').join(nf(c.qty, lang)), mode: m ? pick(m, lang) : '' };
    });
  }

  const entryNote = lang => pick(ENTRY_NOTE, lang);

  // Dải hành trình (HTML). Khâu sáng = có đi; mờ = không; cửa bị chặn/hủy viền đỏ.
  function stripHtml(D, r, roleId, lang) {
    const tk = taken(D, r, roleId);
    const li = (id, icon, label, st, extra) => `<li class="dc-st dc-${st}" data-stage="${id}" data-on="${st === 'on' || st === 'ok' ? 1 : 0}"${extra || ''}><span class="dc-ic" aria-hidden="true">${icon}</span><span class="dc-lb">${esc(label)}</span>${st === 'blocked' || st === 'destroyed' ? `<span class="dc-bad">${esc(pick(T[st], lang))}</span>` : ''}</li>`;
    const parts = STAGES.map(s => {
      if (s.gates) return D.channels.filter(ch => tk.gates[ch.id] !== 'off').map(ch => li('gate-' + ch.id, ch.emoji || '🚪', pick(ch, lang).replace(/\s*\(.*\)$/, ''), tk.gates[ch.id] === 'ok' ? 'on' : tk.gates[ch.id], ` data-gate="${ch.id}" data-st="${tk.gates[ch.id]}"`)).join('');
      return li(s.id, s.icon, pick(s, lang), tk[s.id] ? 'on' : 'off', tk[s.id] ? '' : ` title="${esc(pick(T.off, lang))}"`);
    }).join('');
    return `<ol class="dc-strip" aria-label="${esc(pick(T.title, lang))}">${parts}</ol>`;
  }

  // Khối «Ai ăn trái của bạn» + phương thức thâm nhập + đoạn giải thích gập lại.
  function eatersHtml(D, r, lang) {
    const L = eaters(D, r, lang);
    if (!L.length) return `<div class="dc-eat"><h3>${esc(pick(T.eaters, lang))}</h3><p>${esc(pick(T.none, lang))}</p></div>`;
    const row = (x, lead) => `<li data-ch="${x.id}" data-st="${x.status}">${lead ? `<b>${esc(pick(T.most, lang).replace('{p}', Math.round(x.share * 100)))}</b> ` : ''}${esc(x.text)}${x.mode ? ` <span class="dc-mode">${esc(pick(T.mode, lang))}: ${esc(x.mode)}</span>` : ''}</li>`;
    return `<div class="dc-eat"><h3>${esc(pick(T.eaters, lang))}</h3><ul>${row(L[0], L.length > 1)}${L.slice(1).map(x => row(x, false)).join('')}</ul>`
      + `<details class="dc-why"><summary>${esc(pick(T.why, lang))}</summary><p>${entryNote(lang)}</p></details></div>`;
  }

  // Khối đầy đủ cho màn kết quả vụ: tiêu đề + dải + «Ai ăn».
  function journeyHtml(D, r, roleId, lang) {
    if (!r || !r.byChannel) return '';
    return `<section class="dc-journey" aria-label="${esc(pick(T.title, lang))}"><h3>${esc(pick(T.title, lang))}</h3>${stripHtml(D, r, roleId, lang)}${eatersHtml(D, r, lang)}</section>`;
  }

  const CSS = '.dc-journey{margin:12px 0 4px;min-width:0;display:grid;grid-template-columns:minmax(0,1fr);contain:inline-size}.dc-journey h3{font-size:15px;margin:0 0 6px}'
    + '.dc-strip{list-style:none;margin:0 0 10px;padding:4px 2px 8px;display:flex;gap:4px;overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%}'
    + '.dc-st{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:64px;max-width:96px;padding:6px 4px;border-radius:12px;border:2px solid #C9B48F;background:#FBF6EC;text-align:center;font-size:12px;line-height:1.25;position:relative}'
    + '.dc-st+.dc-st::before{content:"";position:absolute;left:-6px;top:50%;width:6px;border-top:2px solid #C9B48F}'
    + '.dc-st .dc-ic{font-size:20px;line-height:1}.dc-st .dc-lb{overflow-wrap:anywhere}'
    + '.dc-on{border-color:#2E8B57;background:#E8F4EA;color:#123B24;font-weight:700}.dc-off{opacity:.45;border-style:dashed}'
    + '.dc-blocked,.dc-destroyed{border-color:#B3261E;background:#FCE9E7;color:#5C1410;font-weight:700}.dc-bad{font-size:11px;font-weight:800;color:#B3261E}'
    + '.dc-eat ul{margin:0;padding-left:18px;display:grid;gap:4px;font-size:14px;line-height:1.5}.dc-eat li[data-st=blocked],.dc-eat li[data-st=destroyed]{color:#8C1D18}'
    + '.dc-mode{display:inline;font-size:12px;color:#5d4a3c;background:#F1E7D6;border-radius:6px;padding:1px 6px;margin-left:2px;-webkit-box-decoration-break:clone;box-decoration-break:clone}'
    + '.dc-why{margin-top:8px;font-size:13.5px;line-height:1.55}.dc-why summary{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center}.dc-why p{margin:4px 0 0}';
  function injectCss(doc) {
    const d = doc || (typeof document !== 'undefined' ? document : null);
    if (!d || d.getElementById('durian-chain-css')) return;
    const st = d.createElement('style'); st.id = 'durian-chain-css'; st.textContent = CSS; (d.head || d.documentElement).appendChild(st);
  }

  const api = { MIN_T, STAGES, EAT, taken, eaters, entryNote, stripHtml, eatersHtml, journeyHtml, injectCss };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DurianChain = api;
})(typeof window !== 'undefined' ? window : globalThis);
