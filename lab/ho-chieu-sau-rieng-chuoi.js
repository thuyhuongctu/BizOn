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

  let CTX = null;
  // Khối đầy đủ cho màn kết quả vụ: tiêu đề + dải + «Ai ăn».
  function journeyHtml(D, r, roleId, lang) {
    if (!r || !r.byChannel) return '';
    CTX = { D, r, roleId, lang };   // nút «Hồ sơ thương vụ» mở hồ sơ của đúng vụ vừa vẽ
    return `<section class="dc-journey" aria-label="${esc(pick(T.title, lang))}"><h3>${esc(pick(T.title, lang))}</h3>${stripHtml(D, r, roleId, lang)}${eatersHtml(D, r, lang)}${openBtnHtml(lang)}</section>`;
  }

  // ================= PR 2: Hồ sơ thương vụ (Ai / Giấy / Tiền / Rủi ro) =================
  // Mỗi khâu: g = nhóm, when(tk, r, role) = có đi vụ này không, money(r, D, lang) = số của vụ khi có (tỷ đ).
  // Nội dung viết lại bằng lời mình, dựa trên nguồn đã có trong data.js (Nghị định thư 2022, GACC, JETRO…); số tỷ lệ ghi «minh họa».
  const GROUPS = [
    { id: 'deal', vi: 'Chốt thương vụ', en: 'Closing the deal' },
    { id: 'farm', vi: 'Tại vườn', en: 'At the orchard' },
    { id: 'pack', vi: 'Nhà đóng gói', en: 'Packing house' },
    { id: 'docs', vi: 'Giấy tờ xuất', en: 'Export paperwork' },
    { id: 'road', vi: 'Lên đường', en: 'On the road' },
    { id: 'gate', vi: 'Cửa nhập', en: 'Import border' },
    { id: 'buyer', vi: 'Tới tay khách', en: 'To the buyer' }
  ];
  const ty = (x, lang) => nf(Math.round(x * 100) / 100, lang).replace(/^(-?\d+[.,]\d)$/, '$1') + (lang === 'en' ? ' bn VND' : ' tỷ đ');
  const chQty = (r, ids) => (r.byChannel || []).filter(c => ids.includes(c.id)).reduce((s, c) => s + (c.qty || 0), 0);
  const chRev = (r, ids) => (r.byChannel || []).filter(c => ids.includes(c.id)).reduce((s, c) => s + (c.revenue || 0), 0);
  const twTariff = (r, D) => { const b = (r.byChannel || []).find(c => c.id === 'TW'), ch = D.channels.find(c => c.id === 'TW') || {}; return b && b.qty >= MIN_T && ch.tariff ? b.revenue / (1 - ch.tariff) * ch.tariff : 0; };
  const freezeCost = (r, D) => { const b = (r.byChannel || []).find(c => c.id === 'FROZEN'), ch = D.channels.find(c => c.id === 'FROZEN') || {}; return b && b.qty >= MIN_T ? b.qty * (ch.freezeCost || 0) * (r.depot || 0) / 1000 : 0; };
  const EXPORTS = ['CN', 'BORDER', 'FROZEN', 'TW', 'JP'];
  const anyExport = (tk) => EXPORTS.some(id => tk.gates[id] && tk.gates[id] !== 'off');
  const M = (vi, en) => ({ vi, en });
  const DOSSIER = [
    { id: 'khao-vuon', g: 'deal', vi: 'Khảo vườn', en: 'Orchard survey', when: () => true,
      who: M('Cán bộ thu mua (hoặc xã viên HTX) đi xem vườn.', 'A buyer (or co-op members) inspects the orchard.'),
      paper: M('Phiếu khảo sát vườn; mã số vùng trồng nếu vườn đã đăng ký.', 'Orchard survey sheet; the growing-area code if registered.'),
      money: M('Chưa chi tiền; thương lái hay ứng trước để giữ vườn.', 'No money yet; traders often advance cash to lock in the orchard.'),
      risk: M('Trái non, sâu bệnh, vườn chưa có mã thì không đi được chính ngạch.', 'Unripe fruit, pests; an orchard without a code cannot ship officially.') },
    { id: 'chao-gia', g: 'deal', vi: 'Chào giá', en: 'Price offer', when: () => true,
      who: M('Nhà vườn và người mua thương lượng.', 'Grower and buyer negotiate.'),
      paper: M('Báo giá theo kg, theo loại A/B/C.', 'A per-kg quote by grade A/B/C.'),
      money: M('Giá vựa vụ này: {depot} nghìn đ/kg.', 'Depot price this season: {depot} thousand VND/kg.'), moneyFn: (r, D, lang) => ({ depot: nf(r.depot || 0, lang) }),
      risk: M('Giá đổi theo ngày; Trung Quốc siết cửa là giá rớt ngay.', 'Prices move daily; when China tightens the border they drop at once.') },
    { id: 'dat-coc', g: 'deal', vi: 'Đặt cọc', en: 'Deposit', when: (tk, r, role) => !role.ownFarm,
      skip: M('HTX tự trồng, không mua vườn nên không đặt cọc.', 'The co-op grows its own fruit, so there is no deposit.'),
      who: M('Người mua đặt cọc cho nhà vườn.', 'The buyer pays the grower a deposit.'),
      paper: M('Giấy đặt cọc, thường 10–30 % giá trị (minh họa).', 'A deposit note, often 10–30% of the value (illustrative).'),
      money: M('Tiền mua trái cả vụ này: {v}; tiền cọc là một phần trong đó.', 'Fruit purchases this season: {v}; the deposit is part of it.'), moneyFn: (r, D, lang) => ({ v: ty(r.purchase || 0, lang) }),
      risk: M('«Bẻ kèo»: giá lên thì nhà vườn bán cho người khác.', 'Contract breaking: if prices rise the grower sells to someone else.') },
    { id: 'thu-hoach', g: 'farm', vi: 'Thu hoạch', en: 'Harvest', when: () => true,
      who: M('Thợ cắt sầu riêng.', 'Durian cutters.'),
      paper: M('Nhật ký thu hoạch để truy xuất nguồn gốc.', 'A harvest log for traceability.'),
      money: M('Công cắt tính theo kg, nằm trong giá thành.', 'Cutting is paid per kg, inside the farm cost.'),
      risk: M('Cắt non cho kịp giá thì trái không chín, bị trả hàng.', 'Cutting early to catch a price means unripe fruit and returns.') },
    { id: 'can', g: 'farm', vi: 'Cân tại vườn', en: 'Weighing at the orchard', when: () => true,
      who: M('Người mua và nhà vườn cùng cân.', 'Buyer and grower weigh together.'),
      paper: M('Phiếu cân.', 'A weighing slip.'),
      money: M('Thường trả nhà vườn tiền mặt theo phiếu cân.', 'Growers are usually paid cash on the weighing slip.'),
      risk: M('Tranh chấp số cân, trừ hao.', 'Disputes over weight and deductions.') },
    { id: 'thuong-lai', g: 'farm', vi: 'Thương lái gom', en: 'Traders consolidate', when: tk => tk.trader,
      skip: M('Vụ này không qua thương lái (tự trồng hoặc mua thẳng vườn có mã).', 'No traders this season (own orchard or direct purchase from coded orchards).'),
      who: M('Thương lái gom hàng từ nhiều vườn.', 'Traders gather fruit from many orchards.'),
      paper: M('Thường không có hồ sơ, khó truy xuất vườn nào.', 'Usually no records; hard to trace which orchard.'),
      money: M('Thương lái ăn chênh lệch giá.', 'Traders keep the price margin.'),
      risk: M('Lẫn hàng không có mã: lô chính ngạch dễ bị chặn.', 'Uncoded fruit gets mixed in, so official lots are more likely to be blocked.') },
    { id: 'cho-ve', g: 'pack', vi: 'Chở về xưởng', en: 'Haul to the plant', when: tk => tk.pack,
      who: M('Xe tải nhỏ chở về nhà đóng gói.', 'Small trucks haul to the packing house.'),
      paper: M('Phiếu giao hàng.', 'A delivery note.'),
      money: M('Cước chở nội địa, nằm trong chi phí logistics.', 'Local haulage, inside logistics cost.'),
      risk: M('Dập trái nếu xếp không đúng cách.', 'Bruised fruit if loaded badly.') },
    { id: 'phan-loai', g: 'pack', vi: 'Phân loại', en: 'Grading', when: tk => tk.pack,
      who: M('Công nhân nhà đóng gói.', 'Packing-house workers.'),
      paper: M('Phiếu phân loại theo cỡ và loại.', 'A grading sheet by size and grade.'),
      money: M('Hao hụt vụ này: {loss} % sản lượng.', 'Losses this season: {loss}% of output.'), moneyFn: (r, D, lang) => ({ loss: nf((r.loss || 0) * 100, lang) }),
      risk: M('Trái loại phải bán rẻ trong nước.', 'Rejects must be sold cheaply at home.') },
    { id: 'lay-mau', g: 'pack', vi: 'Lấy mẫu kiểm nghiệm', en: 'Sampling and testing', when: (tk, r) => tk.docs,
      skip: M('Vụ này không có lô cần kiểm nghiệm để xuất chính ngạch.', 'No lot needed testing for official export this season.'),
      who: M('Phòng kiểm nghiệm được công nhận.', 'An accredited laboratory.'),
      paper: M('Phiếu kết quả dư lượng thuốc bảo vệ thực vật, kim loại nặng.', 'Test results for pesticide residues and heavy metals.'),
      money: M('Phí kiểm nghiệm; nếu vụ này chọn đầu tư «kiểm nghiệm»: {v}.', 'Testing fees; if you invested in testing this season: {v}.'), moneyFn: (r, D, lang) => ({ v: r.decision && r.decision.priority === 'test' ? ty(r.priorityCost || 0, lang) : (lang === 'en' ? 'not chosen' : 'không chọn') }),
      risk: M('Vượt ngưỡng: Nhật tiêu hủy cả lô, Trung Quốc chặn và tạm dừng mã.', 'Over the limit: Japan destroys the lot, China blocks it and suspends codes.') },
    { id: 'dong-thung', g: 'pack', vi: 'Đóng thùng, dán nhãn', en: 'Boxing and labelling', when: tk => tk.pack,
      who: M('Nhà đóng gói (có mã cơ sở đóng gói nếu đi chính ngạch).', 'The packing house (with a packing-facility code for official export).'),
      paper: M('Nhãn ghi mã vùng trồng, mã đóng gói.', 'Labels showing growing-area and packing codes.'),
      money: M('Thùng, nhãn: nằm trong chi phí logistics.', 'Boxes and labels: inside logistics cost.'),
      risk: M('Thiếu mã đóng gói thì không đi được chính ngạch.', 'Without a packing code, no official export.') },
    { id: 'lam-mat', g: 'pack', vi: 'Làm mát', en: 'Cooling', when: tk => tk.pack,
      who: M('Nhà đóng gói, kho mát.', 'The packing house, cool store.'),
      paper: M('Nhật ký nhiệt độ.', 'A temperature log.'),
      money: M('Tiền điện, thuê kho mát.', 'Electricity and cool-store rent.'),
      risk: M('Trái chín ép, nứt múi trên đường.', 'Fruit ripens too fast or splits in transit.') },
    { id: 'cap-dong', g: 'pack', vi: 'Cấp đông', en: 'Freezing', when: tk => tk.freeze,
      skip: M('Vụ này không gửi lô đông lạnh.', 'No frozen lot this season.'),
      who: M('Nhà máy cấp đông.', 'A freezing plant.'),
      paper: M('Biên bản cấp đông −18 °C.', 'A −18 °C freezing record.'),
      money: M('Phí cấp đông vụ này: {v}.', 'Freezing cost this season: {v}.'), moneyFn: (r, D, lang) => ({ v: ty(freezeCost(r, D), lang) }),
      risk: M('Chưa có hầm đông thì kênh này chưa mở.', 'Without a freezer this channel stays closed.') },
    { id: 'hop-dong', g: 'docs', vi: 'Hợp đồng ngoại thương (FOB hay CIF)', en: 'Sales contract (FOB or CIF)', when: tk => tk.docs,
      skip: M('Không có lô chính ngạch: tiểu ngạch và nội địa không ký hợp đồng ngoại thương.', 'No official lot: border trade and domestic sales sign no sales contract.'),
      who: M('Người bán ký với nhà nhập khẩu.', 'The seller signs with the importer.'),
      paper: M('Hợp đồng ghi điều kiện Incoterms: FOB là giao lên tàu ở cảng Việt Nam, người mua lo cước; CIF là người bán trả cước và bảo hiểm tới cảng nhập.', 'The contract states the Incoterm: FOB means delivered on board in Vietnam, the buyer pays freight; CIF means the seller pays freight and insurance to the destination port.'),
      money: M('Chọn FOB hay CIF là chọn ai trả cước, ai chịu rủi ro trên đường.', 'Choosing FOB or CIF decides who pays freight and who carries the risk in transit.'),
      risk: M('Điều khoản thanh toán, phạt giao trễ.', 'Payment terms and late-delivery penalties.') },
    { id: 'invoice', g: 'docs', vi: 'Hóa đơn thương mại, phiếu đóng gói', en: 'Commercial invoice, packing list', when: tk => tk.docs,
      skip: M('Không có lô chính ngạch.', 'No official lot.'),
      who: M('Phòng xuất khẩu.', 'The export desk.'),
      paper: M('Invoice ghi giá trị lô hàng; packing list ghi số thùng, trọng lượng.', 'The invoice states the value; the packing list states cartons and weights.'),
      money: M('Doanh thu các lô chính ngạch, Đài Loan, Nhật, đông lạnh vụ này: {v}.', 'Revenue from official, Taiwan, Japan and frozen lots this season: {v}.'), moneyFn: (r, D, lang) => ({ v: ty(chRev(r, EXPORT_DOCS), lang) }),
      risk: M('Sai số liệu giữa các giấy tờ thì hải quan giữ hàng.', 'Mismatched figures make customs hold the goods.') },
    { id: 'kiem-dich', g: 'docs', vi: 'Giấy chứng nhận kiểm dịch thực vật', en: 'Phytosanitary certificate', when: tk => tk.docs,
      skip: M('Không có lô chính ngạch.', 'No official lot.'),
      who: M('Cơ quan bảo vệ thực vật cấp.', 'Issued by the plant protection authority.'),
      paper: M('Giấy kiểm dịch, kèm mã vùng trồng và mã cơ sở đóng gói (theo Nghị định thư 2022 với Trung Quốc).', 'A phytosanitary certificate with growing-area and packing codes (under the 2022 protocol with China).'),
      money: M('Lệ phí kiểm dịch.', 'Inspection fees.'),
      risk: M('Thiếu mã hay phát hiện sinh vật gây hại thì lô bị trả về.', 'Missing codes or pests found means the lot is returned.') },
    { id: 'co', g: 'docs', vi: 'Chứng nhận xuất xứ (C/O)', en: 'Certificate of origin (C/O)', when: tk => tk.docs,
      skip: M('Không có lô chính ngạch.', 'No official lot.'),
      who: M('Cơ quan có thẩm quyền cấp theo từng hiệp định.', 'Issued by the competent authority under each agreement.'),
      paper: M('C/O theo hiệp định thương mại, ví dụ mẫu E với Trung Quốc (ASEAN – Trung Quốc).', 'A C/O under a trade agreement, e.g. Form E for China (ASEAN–China).'),
      money: M('Có C/O thì hưởng thuế ưu đãi; Đài Loan không có hiệp định nên vẫn chịu thuế 17 %.', 'A C/O earns preferential tariffs; Taiwan has no agreement, so the 17% tariff still applies.'),
      risk: M('Khai sai xuất xứ (như dán nhãn Thái) là mất ưu đãi và bị phạt.', 'False origin claims (like Thai relabelling) lose the preference and draw penalties.') },
    { id: 'hai-quan-xuat', g: 'docs', vi: 'Hải quan xuất', en: 'Export customs', when: tk => tk.docs,
      skip: M('Không có lô chính ngạch.', 'No official lot.'),
      who: M('Hải quan Việt Nam.', 'Vietnamese customs.'),
      paper: M('Tờ khai hải quan xuất khẩu.', 'An export customs declaration.'),
      money: M('Phí làm thủ tục.', 'Processing fees.'),
      risk: M('Bị phân luồng kiểm tra kỹ thì chậm xe, trái chín dần.', 'A detailed inspection delays the truck while the fruit ripens.') },
    { id: 'xe-lanh', g: 'road', vi: 'Xe lạnh ra cửa', en: 'Refrigerated truck to the border', when: tk => anyExport(tk),
      skip: M('Vụ này chỉ bán trong nước.', 'Only domestic sales this season.'),
      who: M('Nhà vận tải.', 'The haulier.'),
      paper: M('Phiếu vận chuyển.', 'A consignment note.'),
      money: M('Chi phí logistics tất cả các kênh vụ này: {v}.', 'Logistics cost across all channels this season: {v}.'), moneyFn: (r, D, lang) => ({ v: ty(r.logistics || 0, lang) }),
      risk: M('Kẹt xe nhiều ngày ở cửa khẩu mùa cao điểm.', 'Days-long queues at the border in peak season.') },
    { id: 'tau-bien', g: 'road', vi: 'Tàu lạnh hoặc xe qua biên', en: 'Reefer ship or border truck', when: tk => anyExport(tk),
      skip: M('Vụ này chỉ bán trong nước.', 'Only domestic sales this season.'),
      who: M('Hãng tàu, hoặc tài xế qua biên.', 'A shipping line, or a cross-border driver.'),
      paper: M('Vận đơn (B/L) nếu đi biển.', 'A bill of lading (B/L) if by sea.'),
      money: M('Cước tàu: FOB thì người mua trả, CIF thì người bán trả.', 'Ocean freight: the buyer pays under FOB, the seller under CIF.'),
      risk: M('Trễ tàu, hỏng máy lạnh container.', 'Missed sailings, container refrigeration failure.') },
    { id: 'thong-quan', g: 'gate', vi: 'Thông quan nhập', en: 'Import clearance', when: tk => anyExport(tk),
      skip: M('Vụ này chỉ bán trong nước.', 'Only domestic sales this season.'),
      who: M('Hải quan nước nhập (GACC ở Trung Quốc).', 'The importing country\'s customs (GACC in China).'),
      paper: M('Bộ chứng từ; đối chiếu mã vùng trồng, mã đóng gói; lấy mẫu.', 'The document set; codes are checked; samples taken.'),
      money: M('Lô bị chặn phải quay về bán như hàng loại.', 'A blocked lot must come back and sell as rejects.'),
      risk: M('Bị chặn, bị tiêu hủy, mã bị tạm dừng vụ sau.', 'Blocked, destroyed, codes suspended next season.') },
    { id: 'thue', g: 'gate', vi: 'Thuế và phí cửa', en: 'Duties and border fees', when: tk => anyExport(tk),
      skip: M('Vụ này chỉ bán trong nước.', 'Only domestic sales this season.'),
      who: M('Nhà nhập khẩu nộp.', 'Paid by the importer.'),
      paper: M('Tờ khai nhập khẩu.', 'An import declaration.'),
      money: M('Thuế 17 % ở Đài Loan vụ này: {v}.', 'Taiwan\'s 17% tariff this season: {v}.'), moneyFn: (r, D, lang) => ({ v: ty(twTariff(r, D), lang) }),
      risk: M('Thuế, phí có thể đổi theo chính sách nước nhập.', 'Duties and fees can change with the importer\'s policy.') },
    { id: 'nha-nhap', g: 'gate', vi: 'Nhà nhập nhận hàng', en: 'Importer takes delivery', when: tk => anyExport(tk),
      skip: M('Vụ này chỉ bán trong nước.', 'Only domestic sales this season.'),
      who: M('Nhà nhập khẩu (tiểu ngạch: thương lái biên giới).', 'The importer (border trade: border traders).'),
      paper: M('Biên bản giao nhận.', 'A delivery receipt.'),
      money: M('Thu tiền theo chứng từ (L/C hoặc chuyển khoản), có khi vài tuần sau.', 'Payment against documents (L/C or transfer), sometimes weeks later.'),
      risk: M('Nhà nhập ép giá hay chậm trả.', 'The importer squeezes the price or pays late.') },
    { id: 'cho-dau-moi', g: 'buyer', vi: 'Chợ đầu mối', en: 'Wholesale market', when: tk => tk.exit,
      who: M('Chủ vựa, nhà bán sỉ.', 'Wholesalers.'),
      paper: M('Phiếu nhập kho.', 'A warehouse receipt.'),
      money: M('Chênh lệch giá bán sỉ.', 'The wholesale margin.'),
      risk: M('Dồn hàng thì rớt giá.', 'A glut drives prices down.') },
    { id: 'quay-le', g: 'buyer', vi: 'Quầy bán lẻ', en: 'Retail counter', when: tk => tk.exit,
      who: M('Siêu thị, sạp chợ, sàn thương mại điện tử.', 'Supermarkets, market stalls, e-commerce.'),
      paper: M('Nhãn và mã truy xuất.', 'Labels and trace codes.'),
      money: M('Giá lẻ cao nhất chuỗi, nhưng phần lớn không về tay nhà vườn.', 'The highest price in the chain, mostly not reaching the grower.'),
      risk: M('Trái hỏng bị trả lại.', 'Spoiled fruit is returned.') },
    { id: 'nguoi-an', g: 'buyer', vi: 'Người ăn', en: 'The eater', when: tk => tk.eater,
      skip: M('Vụ này không có lô nào tới tay người ăn.', 'No lot reached an eater this season.'),
      who: M('Người tiêu dùng.', 'The consumer.'),
      paper: M('Không có giấy tờ; chỉ có tên nước trên nhãn (nếu có).', 'No papers; only the country name on the label (if any).'),
      money: M('Người ăn trả giá cuối cùng.', 'The eater pays the final price.'),
      risk: M('Một lô hỏng làm mất uy tín của cả ngành sầu riêng Việt.', 'One bad lot hurts the reputation of the whole Vietnamese durian industry.') },
    { id: 'doi-soat', g: 'buyer', vi: 'Đối soát', en: 'Reconciliation', when: () => true,
      who: M('Kế toán (vai CFO).', 'Accounting (the CFO role).'),
      paper: M('Sổ thu chi, đối chiếu công nợ.', 'Cash book and receivables reconciliation.'),
      money: M('Lợi nhuận vụ này: {p} = doanh thu {rev} − mua trái {buy} − logistics {log} − đầu tư {inv} − mua tin {intel} − lãi vay {fin}.', 'Profit this season: {p} = revenue {rev} − fruit {buy} − logistics {log} − investment {inv} − market info {intel} − interest {fin}.'),
      moneyFn: (r, D, lang) => ({ p: ty(r.profit || 0, lang), rev: ty(r.revenue || 0, lang), buy: ty(r.purchase || 0, lang), log: ty(r.logistics || 0, lang), inv: ty(r.priorityCost || 0, lang), intel: ty(r.intelCost || 0, lang), fin: ty(r.finance || 0, lang) }),
      risk: M('Trả nhà vườn tiền mặt ngay, thu nhà nhập theo chứng từ sau: dễ kẹt vốn.', 'Growers are paid cash now, importers pay against documents later: cash gets tight.') }
  ];
  const DEAL = {
    domestic: M('Ở lại nội địa: không qua biên giới, không cần hợp đồng ngoại thương hay kiểm dịch xuất. Đơn giản nhưng giá thấp nhất.', 'Staying domestic: no border, no sales contract or export inspection. Simple, but the lowest price.'),
    border: M('Tiểu ngạch: không hợp đồng ngoại thương, rủi ro bị siết cửa. Thủ tục đơn giản, nhưng trái không mang tên Việt Nam và không truy xuất được.', 'Border trade: no sales contract, a risk of border tightening. Simple paperwork, but the fruit carries no Vietnamese name and cannot be traced.'),
    official: M('Chính ngạch: đủ bộ chứng từ (hợp đồng FOB/CIF, invoice, packing list, kiểm dịch, C/O), mã vùng trồng và mã đóng gói. Tốn công tuân thủ, đổi lại giá cao và đi được lâu dài.', 'Official export: a full document set (FOB/CIF contract, invoice, packing list, phytosanitary certificate, C/O), growing-area and packing codes. Compliance costs effort but earns higher prices and lasting access.'),
    processing: M('Chế biến, đông lạnh: thêm khâu cấp đông để giữ trái lâu và bán cho ngành chế biến. Đầu tư hầm đông trước, nâng giá trị trái lên.', 'Processing, frozen: an extra freezing step keeps fruit longer for the processing industry. Invest in a freezer first, add value to the fruit.')
  };
  // Loại thương vụ theo kênh xuất lớn nhất; không có kênh xuất thì «ở lại nội địa».
  function dealType(r) {
    const ex = (r.byChannel || []).filter(c => c.id !== 'DOM' && (c.qty || 0) >= MIN_T).sort((a, b) => b.qty - a.qty);
    if (!ex.length) return 'domestic';
    return ex[0].id === 'BORDER' ? 'border' : ex[0].id === 'FROZEN' ? 'processing' : 'official';
  }
  const fill = (tpl, o) => Object.keys(o || {}).reduce((s, k) => s.split('{' + k + '}').join(o[k]), tpl);
  // Danh sách khâu của vụ: [{ group, steps: [{ id, label, taken, who, paper, money, risk, skip }] }]
  function dossier(D, r, roleId, lang) {
    const tk = taken(D, r, roleId), role = roleOf(D, roleId);
    return GROUPS.map(g => ({ id: g.id, label: pick(g, lang), steps: DOSSIER.filter(s => s.g === g.id).map(s => {
      const on = !!s.when(tk, r, role);
      return { id: s.id, label: pick(s, lang), taken: on, who: pick(s.who, lang), paper: pick(s.paper, lang),
        money: fill(pick(s.money, lang), s.moneyFn ? s.moneyFn(r, D, lang) : null), risk: pick(s.risk, lang), skip: !on && s.skip ? pick(s.skip, lang) : '' };
    }) }));
  }
  const TD = {
    title: M('Hồ sơ thương vụ', 'Deal dossier'), open: M('📑 Hồ sơ thương vụ', '📑 Deal dossier'),
    only: M('Chỉ khâu vụ này', 'This season only'), all: M('Mọi khâu', 'All steps'), close: M('Đóng', 'Close'),
    who: M('Ai', 'Who'), paper: M('Giấy', 'Papers'), money: M('Tiền', 'Money'), risk: M('Rủi ro', 'Risk'),
    on: M('Có đi', 'Used'), off: M('Bỏ qua', 'Skipped'), kind: M('Loại thương vụ', 'Deal type'),
    note: M('Số tiền lấy từ kết quả vụ của đội; tỷ lệ ghi «minh họa» là để thảo luận.', 'Amounts come from your team\'s season result; rates marked «illustrative» are for discussion.')
  };
  function dossierHtml(D, r, roleId, lang, onlyTaken) {
    const groups = dossier(D, r, roleId, lang), only = onlyTaken !== false;
    const row = (k, v) => `<div class="dd-f"><dt>${esc(pick(TD[k], lang))}</dt><dd>${esc(v)}</dd></div>`;
    const step = s => `<li class="dd-step ${s.taken ? 'dd-on' : 'dd-skip'}" data-step="${s.id}" data-taken="${s.taken ? 1 : 0}"><div class="dd-h"><b>${esc(s.label)}</b><span class="dd-tag">${esc(pick(s.taken ? TD.on : TD.off, lang))}</span></div>`
      + (s.skip ? `<p class="dd-why">${esc(s.skip)}</p>` : '') + `<dl>${row('who', s.who)}${row('paper', s.paper)}${row('money', s.money)}${row('risk', s.risk)}</dl></li>`;
    const grp = g => { const n = g.steps.filter(s => s.taken).length; return `<details class="dd-g" data-group="${g.id}" data-n="${n}"${n ? ' open' : ''}><summary>${esc(g.label)} <span class="dd-n">${n}/${g.steps.length}</span></summary><ol>${g.steps.map(step).join('')}</ol></details>`; };
    return `<div class="dd" data-only="${only ? 1 : 0}"><p class="dd-kind" data-kind="${dealType(r)}"><b>${esc(pick(TD.kind, lang))}:</b> ${esc(pick(DEAL[dealType(r)], lang))}</p>`
      + `<div class="dd-filter" role="group"><button type="button" data-dd-filter="1" aria-pressed="${only}">${esc(pick(TD.only, lang))}</button><button type="button" data-dd-filter="0" aria-pressed="${!only}">${esc(pick(TD.all, lang))}</button></div>`
      + groups.map(grp).join('') + `<p class="dd-note">${esc(pick(TD.note, lang))}</p></div>`;
  }
  function bindDossier(el) {
    if (!el) return;
    el.querySelectorAll('[data-dd-filter]').forEach(b => { b.onclick = () => { const v = b.getAttribute('data-dd-filter'); const box = el.querySelector('.dd'); if (box) box.setAttribute('data-only', v); el.querySelectorAll('[data-dd-filter]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); }; });
  }
  // Mở hộp thoại hồ sơ (dùng chung cho 3 bản). Esc hoặc nút «Đóng» để đóng.
  function openDossier(D, r, roleId, lang) {
    if (typeof document === 'undefined' || !r || !r.byChannel) return null;
    injectCss();
    const old = document.getElementById('dd-dlg'); if (old) old.remove();
    const dlg = document.createElement('dialog'); dlg.id = 'dd-dlg'; dlg.className = 'dd-dlg'; dlg.setAttribute('aria-labelledby', 'dd-t');
    dlg.innerHTML = `<div class="dd-top"><h2 id="dd-t">${esc(pick(TD.title, lang))}</h2><button type="button" class="dd-x" data-dd-close>${esc(pick(TD.close, lang))}</button></div>${dossierHtml(D, r, roleId, lang, true)}`;
    document.body.appendChild(dlg);
    bindDossier(dlg);
    dlg.querySelector('[data-dd-close]').onclick = () => dlg.close();
    dlg.addEventListener('close', () => dlg.remove());
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    return dlg;
  }
  const openBtnHtml = lang => `<button type="button" class="dd-open" data-dd-open>${esc(pick(TD.open, lang))}</button>`;

  const CSS = '.dc-journey{margin:12px 0 4px;min-width:0;display:grid;grid-template-columns:minmax(0,1fr);contain:inline-size}.dc-journey h3{font-size:15px;margin:0 0 6px}'
    + '.dc-strip{list-style:none;margin:0 0 10px;padding:4px 2px 8px;display:flex;gap:4px;overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%}'
    + '.dc-st{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:64px;max-width:96px;padding:6px 4px;border-radius:12px;border:2px solid #C9B48F;background:#FBF6EC;text-align:center;font-size:12px;line-height:1.25;position:relative}'
    + '.dc-st+.dc-st::before{content:"";position:absolute;left:-6px;top:50%;width:6px;border-top:2px solid #C9B48F}'
    + '.dc-st .dc-ic{font-size:20px;line-height:1}.dc-st .dc-lb{overflow-wrap:anywhere}'
    + '.dc-on{border-color:#2E8B57;background:#E8F4EA;color:#123B24;font-weight:700}.dc-off{opacity:.45;border-style:dashed}'
    + '.dc-blocked,.dc-destroyed{border-color:#B3261E;background:#FCE9E7;color:#5C1410;font-weight:700}.dc-bad{font-size:11px;font-weight:800;color:#B3261E}'
    + '.dc-eat ul{margin:0;padding-left:18px;display:grid;gap:4px;font-size:14px;line-height:1.5}.dc-eat li[data-st=blocked],.dc-eat li[data-st=destroyed]{color:#8C1D18}'
    + '.dc-mode{display:inline;font-size:12px;color:#5d4a3c;background:#F1E7D6;border-radius:6px;padding:1px 6px;margin-left:2px;-webkit-box-decoration-break:clone;box-decoration-break:clone}'
    + '.dc-why{margin-top:8px;font-size:13.5px;line-height:1.55}.dc-why summary{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center}.dc-why p{margin:4px 0 0}'
    + '.dd-open{font:inherit;font-weight:800;min-height:44px;margin:8px 0 0;padding:8px 14px;border-radius:12px;border:2px solid #2E8B57;background:#fff;color:#123B24;cursor:pointer}'
    + '.dd-dlg{width:min(720px,calc(100vw - 16px));max-height:calc(100vh - 24px);padding:0;border:0;border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.35);color:#2B1F18;background:#FFFBF2}'
    + '.dd-dlg::backdrop{background:rgba(20,14,8,.5)}.dd-top{position:sticky;top:0;z-index:1;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:12px 14px;background:#F6EBD5;border-bottom:1px solid #E6D3AE}'
    + '.dd-top h2{margin:0;font-size:18px}.dd-dlg .dd-x{font:inherit;font-weight:800;min-height:44px;min-width:44px;padding:6px 14px;border-radius:12px;border:0;background:#2E6B3A;color:#fff;cursor:pointer}'
    + '.dd{padding:10px 14px 14px;font-size:14px;line-height:1.5}.dd-kind{margin:0 0 8px;background:#EEF6EF;border-radius:12px;padding:8px 10px}'
    + '.dd-filter{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 8px}.dd-filter button{font:inherit;font-weight:700;min-height:44px;padding:6px 12px;border-radius:999px;border:1.5px solid #2E6B3A;background:#fff;color:#22522C;cursor:pointer}.dd-dlg .dd-filter button[aria-pressed=true]{background:#2E6B3A;color:#fff}'
    + '.dd-g{border:1px solid #E6D3AE;border-radius:12px;margin:0 0 6px;background:#fff}.dd-g summary{cursor:pointer;font-weight:800;min-height:44px;display:flex;align-items:center;gap:6px;padding:0 10px}.dd-n{font-weight:600;font-size:12px;color:#6B5A4C}'
    + '.dd-g ol{list-style:none;margin:0;padding:0 10px 8px;display:grid;gap:6px}.dd-step{border-left:4px solid #2E8B57;padding:4px 8px;background:#F7FBF7;border-radius:0 8px 8px 0}.dd-skip{border-left-color:#C9B48F;background:#FBF6EC;opacity:.8}'
    + '.dd[data-only="1"] .dd-skip{display:none}.dd[data-only="1"] .dd-g[data-n="0"]{display:none}'
    + '.dd-h{display:flex;justify-content:space-between;gap:6px;align-items:baseline;flex-wrap:wrap}.dd-tag{font-size:11.5px;font-weight:800;color:#2E6B3A}.dd-skip .dd-tag{color:#8A7460}.dd-why{margin:2px 0;font-size:12.5px;color:#6B5A4C}'
    + '.dd-step dl{margin:2px 0 0;display:grid;gap:2px}.dd-f{display:grid;grid-template-columns:minmax(0,1fr);gap:0}.dd-f dt{font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:#7A4A00}.dd-f dd{margin:0;overflow-wrap:anywhere}'
    + '@media (min-width:560px){.dd-f{grid-template-columns:72px minmax(0,1fr);gap:8px}}.dd-note{margin:8px 0 0;font-size:12px;color:#6B5A4C}';
  function injectCss(doc) {
    const d = doc || (typeof document !== 'undefined' ? document : null);
    if (!d || d.getElementById('durian-chain-css')) return;
    const st = d.createElement('style'); st.id = 'durian-chain-css'; st.textContent = CSS; (d.head || d.documentElement).appendChild(st);
    // Một bộ nghe chung cho nút «📑 Hồ sơ thương vụ» ở bản 2D và bản gọn (bản 3D gọi openDossier trực tiếp).
    d.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-dd-open]'); if (b && CTX) { e.preventDefault(); openDossier(CTX.D, CTX.r, CTX.roleId, CTX.lang); } });
  }

  const api = { MIN_T, STAGES, EAT, taken, eaters, entryNote, stripHtml, eatersHtml, journeyHtml, injectCss,
    GROUPS, DOSSIER, DEAL, dealType, dossier, dossierHtml, bindDossier, openDossier, openBtnHtml, twTariff, freezeCost };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DurianChain = api;
})(typeof window !== 'undefined' ? window : globalThis);
