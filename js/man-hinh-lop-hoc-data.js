/* BizOn – Màn hình lớp học: chuyển kết quả đã nộp thành dữ liệu hiển thị (thuần, không DOM, không mạng).
 * © 2026 Đỗ Thùy Hương & Phan Anh Tú. Bảo lưu mọi quyền.
 *
 * Nguồn dữ liệu (đều là KẾT QUẢ CUỐI VÁN sinh viên đã nộp, không phải tiến độ từng vòng):
 *   bps  Bến Phù Sa           ft_class_leaderboard(mã lớp)  → team_name, total_revenue, efficiency, final_rank
 *   hcth Hộ Chiếu Thương Hiệu bizon_bp_results(mã lớp)       → company, player_name, total_score, detail_json.markets (7 thị trường)
 *   hcsr Hộ Chiếu Sầu Riêng   bizon_journey_class(mã lớp)    → passport.tiers.t3 (variant 'durian'): total, channelOrder
 *   bn   Bật Nghiệp           bizon_submissions_v2(mã lớp)   → từng lượt nộp theo đội và vòng (1–6); xếp hạng bằng
 *                             BizOnInstructorPage.teams() của js/bizon-grading.js (lợi nhuận lũy kế, giống Trang Giảng viên)
 * Không bao giờ trả về email: màn hình này chiếu cho cả lớp xem. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BizOnClassScreen = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const GAMES = {
    bps: { vi: 'Bến Phù Sa', en: 'Ben Phu Sa', unit: 'triệu ₫' },
    hcth: { vi: 'Hộ Chiếu Thương Hiệu', en: 'Brand Passport', unit: 'điểm' },
    hcsr: { vi: 'Hộ Chiếu Sầu Riêng', en: 'Durian Passport', unit: 'điểm' },
    bn: { vi: 'Bật Nghiệp', en: 'Bat Nghiep', unit: 'triệu ₫' },
  };
  // Bật Nghiệp: vòng 1–6 ứng với sáu tỉnh/thành theo đúng thứ tự trong game (js/app.js, thẻ «Mỗi vòng là một quý…»)
  const BN_CITIES = [
    { vi: 'Cần Thơ', en: 'Can Tho', lon: 105.78, lat: 10.03 },
    { vi: 'TP. Hồ Chí Minh', en: 'Ho Chi Minh City', lon: 106.70, lat: 10.78 },
    { vi: 'Khánh Hòa', en: 'Khanh Hoa', lon: 109.19, lat: 12.24 },
    { vi: 'Đà Nẵng', en: 'Da Nang', lon: 108.22, lat: 16.05 },
    { vi: 'Thanh Hóa', en: 'Thanh Hoa', lon: 105.78, lat: 19.81 },
    { vi: 'Hà Nội', en: 'Hanoi', lon: 105.85, lat: 21.03 },
  ];
  // Thứ tự đúng như S.entered trong brand-passport.html (id 0–6)
  const BP_MARKETS = ['Hải Lam', 'Bắc Phong', 'Kim Sa', 'Lục Đảo', 'Nhật Quang', 'Tân Cảng', 'Hỏa Sơn'];
  // Kênh trong lab/ho-chieu-sau-rieng-data.js
  const DURIAN_CHANNELS = { DOM: 'Nội địa', BORDER: 'Biên mậu', CN: 'Trung Quốc chính ngạch', FROZEN: 'Cấp đông', TW: 'Đài Loan', JP: 'Nhật Bản' };
  const STAGES = 8;

  const num = v => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
  const text = (v, max = 40) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max);
  const noEmail = s => (/@/.test(s) ? s.split('@')[0] : s);
  const fmt = n => Math.round(n).toLocaleString('vi-VN');

  // Giữ một dòng tốt nhất cho mỗi tên; xếp giảm dần theo điểm; tiến độ = điểm / điểm cao nhất (hoặc / thang tuyệt đối)
  function finish(list, scale) {
    const best = new Map();
    for (const t of list) { const k = t.name.toLowerCase(); const o = best.get(k); if (!o || t.score > o.score) best.set(k, t); }
    const out = [...best.values()].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, 'vi'));
    const top = scale || Math.max(1, ...out.map(t => t.score));
    out.forEach((t, i) => { t.rank = i + 1; t.progress = Math.max(0.04, Math.min(1, t.score / top)); });
    return out;
  }

  function fromFt(rows) {
    const list = (rows || []).map(r => ({
      name: noEmail(text(r.team_name) || text(r.player_name) || 'Nhóm'),
      score: num(r.total_revenue),
      label: fmt(num(r.total_revenue)) + ' triệu ₫',
      sub: 'Hiệu quả ' + Math.round(num(r.efficiency)) + (r.final_rank ? ' · hạng ván ' + r.final_rank : ''),
    }));
    return { game: 'bps', teams: finish(list), submitted: list.length };
  }

  function fromBp(rows) {
    const marketCount = BP_MARKETS.map(() => 0);
    const list = (rows || []).map(r => {
      const d = r.detail_json && typeof r.detail_json === 'object' ? r.detail_json : {};
      const entered = Array.isArray(d.markets) ? d.markets : [];
      const set = BP_MARKETS.map((_, i) => entered[i] != null);
      const company = text(r.company), player = noEmail(text(r.player_name));
      return { name: company && player ? company + ' · ' + player : company || player || 'Doanh nghiệp', score: num(r.total_score),
        label: Math.round(num(r.total_score)) + ' điểm', sub: set.filter(Boolean).length + ' / 7 thị trường', markets: set };
    });
    const teams = finish(list, 100);
    teams.forEach(t => t.markets.forEach((on, i) => { if (on) marketCount[i]++; }));
    return { game: 'hcth', teams, submitted: list.length, markets: BP_MARKETS.map((vi, i) => ({ vi, count: marketCount[i] })) };
  }

  function fromJourney(rows) {
    const playing = [], list = [];
    for (const r of rows || []) {
      const p = r.passport && typeof r.passport === 'object' ? r.passport : {};
      const t3 = p.tiers && p.tiers.t3;
      if (!t3 || (t3.variant && t3.variant !== 'durian')) continue;
      const name = noEmail(text(r.team_name) || 'Nhóm');
      if (t3.status !== 'done') { if (t3.status === 'playing') playing.push(name); continue; }
      const ch = Array.isArray(t3.channelOrder) ? t3.channelOrder.map(c => String(c).toUpperCase()).filter(c => DURIAN_CHANNELS[c]) : [];
      list.push({ name, score: num(t3.total), label: Math.round(num(t3.total)) + ' điểm', sub: ch.length ? ch.map(c => DURIAN_CHANNELS[c]).join(', ') : 'chưa có kênh', channels: ch });
    }
    const teams = finish(list, 100);
    teams.forEach(t => { t.stage = Math.min(STAGES - 1, Math.floor(t.progress * STAGES - 1e-9)); });
    return { game: 'hcsr', teams, submitted: list.length, playing: [...new Set(playing)] };
  }

  // Tiến độ đang chơi (bizon_live_progress_class, migration 20261103000000_live_progress.sql): ghép với kết quả cuối.
  // Nhóm đã nộp kết quả cuối giữ kết quả cuối; nhóm chưa nộp hiện «Tuần/Quý/Vụ x/N · đang chơi». Khi có nhóm đang chơi,
  // vị trí trên sa bàn = tiến độ ván (nhóm đã xong ở cuối tuyến / chặng cuối); bảng: nhóm đã xong theo điểm, rồi nhóm đang chơi theo vụ.
  const UNIT = { bps: 'Tuần', hcth: 'Quý', hcsr: 'Vụ' };
  const scoreText = (game, v) => (game === 'bps' ? fmt(v) + ' triệu ₫' : Math.round(v) + ' điểm');
  function withLive(base, rows, game) {
    const known = new Set(base.teams.map(t => t.name.toLowerCase())), live = [];
    const markets = base.markets ? base.markets.map(m => Object.assign({}, m)) : null;
    for (const r of rows || []) {
      const name = noEmail(text(r.team_name)) || 'Nhóm', k = name.toLowerCase();
      if (known.has(k)) continue;
      known.add(k);
      const total = Math.max(1, Math.round(num(r.rounds_total))), round = Math.min(total, Math.max(0, Math.round(num(r.round))));
      const hasScore = r.score != null && Number.isFinite(Number(r.score));
      const t = { name, live: true, finished: !!r.finished, round, total, score: hasScore ? num(r.score) : 0, at: r.updated_at || null,
        label: UNIT[game] + ' ' + round + '/' + total, sub: (r.finished ? 'vừa xong ván' : 'đang chơi') + (hasScore ? ' · ' + scoreText(game, num(r.score)) : ''),
        progress: Math.max(0.04, round / total) };
      if (game === 'hcsr') t.stage = Number.isInteger(r.stage) && r.stage >= 0 && r.stage <= 7 ? r.stage : Math.min(STAGES - 1, Math.round(round / total * (STAGES - 1)));
      if (game === 'hcth' && markets && r.detail && Array.isArray(r.detail.markets)) r.detail.markets.forEach((on, i) => { if (on && markets[i]) markets[i].count++; });
      live.push(t);
    }
    if (!live.length) return Object.assign({}, base, { live: { count: 0, playing: 0 } });
    live.sort((a, b) => b.round - a.round || b.score - a.score || a.name.localeCompare(b.name, 'vi'));
    const finals = base.teams.map(t => Object.assign({}, t, { progress: 1 }, game === 'hcsr' ? { stage: STAGES - 1 } : {}));
    const teams = finals.concat(live); teams.forEach((t, i) => { t.rank = i + 1; });
    const rounds = live.map(t => t.round);
    return Object.assign({}, base, { teams, markets: markets || base.markets,
      live: { count: live.length, playing: live.filter(t => !t.finished).length, min: Math.min(...rounds), max: Math.max(...rounds), total: live[0].total, unit: UNIT[game] } });
  }

  // Bật Nghiệp: lượt nộp từng vòng (bizon_submissions_v2) → đội, chặng, lợi nhuận lũy kế.
  // Xếp hạng KHÔNG tự tính ở đây: dùng chính teams() của Trang Giảng viên (rank, mặc định window.BizOnInstructorPage.teams)
  // để hai màn luôn cùng thứ tự. Đội giảng viên chơi thử (staff) không chiếu lên màn lớp. Chặng = vòng lớn nhất đã nộp.
  const moneyVi = v => (Math.abs(v) >= 1000 ? (v / 1000).toFixed(2).replace('.', ',') + ' tỷ ₫' : fmt(v) + ' triệu ₫');
  const moneyEn = v => (Math.abs(v) >= 1000 ? '₫' + (v / 1000).toFixed(2) + 'bn' : '₫' + Math.round(v).toLocaleString('en-US') + 'm');
  function fromBn(subs, rank) {
    const P = typeof globalThis !== 'undefined' ? globalThis.BizOnInstructorPage : null;
    rank = rank || (P && P.teams);
    if (typeof rank !== 'function') throw new Error('Thiếu js/bizon-grading.js (BizOnInstructorPage.teams).');
    const all = Array.from(rank(subs || [])).filter(t => !t.staff);
    const top = Math.max(1, ...all.map(t => t.profit)), N = BN_CITIES.length;
    const gaps = [];
    const teams = all.map((t, i) => {
      const round = Math.max(1, Math.min(N, Math.round(num(t.last && t.last.round_number)) || 1)), c = BN_CITIES[round - 1];
      // Đặc tả 015: khoảng giữa hai vòng liền nhau của cùng đội (bản nộp mới nhất mỗi vòng) → nhịp lớp cho ⏳
      const rs = Array.isArray(t.rs) ? t.rs : [];
      for (let k = 1; k < rs.length; k++) {
        const d = Date.parse(rs[k].created_at) - Date.parse(rs[k - 1].created_at);
        if (rs[k].round_number === rs[k - 1].round_number + 1 && d > 0) gaps.push(d);
      }
      return { name: noEmail(text(t.name)) || 'Đội', rank: i + 1, round, stage: round - 1, score: t.profit,
        live: true, total: N, finished: round >= N, at: (t.last && t.last.created_at) || null,
        progress: Math.max(0.04, Math.min(1, t.profit / top)),
        label: moneyVi(t.profit), labelEn: moneyEn(t.profit),
        sub: 'Vòng ' + round + '/' + N + ' · ' + c.vi, subEn: 'Round ' + round + '/' + N + ' · ' + c.en };
    });
    const stages = BN_CITIES.map((_, i) => teams.filter(t => t.stage === i).length);
    const round = teams.length ? Math.max(...teams.map(t => t.round)) : 0;
    const minRound = teams.length ? Math.min(...teams.map(t => t.round)) : 0;
    // «N đội đã nộp vòng R»: R là vòng xa nhất cả lớp đã tới, N là số đội đã nộp vòng đó
    return { game: 'bn', teams, submitted: teams.length, stages, round, minRound, atRound: stages[round - 1] || 0, gaps };
  }
  // Minh họa Bật Nghiệp: 32 đội (lớp đông) ở các vòng 1–6, tên rõ là giả, số liệu cố định (không ngẫu nhiên)
  const BN_DEMO_WORDS = ['Lotus', 'Bamboo', 'Sampan', 'Firefly', 'Delta', 'Coconut', 'Mangrove', 'Kite'];
  const BN_DEMO_ROUNDS = [6, 6, 5, 5, 5, 4, 4, 4, 4, 4, 4, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 1, 1, 1];
  function demoBnSubs() {
    const subs = [];
    BN_DEMO_ROUNDS.forEach((rounds, ti) => {
      const name = 'Demo ' + BN_DEMO_WORDS[ti % 8] + ' ' + (1 + (ti >> 3)), k = 0.6 + ((ti * 37) % 23) / 23;
      for (let r = 1; r <= rounds; r++) {
        const np = Math.round(k * 55 + r * 12 - ((ti * 13 + r * 7) % 41) - (ti % 9 === 4 ? 60 : 0));
        subs.push({ team_name: name, round_number: r, created_at: '2026-11-19T0' + r + ':' + String(10 + (ti % 50)).padStart(2, '0') + ':00Z',
          result_json: { round: r, netProfit: np, share: +(12 + k * 8 + r).toFixed(1) } });
      }
    });
    return subs;
  }

  // Dữ liệu minh hoạ cố định (không ngẫu nhiên) để thử máy chiếu khi chưa có lớp thật: 4 nhóm đã xong, 6 nhóm đang chơi
  const DEMO_NAMES = ['Phù Sa', 'Sen Hồng', 'Cá Linh', 'Đom Đóm', 'Bông Điên Điển', 'Gió Chướng', 'Ghe Lườn', 'Lục Bình', 'Mù U', 'Bần Chua'];
  function demo(game, rank) {
    if (game === 'bn') return fromBn(demoBnSubs(), rank);
    const N = { bps: 5, hcth: 6, hcsr: 6 }[game] || 6, done = DEMO_NAMES.slice(0, 4), going = DEMO_NAMES.slice(4);
    const liveRows = going.map((n, i) => ({ team_name: (game === 'hcth' ? n + ' Foods' : 'Nhóm ' + n), round: Math.max(1, N - 1 - (i >> 1)), rounds_total: N,
      score: game === 'bps' ? 620 - i * 60 : 64 - i * 4, detail: game === 'hcth' ? { markets: [1, i < 3 ? 1 : 0, 1, 0, i < 2 ? 1 : 0, 1, 0] } : null }));
    let base;
    if (game === 'bps') base = fromFt(done.map((n, i) => ({ team_name: 'Nhóm ' + n, total_revenue: 980 - i * 71 - (i % 3) * 13, efficiency: 88 - i * 5, final_rank: (i % 4) + 1 })));
    else if (game === 'hcth') base = fromBp(done.map((n, i) => ({ company: n + ' Foods', total_score: 91 - i * 6 - (i % 2) * 2,
      detail_json: { markets: [0, 1, 2, 3, 4, 5, 6].map(m => ([5, 2, 0, 3, 4, 1, 6].indexOf(m) < 7 - i ? (m % 6) + 1 : null)) } })));
    else base = fromJourney(done.map((n, i) => ({ team_name: 'Nhóm ' + n,
      passport: { tiers: { t3: { status: 'done', variant: 'durian', total: 94 - i * 8, channelOrder: ['DOM', 'BORDER', 'CN', 'FROZEN', 'TW', 'JP'].slice(0, 6 - (i % 5)) } } } })));
    return withLive(base, liveRows, game);
  }

  // ---------- Đặc tả 015: «đội cần giúp» (chỉ giảng viên thấy) ----------
  // Ngưỡng ⏳ = max(6 phút, 2 × trung vị các khoảng một vòng đã thấy); dưới 3 khoảng thì dùng mặc định từng game.
  const PHUT = 60e3, SAN = 6 * PHUT, NGUONG_MAC_DINH = { bps: 3 * PHUT, hcth: 6 * PHUT, hcsr: 6 * PHUT, bn: 8 * PHUT };
  function nguong(game, gaps) {
    const g = (gaps || []).filter(x => Number.isFinite(x) && x > 0).sort((a, b) => a - b);
    if (g.length < 3) return Math.max(SAN, NGUONG_MAC_DINH[game] || SAN);
    const m = g.length >> 1, med = g.length % 2 ? g[m] : (g[m - 1] + g[m]) / 2;
    return Math.max(SAN, 2 * med);
  }
  // Dấu hiệu cho mỗi đội: cho (⏳ chờ quá ngưỡng), tut (⏬ số vòng sau đội nhanh nhất CÒN ĐANG CHƠI, từ 2 trở lên), xong (✓).
  // Đội đã nộp kết quả cuối (không có tiến độ) là xong. Mốc «bây giờ» không sớm hơn lần cập nhật mới nhất của lớp
  // (đồng hồ máy giảng viên chậm hơn máy chủ thì không ra thời gian âm). Không bao giờ ✗, không chấm điểm.
  function danhDau(teams, o) {
    o = o || {};
    const list = teams || [], at = t => (t && t.at ? Date.parse(t.at) : NaN);
    const stamps = list.map(at).filter(Number.isFinite);
    const now = Math.max(Number.isFinite(o.now) ? o.now : Date.now(), ...stamps);
    const lim = o.nguong || SAN;
    const dang = list.filter(t => t.live && !t.finished && Number.isFinite(t.round));
    const lead = dang.length ? Math.max(...dang.map(t => t.round)) : 0;
    const out = list.map(t => {
      const xong = !t.live || !!t.finished, a = at(t), wait = !xong && Number.isFinite(a) ? Math.max(0, now - a) : 0;
      const lag = !xong && Number.isFinite(t.round) ? lead - t.round : 0;
      return Object.assign({}, t, { dau: { cho: !xong && wait > lim, tut: lag >= 2 ? lag : 0, xong, phut: Math.round(wait / PHUT) }, wait });
    });
    const canGiup = out.filter(t => t.dau.cho || t.dau.tut).sort((x, y) => y.wait - x.wait || x.name.localeCompare(y.name, 'vi'));
    return { teams: out, canGiup, nguong: lim };
  }
  // Ghi nhịp qua các lần làm mới: live_progress chỉ giữ dòng mới nhất, nên màn hình tự ghi lúc thấy đội sang vòng.
  // store = { r: { tên: { round, at } }, g: [khoảng ms] } (lưu sessionStorage theo lớp × game); giữ 60 khoảng gần nhất.
  function ghiNhip(store, teams) {
    const r = Object.assign({}, store && store.r), g = (store && Array.isArray(store.g) ? store.g : []).slice();
    for (const t of teams || []) {
      if (!t.live || !Number.isFinite(t.round) || !t.at) continue;
      const a = Date.parse(t.at); if (!Number.isFinite(a)) continue;
      const k = t.name.toLowerCase(), p = r[k];
      if (p && t.round > p.round && a > p.at) { const n = t.round - p.round; for (let i = 0; i < n; i++) g.push(Math.round((a - p.at) / n)); }
      if (!p || t.round !== p.round) r[k] = { round: t.round, at: a };
    }
    return { r, g: g.slice(-60) };
  }

  return { nguong, danhDau, ghiNhip, GAMES, BP_MARKETS, DURIAN_CHANNELS, STAGES, BN_CITIES, fromFt, fromBp, fromJourney, fromBn, withLive, demo, demoBnSubs };
});
