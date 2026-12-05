// Lõi chốt vụ dùng chung cho bản thẻ (ho-chieu-sau-rieng.html) và bản đồ 3D
// (ho-chieu-sau-rieng-3d.html). Hai bản phải ghi cùng một nhật ký kiểm toán
// (sự kiện, phiếu quyết định, thời gian chốt) để giảng viên chấm điểm như nhau.
// Mọi hàm nhận APP, D, E tường minh; không đọc biến cục bộ của trang nào.
(function () {
  'use strict';

  const SHEET_CEO_MIN = 10; // lý do của CEO tối thiểu (ký tự)

  // Tỷ trọng kênh mặc định của doanh nghiệp (D.roles[x].defaultAlloc, nếu không có thì D.params.defaultAlloc).
  function defaultAlloc(D, roleId) {
    const r = D && D.roles && D.roles[roleId];
    return Object.assign({}, (r && r.defaultAlloc) || (D && D.params && D.params.defaultAlloc) || { BORDER: 50, DOM: 40, TW: 10 });
  }

  // Kênh vừa mở ở vụ mới (trước không đi được, nay đi được) mà đang 0%: đưa sẵn D.params.openSeed[kênh] %,
  // các kênh đang mở khác giảm theo tỷ lệ. Trả về bản sao; không sửa alloc đầu vào.
  function seedNewChannels(D, E, prevState, nextState, alloc) {
    const out = Object.assign({}, alloc || {});
    const seed = (D.params && D.params.openSeed) || {};
    if (!prevState || !nextState || nextState.n > D.seasons.length || prevState.n > D.seasons.length) return out;
    const ch = id => D.channels.find(c => c.id === id);
    const open = D.channels.filter(c => E.eligible(D, nextState, c)).map(c => c.id);
    open.filter(id => seed[id] && !E.eligible(D, prevState, ch(id)) && !(out[id] > 0)).forEach(id => {
      const m = seed[id], others = open.filter(x => x !== id), S = others.reduce((x, o) => x + Math.max(0, out[o] || 0), 0);
      others.forEach(o => { out[o] = S > 0 ? Math.max(0, out[o] || 0) * (100 - m) / S : (100 - m) / others.length; });
      out[id] = m;
    });
    return out;
  }

  // D, roleId tùy chọn: có thì dùng tỷ trọng mặc định của doanh nghiệp.
  // Chế độ «3 lô» (đặc tả 014, mặc định): ván mới mở với 3 lô trống (cả vụ ở chợ nội địa), đội tự chạm cửa để gửi.
  function freshDec(D, roleId) {
    const Lo = typeof window !== 'undefined' && window.DurianLots;
    const lotMode = !!(D && Lo && Lo.getMode() === 'lo');
    let alloc = lotMode ? Lo.lotsToAlloc(D, [null, null, null]) : (D ? defaultAlloc(D, roleId) : { BORDER: 50, DOM: 40, TW: 10 });
    // Đặc tả 022, PR 2: khách đến từ khối «Thử 30 giây» trên trang chủ (?thu=<kênh>) thì ván mới dồn cả vụ vào kênh đã chọn.
    // Kênh chưa đủ điều kiện (vd. chính ngạch khi chưa có mã vùng trồng) vẫn bị lõi chuyển về chợ, như ở trang chủ.
    const thu = thuTuUrl(D);
    if (thu) {
      if (lotMode) alloc = Lo.lotsToAlloc(D, [thu, thu, thu]);
      else { alloc = {}; D.channels.forEach(c => { alloc[c.id] = c.id === thu ? 100 : 0; }); }
    }
    return { priority: 'area', linked: 0.3, induce: true, alloc, intel: [], option: 0 };
  }

  // ?thu=<mã kênh> trên địa chỉ trang; chỉ nhận mã có trong D.channels.
  function thuTuUrl(D) {
    try {
      const q = typeof location !== 'undefined' ? location.search : '';
      const m = /[?&]thu=([A-Z]+)(?:&|$)/.exec(q || '');
      return m && D && D.channels && D.channels.some(c => c.id === m[1]) ? m[1] : null;
    } catch (e) { return null; }
  }

  function owned(a, id) {
    return (id === 'area' && a.area) || (id === 'pack' && a.pack) || (id === 'trace' && a.trace) || (id === 'freezer' && a.freezer) || (id === 'test' && a.test >= 2);
  }

  function pendingJournal(APP) {
    return APP.game.history.length > 0 && !APP.journals[APP.game.history.length];
  }

  function logEv(APP, D, type, oldV, newV, committed) {
    if (!APP) return;
    const round = pendingJournal(APP) ? APP.game.history.length : Math.min(APP.game.n, D.seasons.length);
    APP.events.push({
      event_id: 'EV' + String(APP.events.length + 1).padStart(6, '0'),
      timestamp: new Date().toISOString(), class_id: APP.cls || 'local', team_id: APP.team || 'TEAM',
      round_id: 'R' + round, role: (APP.operator || 'ceo').toUpperCase(), event_type: type,
      old_value: oldV === undefined ? '' : (typeof oldV === 'object' ? JSON.stringify(oldV) : String(oldV)),
      new_value: newV === undefined ? '' : (typeof newV === 'object' ? JSON.stringify(newV) : String(newV)),
      device_session: APP.session, committed: committed ? 1 : 0
    });
  }

  // Gợi ý cho phiếu quyết định: vài câu ngắn dựng từ chính quyết định đội đang chọn (phản ứng biến cố, nguồn tin đã mua,
  // ưu tiên đầu tư, chia kênh, mục tiêu). Đội bấm để thêm/bỏ câu vào ô; vẫn sửa tay được. Câu gợi ý chỉ diễn đạt lại lựa chọn
  // của đội, không cho biết phương án nào tốt hơn. Trả về { assume: [], risk: [], why: [] } (mỗi mục tối đa 4 câu).
  function sheetHints(D, E, st, dec, goal, L) {
    const nm = o => o ? L(o.vi, o.en) : '';
    const short = c => nm(c).split(' (')[0];
    const out = { assume: [], risk: [], why: [] };
    if (!D || !st || !dec) return out;
    const ev = E && E.eventFor ? E.eventFor(D, st) : null;
    const opt = ev && dec.option != null ? ev.options[dec.option] : null;
    const alloc = dec.alloc || {};
    const mix = Object.keys(alloc).filter(k => alloc[k] > 0).sort((a, b) => alloc[b] - alloc[a]).map(id => ({ c: D.channels.find(c => c.id === id), p: Math.round(alloc[id]) })).filter(x => x.c);
    const top = mix[0];
    const intel = (dec.intel || []).map(id => D.intel.find(i => i.id === id)).filter(Boolean);
    const pri = dec.priority ? D.priorities.find(p => p.id === dec.priority) : null;
    const GOAL = { profit: L('giữ lợi nhuận', 'protect profit'), share: L('giữ thị phần chính ngạch', 'hold official market share'), cash: L('giữ tiền mặt an toàn', 'keep cash safe'),
      rep: L('giữ uy tín và tuân thủ', 'protect reputation and compliance'), reputation: L('giữ uy tín và tuân thủ', 'protect reputation and compliance'),
      capability: L('xây năng lực cho các vụ sau', 'build capability for later seasons'), adaptation: L('ứng phó biến cố tốt hơn', 'respond better to shocks'),
      sustainability: L('bền vững cho vườn và vùng trồng', 'keep orchards and growing areas sustainable') };
    const why = GOAL[goal] || L('cân bằng lợi nhuận và rủi ro', 'balance profit and risk');
    // giả định
    if (opt) out.assume.push(L(`Cách «${nm(opt)}» sẽ giúp đội qua «${nm(ev)}» tốt hơn hai cách còn lại.`, `«${nm(opt)}» will get the team through «${nm(ev)}» better than the other two.`));
    if (top) out.assume.push(L(`Kênh ${short(top.c)} (${top.p}%) vẫn bán được với giá gần như dự báo.`, `${short(top.c)} (${top.p}%) still sells at roughly the forecast price.`));
    if (intel.length) out.assume.push(L(`Tin từ ${intel.map(nm).join(' và ')} đủ gần với giá thật để dựa vào.`, `${intel.map(nm).join(' and ')} is close enough to the real price to rely on.`));
    else out.assume.push(L('Giá vựa vụ này ở quanh mức giá nền như các vụ trước.', 'Depot prices this season stay near the usual base level.'));
    if (pri) out.assume.push(L(`Đầu tư «${nm(pri)}» sẽ có tác dụng ngay từ vụ này hoặc vụ sau.`, `Investing in «${nm(pri)}» pays off this season or next.`));
    // rủi ro
    intel.filter(i => i.warnVi).forEach(i => out.risk.push(L(`${nm(i)}: ${i.warnVi.toLowerCase()}, nên giá thật có thể khác.`, `${nm(i)}: ${String(i.warnEn || '').toLowerCase()}, so the real price may differ.`)));
    if (!intel.length) out.risk.push(L('Không mua nguồn tin nào nên giá vựa có thể lệch xa dự báo.', 'No intel bought, so depot prices may be far from the forecast.'));
    if (top && top.p >= 60) out.risk.push(L(`Dồn ${top.p}% vào ${short(top.c)}: kênh này tắc thì cả vụ chịu ảnh hưởng.`, `${top.p}% in ${short(top.c)}: if that channel stalls, the whole season suffers.`));
    if (mix.some(x => ['CN', 'BORDER', 'JP'].includes(x.c.id)) && !((st.assets || {}).test >= 2) && dec.priority !== 'test') out.risk.push(L('Lô hàng bị cảnh báo dư lượng hoặc bị giữ lại ở cửa khẩu.', 'A shipment is flagged for residues or held at the border.'));
    if (ev) out.risk.push(L(`«${nm(ev)}» nặng hơn đội nghĩ.`, `«${nm(ev)}» turns out worse than the team thinks.`));
    out.risk.push(L('Đối thủ AI cùng mua hàng làm giá vựa tăng.', 'AI rivals buying the same fruit push depot prices up.'));
    // lý do của CEO (≥ 10 ký tự)
    if (opt) out.why.push(L(`Chọn «${nm(opt)}» để ${why}.`, `Chose «${nm(opt)}» to ${why}.`));
    if (pri) out.why.push(L(`Ưu tiên «${nm(pri)}» vì mục tiêu vụ này là ${why}.`, `Prioritised «${nm(pri)}» because this season's goal is to ${why}.`));
    if (mix.length) out.why.push(L(`Chia kênh ${mix.map(x => short(x.c) + ' ' + x.p + '%').join(' · ')} để cân bằng giá và rủi ro.`, `Split channels ${mix.map(x => short(x.c) + ' ' + x.p + '%').join(' · ')} to balance price and risk.`));
    if (intel.length) out.why.push(L(`Mua tin ${intel.map(nm).join(' và ')} để dự báo bớt mù mờ.`, `Bought ${intel.map(nm).join(' and ')} to make the forecast less blind.`));
    Object.keys(out).forEach(k => { out[k] = out[k].slice(0, 4); });
    return out;
  }

  // Bấm một câu gợi ý: chưa có trong ô thì nối vào cuối, đã có thì bỏ ra. Trả về chuỗi mới.
  function toggleHint(text, hint) {
    const t = String(text || '').trim();
    if (!hint) return t;
    if (t.includes(hint)) return t.replace(hint, '').replace(/\s{2,}/g, ' ').trim();
    return t ? t + (/[.!?…]$/.test(t) ? ' ' : '. ') + hint : hint;
  }

  // Phiếu đủ điều kiện chốt: có mục tiêu, có giả định, lý do CEO đủ dài.
  function sheetComplete(sh) {
    return !!(sh && sh.goal && (sh.assume || '').trim() && (sh.ceo || '').trim().length >= SHEET_CEO_MIN);
  }

  // Nhãn mục tiêu (song ngữ theo L của trang gọi).
  function goals(L) {
    return { share: L('Thị phần chính ngạch', 'Official market share'), profit: L('Lợi nhuận', 'Profit'), cash: L('Tiền mặt', 'Cash'), rep: L('Uy tín, tuân thủ', 'Reputation, compliance'), capability: L('Năng lực dài hạn', 'Long-term capability') };
  }

  // Nguyên nhân sai lệch dự báo – thực tế trong nhật ký phản tư sau vụ (dùng chung bản thẻ và bản 3D).
  function causes(L) {
    return { event: L('Biến cố', 'Event'), price: L('Giá vựa khác ước tính', 'Depot price differed'), inspection: L('Kiểm dịch, kiểm tra', 'Inspection, audit'), assumption: L('Giả định sai', 'Wrong assumption'), rivals: L('Đối thủ', 'Rivals'), other: L('Khác', 'Other') };
  }

  // Chuyển trạng thái một vụ: ghi thời gian, phiếu, kết quả, cờ, nhật ký COMMIT,
  // rồi chuẩn bị quyết định cho vụ sau. Không lưu và không vẽ lại; bên gọi làm việc đó.
  // sh: phiếu đã kiểm tra bằng sheetComplete (goal, assume, ceo, …).
  function commitSeason(APP, D, E, RIVALS, n, sh) {
    const dec = JSON.parse(JSON.stringify(APP.dec));
    const f = E.forecast(D, APP.game, dec);
    const elapsed = Math.round((Date.now() - APP.roundStart) / 1000);
    APP.timing[n] = { start: new Date(APP.roundStart).toISOString(), commit: new Date().toISOString(), seconds: elapsed, onTime: !APP.timerMin || elapsed <= APP.timerMin * 60, operator: APP.operator };
    APP.sheets[n] = Object.assign({}, sh, { forecastFinal: f.profit, forecastWhatIf: (APP.whatifs[n] || []).length ? APP.whatifs[n][APP.whatifs[n].length - 1].profit : null, pBlockCN: f.pBlockCN });
    const before = APP.game;
    APP.game = E.playSeason(D, APP.game, dec);
    const r = APP.game.history[APP.game.history.length - 1];
    APP.flags[n - 1] = E.flagFor(RIVALS, r);
    logEv(APP, D, 'COMMIT', '', JSON.stringify(dec), true);
    // giữ phương án làm điểm xuất phát vụ sau
    // Chế độ «3 lô» (đặc tả 014): giữ nguyên 3 lô sang vụ sau, không rải sẵn % cho kênh vừa mở (cửa mới chỉ hiện ra để đội tự gửi)
    const Lo = typeof window !== 'undefined' && window.DurianLots;
    const keepLots = Lo && Lo.getMode() === 'lo' && Lo.allocToLots(D, dec.alloc);
    const next = freshDec(); next.alloc = keepLots ? Object.assign({}, dec.alloc) : seedNewChannels(D, E, before, APP.game, dec.alloc); next.linked = dec.linked; next.intel = [];
    const free = D.priorities.find(p => !owned(APP.game.assets, p.id));
    next.priority = free ? free.id : 'finance';
    APP.dec = next;
  }


  // «Cách chơi 6 vụ»: luật chơi rút thẳng từ dữ liệu và tham số (không chép tay số), dùng chung cho bản thẻ và bản 3D.
  // L(vi, en) → chuỗi theo ngôn ngữ trang. Trả về [{ title, lines: [[nhãn, giải thích], …] }].
  function howToPlay(D, L) {
    const P = D.params, W = D.scoreWeights, vi = L('x', 'y') === 'x';
    const num = v => (vi ? String(v).replace('.', ',') : String(v)), pct = x => Math.round(x * 100) + '%', bn = v => num(v) + L(' tỷ', ' bn');
    const nm = o => L(o.vi, o.en), need = { area: L('mã vùng trồng', 'area code'), pack: L('mã đóng gói', 'packing code'), freezer: L('cấp đông', 'freezer'), test: L('kiểm nghiệm', 'testing') };
    const cuts = D.seasons.map(s => pct(s.borderCut || 0)).join(' → ');
    const sN = k => { const s = D.seasons.find(x => x[k]); return s ? s.n : '?'; };
    const part = { profit: L('Lợi nhuận', 'Profit'), reputation: L('Uy tín', 'Reputation'), capability: L('Năng lực', 'Capability'), adaptation: L('Ứng phó biến cố', 'Shock response'), sustainability: L('Bền vững', 'Sustainability') };
    const why = {
      profit: L('100 điểm khi lãi lũy kế 6 vụ bằng mốc của doanh nghiệp (sản lượng chuẩn × 6 vụ × biên chuẩn); lãi 0 = 50 điểm; lỗ bằng mốc = 0.', '100 points when 6-season cumulative profit equals the firm\'s benchmark (standard volume × 6 seasons × standard margin); zero profit = 50; a loss equal to the benchmark = 0.'),
      reputation: L('tăng khi tuân thủ, giảm khi lô bị chặn, bị phát hiện giả xuất xứ hay vượt hạn mức vay.', 'rises with compliance; falls when a lot is blocked, fake origin is exposed or the credit limit is exceeded.'),
      capability: L('nền 10; mã vùng trồng +20, mã đóng gói +20, mỗi cấp kiểm nghiệm +10, truy xuất +15, cấp đông +15.', 'base 10; area code +20, packing code +20, each testing level +10, traceability +15, freezer +15.'),
      adaptation: L('tăng khi chọn phương án biến cố có tính thích ứng (trữ nước, hợp đồng bao tiêu, kiểm nghiệm từng lô…).', 'rises when you pick adaptive event responses (water storage, forward contracts, lot-by-lot testing…).'),
      sustainability: L('tăng/giảm theo phương án biến cố; hợp tác xã tính thêm 40% sức khỏe vườn (xử lý nghịch vụ liên tục làm vườn kiệt).', 'moves with event responses; for the cooperative 40% comes from orchard health (repeated off-season inducing exhausts trees).')
    };
    return [
      { title: L('Vòng chơi', 'The round'), lines: [
        [L('6 vụ, 2022–2025', '6 seasons, 2022–2025'), L('xen kẽ chính vụ và nghịch vụ, mỗi vụ bám một mốc thật. Nghịch vụ giá vựa gấp ' + num(P.offMult) + ' lần nhưng sản lượng thấp hơn.', 'main and off seasons alternate, each anchored to a real milestone. Off-season depot prices are ' + num(P.offMult) + '× but volumes are lower.')],
        [L('Tiểu ngạch bị siết dần', 'Border trade tightens'), L('phần kênh bị cắt qua 6 vụ: ' + cuts + '. Không làm mã số thì về cuối hụt kênh.', 'share cut over the 6 seasons: ' + cuts + '. Without codes you run out of channels late in the game.')],
        [L('Mốc có luật riêng', 'Milestones with their own rule'), L('vụ ' + sN('cadmium') + ' (cảnh báo cadimi): rủi ro lô chính ngạch bị chặn ×' + num(P.cadmiumRiskMult) + '; vụ ' + sN('thaiDry') + ' (Thái Lan nâng chuẩn độ khô): giá chính ngạch ×' + num(P.thaiDryPriceMult) + ' nếu chưa có kiểm nghiệm hay truy xuất; vụ ' + sN('frozenProtocol') + ' (nghị định thư đông lạnh): giá đông lạnh ×' + num(P.frozenProtoMult) + ' khi đủ hai mã. Sau 2 vụ chính ngạch sạch, rủi ro kiểm dịch ×' + num(P.cleanSamplingMult) + '.',
          'season ' + sN('cadmium') + ' (cadmium alerts): block risk for official lots ×' + num(P.cadmiumRiskMult) + '; season ' + sN('thaiDry') + ' (Thai dry-matter standard): official price ×' + num(P.thaiDryPriceMult) + ' without testing or traceability; season ' + sN('frozenProtocol') + ' (frozen protocol): frozen price ×' + num(P.frozenProtoMult) + ' with both codes. After 2 clean official seasons, quarantine risk ×' + num(P.cleanSamplingMult) + '.')],
        [L('Nhịp một vụ', 'One season'), L('đọc biến cố → mua tin → họp đội theo vai → tối đa 2 lượt «Nếu – Thì» → phiếu quyết định → CEO chốt → kết quả và cờ.', 'read the event → buy information → role meeting → up to 2 what-ifs → decision sheet → CEO commits → results and flag.')]
      ] },
      { title: L('Năm quyết định, mỗi vai một việc', 'Five decisions, one per role'), lines: [
        ['SEC', L('chọn cách ứng phó biến cố đầu vụ; mỗi phương án đổi tiền, sản lượng, uy tín, bền vững.', 'picks the response to the season\'s event; each option trades cash, volume, reputation and sustainability.')],
        ['CMO', L('mua tối đa 2 nguồn tin (' + D.intel.map(nm).join(', ') + '). Tin quyết định dự báo giá vựa; có nguồn thổi giá, có nguồn ép giá.', 'buys up to 2 information sources (' + D.intel.map(nm).join(', ') + '). They drive the price forecast; some talk prices up, some down.')],
        ['COO', L('tỷ lệ mua từ vùng liên kết có mã (đắt hơn ' + pct(P.linkedPremium) + ', cần cho chính ngạch). Hợp tác xã còn chọn xử lý ra hoa nghịch vụ, mỗi lần hao ' + P.treeHealthCost + ' điểm sức khỏe vườn.', 'share bought from linked coded areas (' + pct(P.linkedPremium) + ' dearer, needed for official trade). The cooperative can also induce off-season flowering, costing ' + P.treeHealthCost + ' orchard-health points each time.')],
        ['CFO', L('một ưu tiên đầu tư mỗi vụ (bảng «Đầu tư gì, mở kênh gì»).', 'one investment priority per season (see «What unlocks what»).')],
        ['CEO', L('chia sản lượng cho các kênh đang mở rồi chốt vụ; phiếu quyết định phải có mục tiêu và lý do.', 'splits output across open channels and commits; the decision sheet needs a goal and a reason.')]
      ] },
      { title: L('Đầu tư gì, mở kênh gì', 'What unlocks what'), lines: D.priorities.map(p => [nm(p) + (P.priorityCost[p.id] ? ' · ' + bn(P.priorityCost[p.id]) : ' · ' + L('0 đồng', 'free')), L(p.effVi, p.effEn)]) },
      { title: L('Sáu kênh bán', 'Six channels'), lines: D.channels.map(c => [c.emoji + ' ' + nm(c),
        L('giá ×' + num(c.priceMult) + (c.cap ? ', trần ' + c.cap + ' tấn' : '') + (c.tariff ? ', thuế ' + pct(c.tariff) : '') + (c.needs.length ? '; cần ' + c.needs.map(k => need[k]).join(' + ') : '; không cần điều kiện') + (c.id === 'BORDER' ? '; bị siết dần' : '') + '.',
          'price ×' + num(c.priceMult) + (c.cap ? ', cap ' + c.cap + ' t' : '') + (c.tariff ? ', tariff ' + pct(c.tariff) : '') + (c.needs.length ? '; needs ' + c.needs.map(k => need[k]).join(' + ') : '; no requirement') + (c.id === 'BORDER' ? '; tightening' : '') + '.')]) },
      { title: L('Tiền, vay và hao hụt', 'Cash, credit and losses'), lines: [
        [L('Tiền ban đầu', 'Starting cash'), L(bn(P.cash0) + ', cộng trừ theo doanh nghiệp.', bn(P.cash0) + ', adjusted by firm.')],
        [L('Hạn mức vay', 'Credit limit'), L(bn(P.creditLimit) + ': trong hạn mức lãi 8%/vụ, phần vượt lãi 15% và trừ 3 uy tín. «Củng cố tài chính» giảm nửa lãi vụ đó.', bn(P.creditLimit) + ': 8% per season within the limit, 15% above it plus −3 reputation. «Strengthen finances» halves that season\'s interest.')],
        [L('Hao hụt', 'Losses'), L('cơ bản ' + pct(P.baseLoss) + '; truy xuất nguồn gốc giảm ' + Math.round(P.traceLossCut * 100) + ' điểm %.', 'base ' + pct(P.baseLoss) + '; traceability cuts ' + Math.round(P.traceLossCut * 100) + ' points.')],
        [L('Hàng bị chặn hoặc rớt', 'Blocked or rejected lots'), L('quay về bán nội địa với ' + pct(P.rejectedDiscount) + ' giá.', 'go back to the domestic market at ' + pct(P.rejectedDiscount) + ' of the price.')]
      ] },
      { title: L('Đối thủ và cờ', 'Rivals and flags'), lines: [
        [L('3 doanh nghiệp AI', '3 AI firms'), L('rút theo mã lớp từ 7 CEO Go Global; chơi cùng doanh nghiệp, cùng 6 vụ, cùng engine, theo kịch bản cố định. Họ không phản ứng với đội: là mốc để so sánh, không giành thị phần.', 'drawn by class code from the 7 Go Global CEOs; same firm, same 6 seasons, same engine, fixed scripts. They do not react to you: a benchmark, not a fight for market share.')],
        [L('Cờ mỗi vụ', 'Flag each season'), L('đội cắm cờ 🟩 khi lợi nhuận vụ đó bằng hoặc hơn đối thủ cao nhất.', 'you plant a 🟩 flag when that season\'s profit matches or beats the best rival.')],
        [L('Cờ lũy kế', 'Cumulative flag'), L('🏁 khi lãi cộng dồn từ vụ 1 tới vụ đó bằng hoặc hơn đối thủ cao nhất. Cờ vụ nói ai thắng vụ này; cờ lũy kế nói ai đang dẫn cả chặng.', '🏁 when profit accumulated from season 1 to that season matches or beats the best rival. The season flag says who won this season; the cumulative flag says who leads the whole run.')]
      ] },
      { title: L('Điểm tổng 0–100', 'Total score 0–100'), lines: Object.keys(W).map(k => [W[k] + '% ' + part[k], why[k]]).concat([
        [L('Huy hiệu', 'Badges'), L('chính ngạch sạch (không lô nào bị chặn), đa dạng (từ 4 kênh), chống chịu (không vụ nào lỗ); huy hiệu xấu nếu dính giả xuất xứ hay vườn kiệt sức.', 'clean official trade (no blocked lot), diversified (4+ channels), resilient (no losing season); bad badges for fake origin or an exhausted orchard.')]
      ]) }
    ];
  }


  // Thẻ giới thiệu một đối thủ AI (dùng chung bản thẻ và bản 3D): kịch bản cố định đọc thẳng từ dữ liệu.
  // rv: phần tử của D.rivals · L(vi, en). Trả về chuỗi đã dịch, chưa thoát HTML.
  function rivalCard(D, rv, L) {
    const nm = o => L(o.vi, o.en), pri = id => { const p = D.priorities.find(x => x.id === id); return p ? nm(p) : id; };
    const GROUP = { compliance: L('Tuân thủ cao', 'High compliance'), channel: L('Kênh và quy mô', 'Channels and scale'), shortcut: L('Đi tắt', 'Shortcut') };
    const alloc = Object.keys(rv.alloc || {}).filter(k => rv.alloc[k] > 0).sort((a, b) => rv.alloc[b] - rv.alloc[a])
      .map(k => { const c = D.channels.find(x => x.id === k); return (c ? c.emoji + ' ' + nm(c).split(' (')[0] : k) + ' ' + rv.alloc[k] + '%'; }).join(' · ');
    const plan = (rv.plan || []).map(pri);
    return { id: rv.id, name: nm(rv), flag: rv.flag || '', ceo: rv.ceo || '', hub: rv.hub || '', img: rv.img, group: GROUP[rv.group] || rv.group || '',
      style: L(rv.styleVi, rv.styleEn), plan, planText: plan.map((x, i) => (i + 1) + '. ' + x).join(' · '), alloc,
      linked: L('Vùng liên kết ', 'Linked areas ') + Math.round((rv.linked || 0) * 100) + '%' + (rv.induce ? L(' · có xử lý nghịch vụ', ' · induces off-season') : L(' · không ép nghịch vụ', ' · no off-season forcing')) };
  }
  // Thẻ «Mô hình hoạt động thế nào?» (23/11/2026): năm dòng ngắn, cùng một nguồn cho bản 2D, v2 và 3D.
  // Là bề mặt giải thích cơ chế: mỗi bản đặt trong khối .bz-explain để lớp «hộp đen» không thấy (docs/architecture/NHANH-HOP-DEN.md).
  // Không phải một mục của howToPlay (test giữ đúng 7 mục). Trọng số điểm đọc từ dữ liệu nên đổi tham số thì thẻ đổi theo.
  function modelCard(D, L) {
    const W = D.scoreWeights;
    return {
      title: L('Mô hình hoạt động thế nào?', 'How does the model work?'),
      lines: [
        [L('Bạn quyết định', 'You decide'), L('mỗi vụ trong 6 vụ chính – nghịch (2022–2025): một ưu tiên đầu tư, tỷ lệ mua từ vùng trồng có mã số, cách chia hàng cho các kênh, tối đa 2 nguồn tin và cách ứng phó biến cố của vụ.', 'each of the 6 main and off seasons (2022–2025): one investment priority, the share bought from coded growing areas, how to split goods across channels, up to 2 information sources and how to respond to the season’s event.')],
        [L('Giá, kênh, rủi ro', 'Price, channels, risk'), L('giá bán = giá vựa của vụ × hệ số của kênh. Kênh giá cao mở dần theo đầu tư: chính ngạch Trung Quốc cần mã vùng trồng và mã đóng gói, đông lạnh cần kho cấp đông, Nhật Bản cần kiểm nghiệm. Lô chính ngạch có thể bị chặn và phải bán nội địa giá thấp: mua nhiều qua thương lái thì rủi ro tăng, kiểm nghiệm thì rủi ro giảm.', 'selling price = the season’s depot price × the channel’s multiplier. High-price channels open with investment: official export to China needs area and packing codes, frozen needs a freezer, Japan needs testing. An official lot can be blocked and sold domestically at a low price: buying more through traders raises the risk, testing lowers it.')],
        [L('Tất định', 'Deterministic'), L('cùng mã lớp, cùng vai, cùng quyết định thì luôn ra cùng kết quả. Biến cố và các lần kiểm tra lô rút theo hạt giống của lớp. Ba đối thủ AI theo kịch bản cố định: là mốc so sánh, không phản ứng với đội, không giành thị phần.', 'the same class code, role and decisions always give the same result. Events and lot checks are drawn from the class seed. The three AI rivals follow fixed scripts: a benchmark that does not react to you or take market share.')],
        [L('Điểm', 'Score'), L('lợi nhuận ' + W.profit + ' · uy tín ' + W.reputation + ' · năng lực ' + W.capability + ' · ứng phó biến cố ' + W.adaptation + ' · bền vững ' + W.sustainability + ' (thang 100).', 'profit ' + W.profit + ' · reputation ' + W.reputation + ' · capability ' + W.capability + ' · shock response ' + W.adaptation + ' · sustainability ' + W.sustainability + ' (out of 100).')],
        [L('Không làm được', 'Does not do'), L('sản lượng, hệ số giá và xác suất là minh hoạ, neo vào tỷ lệ trong tài liệu chứ không phải số thống kê. Không có quy định riêng của Mỹ, EU. Kết quả để học cách ra quyết định, không phải dự báo thị trường.', 'volumes, price multipliers and probabilities are illustrative, anchored to ratios in the documents, not statistics. No US or EU rules. Results are for learning to decide, not market forecasts.')]
      ],
      more: L('Bảng tham số và nguồn', 'Parameters and sources'),
      href: 'truong-hoc-thuat.html#tham-so-sau-rieng'
    };
  }

  // Câu nói rõ vai trò của đối thủ, dùng ở mọi chỗ giới thiệu đối thủ.
  function rivalNote(L) {
    return L('Ba đối thủ chơi cùng doanh nghiệp, cùng 6 vụ, cùng engine với đội, theo kịch bản cố định ghi ở trên. Họ không phản ứng với quyết định của đội và không giành thị phần: đây là mốc để so sánh. Đội cắm cờ ở vụ nào lợi nhuận vụ đó bằng hoặc hơn đối thủ cao nhất.',
      'The three rivals play the same firm, the same 6 seasons and the same engine as your team, following the fixed scripts above. They do not react to your decisions and do not take market share from you: they are a benchmark. You plant a flag in any season where your profit matches or beats the best rival.');
  }


  // Cờ lũy kế sau vụ n: lãi cộng dồn của đội từ vụ 1 tới n so với từng đối thủ (cùng cách tính flagFor nhưng theo lũy kế).
  // rivals: [{ id, state }] từ E.rivalsRun · history: lịch sử engine của đội · n: vụ (1-based).
  // Trả về { n, win, rank, of, team, best, bestId }: win khi lãi lũy kế của đội ≥ đối thủ cao nhất; rank 1 = dẫn đầu.
  function cumFlag(rivals, history, n) {
    const sum = h => h.slice(0, n).reduce((x, r) => x + (+r.profit || 0), 0);
    const team = sum(history || []);
    const rv = (rivals || []).map(r => ({ id: r.id, p: sum((r.state && r.state.history) || []) }));
    const best = rv.reduce((b, r) => (!b || r.p > b.p ? r : b), null);
    const rank = 1 + rv.filter(r => r.p > team).length;
    return { n, win: !best || team >= best.p, rank, of: rv.length + 1, team, best: best ? best.p : null, bestId: best ? best.id : null };
  }

  window.DurianCore = {
    thuTuUrl: thuTuUrl,
    SHEET_CEO_MIN: SHEET_CEO_MIN,
    freshDec: freshDec,
    defaultAlloc: defaultAlloc,
    seedNewChannels: seedNewChannels,
    owned: owned,
    pendingJournal: pendingJournal,
    logEv: logEv,
    sheetComplete: sheetComplete,
    sheetHints: sheetHints,
    toggleHint: toggleHint,
    goals: goals,
    causes: causes,
    howToPlay: howToPlay,
    modelCard: modelCard,
    rivalCard: rivalCard,
    rivalNote: rivalNote,
    cumFlag: cumFlag,
    commitSeason: commitSeason
  };
})();
