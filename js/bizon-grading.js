/* BizOn — tính toán cho Trang Giảng viên (dữ liệu → bảng, điểm, Excel).
 * Chấm điểm theo «Hướng dẫn chấm điểm chi tiết» (Thang Diem Chi Tiet.dc.html): mỗi game thang 10, lấy từ kết quả game. */
(function () {
  const money = v => { const m = +v || 0; return (Math.abs(m) >= 1000 ? (m / 1000).toFixed(2) + ' tỷ' : Math.round(m) + ' tr') + '₫'; };
  const r0 = s => s.result_json || {};
  const clamp = v => Math.max(0, Math.min(100, +v || 0));
  const band = (v, steps) => { for (const [min, pts] of steps) if (v >= min) return pts; return 0; };
  const LETTERS = [[9, 'A', 4], [8, 'B+', 3.5], [7, 'B', 3], [6.5, 'C+', 2.5], [5.5, 'C', 2], [5, 'D+', 1.5], [4, 'D', 1], [-1, 'F', 0]];
  // Làm tròn 1 chữ số kiểu half-up. Math.round(5.45 * 10) cho 54 vì 5.45 * 10 = 54.4999… trong số thực,
  // nên 5,45 bị hiện thành 5,4 (D+) thay vì 5,5 (C). Cộng một lượng rất nhỏ trước khi làm tròn.
  const rnd1 = v => Math.round((+v || 0) * 10 + 1e-7) / 10;
  const letter = v => { const x = rnd1(v), m = LETTERS.find(([min]) => x >= min); return { l: m[1], g4: m[2], pass: m[2] >= 1 }; };
  // Khóa so khớp tên đội: SV gõ "Clayholic CN1" và "CLAYHOLIC CN1" là cùng một đội.
  const tkey = n => String(n == null ? '' : n).trim().replace(/\s+/g, ' ').toLowerCase();
  // Đội do giảng viên chơi thử (email giảng viên hoặc tên "GV …") không được tính vào xếp hạng B1 của lớp.
  const STAFF = ['thuyhuongctu@gmail.com', 'patu@ctu.edu.vn'];
  const isStaffTeam = (name, rs) => /^gv(\s|$)/i.test(String(name || '').trim()) ||
    (rs.length > 0 && rs.every(r => STAFF.includes(String(r.student_email || '').trim().toLowerCase())));
  // MSSV trong email/tên (vd. "vanab2400001@student…") – để gộp các dòng nhật ký của cùng một SV.
  const mssvOf = (...xs) => { for (const x of xs) { const m = String(x || '').match(/[bm]\d{7}/i); if (m) return m[0].toUpperCase(); } return ''; };
  const f1 = v => v == null ? '–' : rnd1(v).toFixed(1).replace('.', ',');
  function teams(subs) {
    // Gom theo khóa không phân biệt hoa/thường; giữ cách viết gặp đầu tiên làm tên hiển thị.
    const by = {}, label = {};
    (subs || []).forEach(s => { const k = tkey(s.team_name); if (!(k in label)) label[k] = String(s.team_name || '').trim(); (by[k] = by[k] || []).push(s); });
    return Object.keys(by).map(k => {
      const name = label[k], rs = by[k].sort((a, b) => a.round_number - b.round_number), last = rs[rs.length - 1];
      const profit = rs.reduce((a, r) => a + (+r0(r).netProfit || 0), 0);
      const flags = rs.filter(r => r0(r).win === true || (r0(r).win == null && (+r0(r).share || 0) >= 25 && +r0(r).netProfit > 0)).length;
      return { name, rs, last, profit, flags, share: +(+r0(last).share || 0).toFixed(1), staff: isStaffTeam(name, rs) };
    }).sort((a, b) => b.profit - a.profit);
  }

  /* ---------- Bật Nghiệp: B1–B6 /10 ----------
   * Lưu vào bảng điểm sẵn có: reasoning = số vòng đóng góp (B5, 0–6), teamwork = chuẩn bị trước biến cố (B6, 0/1). */
  const ADVERSE = ['EV_PRICEWAR', 'EV_RECESSION', 'EV_SUPPLY'];
  // Trường hợp B/C có id riêng ('EV_RECESSION_B'…): so theo mã gốc để mọi đội được đếm đủ vòng bất lợi –
  // áp cho cả bài đã nộp từ trước (result_json lưu id thô), nên chấm lại là ra B6 đúng.
  const evBase = id => String(id || '').replace(/_(B|C)$/, '');
  const isAdverse = id => ADVERSE.includes(evBase(id));

  /* ---------- Nhật ký thành viên → B5 từng người (tự động) ----------
   * Tham gia: vòng có ghi nhận trước khi đội chốt (đề xuất, biên bản, Nếu–Thì, CEO chốt) → tối đa 0,75.
   * Được áp dụng: đề xuất lệch ≤ 10% so với quyết định đã chốt; biên bản ≥ 30 ký tự; CEO: chốt vòng có dùng ít nhất 1 đề xuất → tối đa 0,75. */
  const ROLE_KEYS = { CFO: ['rd', 'paymentTerm'], CMO: ['price', 'marketing'], COO: ['production', 'workers', 'training'] };
  const near = (a, b) => b != null && Math.abs(+a - +b) <= Math.max(1, Math.abs(+b) * .1);
  /* Dòng lý do ra quyết định (js/ly-do-quyet-dinh.js, 21/11/2026) đi kèm nhật ký với kind 'commit' + payload.reasonsOnly
   * (không cần migration). Không phải một lần chốt: mọi hàm chấm đều bỏ qua, chỉ timeline() đọc. */
  const isReason = l => !!(l && l.kind === 'commit' && l.payload && l.payload.reasonsOnly);
  const realLog = log => (log || []).filter(l => !isReason(l));
  function members(T, log) {
    log = realLog(log);
    const out = [], byTeam = {};
    (log || []).forEach(l => { const k = tkey(l.team_name); (byTeam[k] = byTeam[k] || []).push(l); });
    Object.keys(byTeam).forEach(k => {
      const L = byTeam[k], t = T.find(x => tkey(x.name) === k), team = t ? t.name : String(L[0].team_name || '').trim(), commitAt = {}, dec = {};
      L.filter(l => l.kind === 'commit').forEach(l => { if (!commitAt[l.round_number] || l.created_at < commitAt[l.round_number]) commitAt[l.round_number] = l.created_at; });
      (t ? t.rs : []).forEach(r => { const j = r0(r); dec[r.round_number] = j.decisions || j.decision || {}; if (!commitAt[r.round_number]) commitAt[r.round_number] = r.created_at; });
      const M = {};
      L.forEach(l => {
        // Cùng MSSV thì cùng một người, kể cả khi email bị gõ thiếu ở một lần đăng nhập.
        const who = mssvOf(l.member_email, l.member_name) || String(l.member_email || l.member_name || '?').trim().toLowerCase();
        const k = who + '|' + l.role;
        const m = M[k] = M[k] || { team, name: l.member_name || l.member_email || '?', email: l.member_email || '', role: l.role, part: {}, applied: {}, whatif: 0, props: 0 };
        if (commitAt[l.round_number] && l.created_at > commitAt[l.round_number]) return; // gửi sau khi đội đã chốt: không tính
        m.part[l.round_number] = true;
        if (l.kind === 'whatif') m.whatif++;
        if (l.kind === 'minutes' && String((l.payload || {}).text || '').trim().length >= 30) m.applied[l.round_number] = true;
        if (l.kind === 'proposal') { m.props++; const keys = ROLE_KEYS[l.role] || [], d = dec[l.round_number], p = l.payload || {};
          if (d && keys.some(x => p[x] != null) && keys.every(x => p[x] == null || near(p[x], d[x]))) m.applied[l.round_number] = true; }
      });
      const ms = Object.values(M);
      ms.filter(m => m.role === 'CEO').forEach(m => Object.keys(m.part).forEach(r => {
        if (L.some(l => l.kind === 'commit' && String(l.round_number) === r) && ms.some(o => o !== m && o.role !== 'SEC' && o.applied[r])) m.applied[r] = true; }));
      ms.forEach(m => { m.p = Object.keys(m.part).length; m.a = Object.keys(m.applied).length;
        m.b5 = band(m.p, [[5, .75], [3, .5], [1, .2]]) + band(m.a, [[4, .75], [2, .5], [1, .2]]);
        m.dots = [1, 2, 3, 4, 5, 6].map(n => m.applied[n] ? 2 : m.part[n] ? 1 : 0); out.push(m); });
    });
    const RO = { CEO: 0, CFO: 1, CMO: 2, COO: 3, SEC: 4 };
    return out.sort((a, b) => a.team.localeCompare(b.team) || RO[a.role] - RO[b.role]);
  }
  // Chuẩn bị trước biến cố (B6): vòng biến cố bất lợi có Nếu–Thì hoặc ≥ 3 ghi nhận đề xuất/biên bản trước khi chốt
  function autoPrep(t, log) {
    const L = (log || []).filter(l => tkey(l.team_name) === tkey(t.name)); if (!L.length) return null;
    const adv = t.rs.filter(r => isAdverse(r0(r).eventId)).map(r => r.round_number);
    return adv.some(n => { const R = L.filter(l => l.round_number === n); return R.some(l => l.kind === 'whatif') || R.filter(l => l.kind === 'proposal' || l.kind === 'minutes').length >= 3; });
  }
  /* Nhận xét tự động theo điểm đạt được: điểm mạnh (mục đạt ≥ 80%), điểm cần cải thiện (mục thấp nhất), xếp loại */
  const LV = { A: 'Xuất sắc', 'B+': 'Giỏi', B: 'Khá', 'C+': 'Trung bình khá', C: 'Trung bình', 'D+': 'Trung bình yếu', D: 'Yếu', F: 'Chưa đạt' };
  function autoNote(g) {
    const L = letter(g.total), crit = [
      ['b1', 2, 'lợi nhuận tích lũy cao trong lớp', 'lợi nhuận tích lũy còn thấp so với lớp – xem lại giá bán và điểm hoà vốn'],
      ['b2', 2, 'giữ thị phần tốt', 'thị phần vòng cuối thấp – cân đối giá và ngân sách marketing'],
      ['b3', 2, 'vận hành ổn định, thanh khoản an toàn', g.qr != null && g.qr < 1 ? 'quick ratio dưới 1,0 – cần giữ tiền mặt dự phòng' : g.oee != null && g.oee < 80 ? 'OEE thấp – chú ý bảo trì và đào tạo' : 'chỉ số vận hành chưa đạt ngưỡng'],
      ['b4', 1.5, 'mở khóa nhiều thành tựu', 'mở khóa ít thành tựu'],
      ['b5', 1.5, 'các thành viên đóng góp đều theo vai', 'thành viên đóng góp chưa đều – CFO, CMO, COO cần gửi đề xuất mỗi vòng'],
      ['b6', 1, 'ứng phó biến cố tốt', 'lúng túng ở vòng biến cố – nên chạy Nếu–Thì trước khi chốt']];
    const good = crit.filter(c => g[c[0]] / c[1] >= .8).map(c => c[2]);
    const weak = crit.map(c => [c, g[c[0]] / c[1]]).filter(x => x[1] < .6).sort((a, b) => a[1] - b[1]).slice(0, 2).map(x => x[0][3]);
    let s = `${LV[L.l]} (${L.l}).`;
    if (good.length) s += ' Điểm mạnh: ' + good.slice(0, 3).join('; ') + '.';
    if (weak.length) s += ' Cần cải thiện: ' + weak.join('; ') + '.';
    if (!L.pass) s += ' Chưa đạt điều kiện tích lũy.';
    return s;
  }
  function grades(T, scores, edits, log) {
    const MB = members(T, log);
    const S = {}; (scores || []).forEach(s => { S[tkey(s.team_name)] = s; });
    // T đã xếp theo lợi nhuận giảm dần. Xếp hạng B1 chỉ giữa các đội sinh viên.
    const ranked = T.filter(t => !t.staff), n = ranked.length;
    return T.map(t => {
      const i = ranked.filter(x => x.profit > t.profit).length;
      const e = Object.assign({}, S[tkey(t.name)] || {}, (edits || {})[t.name] || {});
      const mine = MB.filter(m => m.team === t.name), auto = mine.length > 0, ap = autoPrep(t, log);
      const b5r = e.reasoning ?? '', prep = ap != null ? ap : +(e.teamwork ?? 0) > 0, note = e.note ?? '';
      const J = t.rs.map(r0), L = J[J.length - 1] || {};
      const q = n ? i / n : 0;
      let b1 = q < .25 ? 2 : q < .5 ? 1.5 : q < .75 ? 1 : .5; if (t.profit < 0) b1 = Math.min(b1, .5);
      const b2 = band(t.share, [[30, 2], [25, 1.6], [20, 1.2], [-1e9, .8]]);
      const oe = J.filter(j => j.oee != null).map(j => +j.oee), oee = oe.length ? oe.reduce((a, b) => a + b, 0) / oe.length : null;
      const defect = L.defect != null ? +L.defect : null, qr = L.quickRatio != null ? +L.quickRatio : null;
      const b3 = (oee == null ? 0 : band(oee, [[85, 1], [80, .7], [-1e9, .3]])) + (defect != null && defect <= 2 ? .4 : 0) + (qr != null && qr >= 1 ? .6 : 0);
      const ach = L.ach != null ? +L.ach : null, b4 = ach == null ? 0 : Math.min(1.5, ach * .15);
      const b5 = auto ? mine.reduce((a, m) => a + m.b5, 0) / mine.length : b5r === '' ? 0 : band(+b5r, [[5, 1.5], [3, 1], [1, .4]]);
      const adv = J.filter(j => isAdverse(j.eventId));
      const qrBad = adv.filter(j => j.quickRatio != null && +j.quickRatio < 1).length, pOk = adv.filter(j => +j.netProfit >= 0).length;
      const b6 = (qrBad === 0 ? .4 : qrBad === 1 ? .2 : 0) + (!adv.length || pOk === adv.length ? .4 : pOk >= adv.length / 2 ? .2 : 0) + (prep ? .2 : 0);
      const missing = oee == null || defect == null || qr == null || ach == null;
      return { name: t.name, rounds: t.rs.length, share: t.share, profit: t.profit, flags: t.flags, oee, defect, qr, ach, adv: adv.length, advOk: pOk,
        b1, b2, b3, b4, b5, b6, reasoning: b5r, teamwork: prep ? 1 : 0, note, missing, auto, autoPrep: ap != null, members: mine.length, total: b1 + b2 + b3 + b4 + b5 + b6 };
    })
    .map(g => Object.assign(g, { autoNote: autoNote(g) }));
  }

  /* ---------- Sổ điểm (Giai đoạn 2 Member Analytics): ma trận đội×vai ----------
   * Dùng CHÍNH nhật ký thành viên (member_log, mọi kind kể cả lumina) để cho giảng viên
   * xem "bằng chứng số" mức tham gia từng người theo đội — KHÔNG phải điểm chấm (khác B5 ở trên). */
  function memberActivity(log) {
    log = realLog(log);
    const byTeam = {}, label = {};
    (log || []).forEach(l => { const k = tkey(l.team_name); if (!(k in label)) label[k] = String(l.team_name || '').trim(); (byTeam[k] = byTeam[k] || []).push(l); });
    const RO = { CEO: 0, CFO: 1, CMO: 2, COO: 3, SEC: 4 };
    return Object.keys(byTeam).sort().map(team => {
      const byMember = {}, keyOf = r => r.role + '|' + (r.member_name || r.role);
      byTeam[team].forEach(r => { const k = keyOf(r); if (!byMember[k]) byMember[k] = { role: r.role, name: r.member_name || r.role, proposals: 0, minutes: 0, whatif: 0, lumina: 0, commits: 0, overdraftRounds: 0 };
        const m = byMember[k];
        if (r.kind === 'proposal') m.proposals++;
        else if (r.kind === 'minutes') m.minutes++;
        else if (r.kind === 'whatif') m.whatif++;
        else if (r.kind === 'lumina') m.lumina++;
        else if (r.kind === 'commit') { m.commits++; if ((r.payload || {}).overdraft > 0) m.overdraftRounds++; } });
      const members = Object.values(byMember).map(m => ({ ...m, actions: m.proposals + m.minutes + m.whatif + m.lumina + m.commits }));
      const maxActions = Math.max(1, ...members.map(m => m.actions));
      members.forEach(m => { m.score = Math.round(m.actions / maxActions * 100); });
      const scores = members.map(m => m.score);
      const balance = members.length ? Math.max(0, 100 - (Math.max(...scores) - Math.min(...scores))) : 100;
      members.sort((a, b) => RO[a.role] - RO[b.role]);
      return { team: label[team], members, balance };
    });
  }
  // Nhãn diễn giải điểm cân bằng 0–100 theo 4 mức rubric giảng viên tự đặt (mặc định nếu chưa cấu hình).
  function rubricLevel(balance, rubric) {
    const R = rubric || {};
    if (balance >= 85) return { label: R.level1 || 'Rất cân bằng', idx: 0 };
    if (balance >= 65) return { label: R.level2 || 'Khá cân bằng', idx: 1 };
    if (balance >= 45) return { label: R.level3 || 'Lệch rõ', idx: 2 };
    return { label: R.level4 || 'Lệch nhiều', idx: 3 };
  }

  /* ---------- Hộ Chiếu: A1–A4 /10 ----------
   * Lựa chọn «Vững» theo bảng 2.3. Mảng = chỉ số lựa chọn được tính; hàm = có điều kiện (ảnh chụp chỉ số lúc chọn). */
  const SOLID = {
    trend: [0, 1], pricewar: [1], green: [0], celeb: [0], subst: [0], fx: [1], reg: [0], tax: [0, 1], cert: [0], data: [0],
    port: [0], talent: [0], supplier: [0], defect: [0], cashflow: [0, 1], conflict: [0], training: [0], review: [0], held: [0],
    devalue: [0], copy: [0],
    greenlaw: p => p.susts >= 2 ? [0] : [1],
    betray: p => (p.kp >= 50 || p.rep >= 60) ? [0, 1] : [0],
    board: p => p.k >= 40 ? [0] : [],
    mission: p => [1, 3, 4].concat(p.capab >= 55 && p.cash >= 2 ? [0] : [], (p.rep >= 55 || p.k1 >= 60) ? [2] : []),
  };
  function bpGrade(r) {
    const d = r.detail_json || {}, pd = clamp(+r.profit / 6 * 100);
    const dims = [pd, clamp(r.rep), clamp(r.capab), clamp(r.adapt), clamp(r.sust)], lo = Math.min(...dims), tot = +r.total_score || 0;
    let a1 = tot * .05; if (d.fail) a1 = Math.min(a1, 1.5);
    const a2 = (tot >= 72 && lo >= 60 ? .6 : 0) + (d.rival != null && +r.profit > +d.rival ? .4 : 0);
    const a3 = band(lo, [[60, 2], [45, 1.4], [30, .7]]);
    const P = Array.isArray(d.picks) ? d.picks : null;
    const solid = P ? P.filter(p => { const s = SOLID[p.id], ok = typeof s === 'function' ? s(p) : s; return ok && ok.includes(p.i); }).length : null;
    const a4a = P == null ? null : !P.length ? 1.5 : band(solid / P.length, [[.8, 1.5], [.6, 1.1], [.4, .7], [0, .3]]);
    const a4b = d.negQ == null ? null : d.negQ === 0 ? .5 : d.negQ === 1 ? .25 : 0;
    return { a1, a2, a3, a4a, a4b, solid, picks: P ? P.length : null, negQ: d.negQ ?? null, lo, missing: a4a == null || a4b == null, total: a1 + a2 + a3 + (a4a || 0) + (a4b || 0) };
  }

  /* ---------- Hộ Chiếu Mini: điểm đã tính sẵn trong game (score10), chỉ đổi định dạng hiển thị ---------- */
  const MINI_HOME = { vn: '🇻🇳 Việt Nam', id: '🇮🇩 Indonesia', th: '🇹🇭 Thái Lan', my: '🇲🇾 Malaysia', kr: '🇰🇷 Hàn Quốc', jp: '🇯🇵 Nhật Bản' };
  const MINI_PROFILE = { conqueror: 'Nhà đầu tư kiểm soát', partner: 'Người xây liên minh', cautious: 'Người thận trọng', builder: 'Người tái đầu tư', harvester: 'Người thu hoạch', idle: 'Người đứng ngoài' };
  function miniGrade(r) {
    const d = r.detail_json || {};
    return { total: (+r.total_score || 0) / 10, home: MINI_HOME[d.home] || d.home || '–', profile: MINI_PROFILE[r.title] || r.title || '–', markets: r.markets ?? 0 };
  }

  // ---------- Danh sách lớp (dán STT · Họ và tên · MSSV · Email · Nhóm) để ghép MSSV vào điểm Hộ Chiếu Mini ----------
  // Hộ Chiếu Mini chỉ nộp theo tên đội/nhóm (không đăng nhập sinh viên), nên ghép theo tên nhóm người chơi gõ khi vào game.
  // Chỉ lưu cục bộ trên máy của giảng viên (localStorage) — không gửi lên Supabase, không đụng schema.
  function parseRoster(text) {
    const map = {}; let lastGroup = '';
    String(text || '').split(/\r?\n/).forEach(line => {
      if (!line.trim()) return;
      const cells = (line.indexOf('\t') >= 0 ? line.split('\t') : line.split(',')).map(c => c.trim());
      if (/^stt$/i.test(cells[0] || '') || /^(họ|ho)\s*(và|va)?\s*tên/i.test(cells[1] || '')) return; // bỏ dòng tiêu đề
      const [, name, mssv, email, groupCell] = cells;
      if (!name && !mssv) return;
      const g = (groupCell || lastGroup || '').trim();
      if (groupCell) lastGroup = groupCell.trim();
      if (!g) return;
      const key = g.toLowerCase();
      (map[key] = map[key] || { label: g, members: [] }).members.push({ name: (name || '').trim(), mssv: (mssv || '').trim(), email: (email || '').trim() });
    });
    return map;
  }
  function rosterGroup(roster, playerName) {
    const key = String(playerName || '').trim().toLowerCase();
    return (roster && roster[key]) || null;
  }
  // Gộp điểm Hộ Chiếu Mini (theo nhóm) với danh sách lớp → một dòng mỗi sinh viên khi khớp được tên nhóm, nếu không khớp thì giữ một dòng theo tên đã nộp.
  function miniExport(BP, roster) {
    return (BP || []).filter(r => /^HC Mini/.test(r.company || '')).flatMap(r => {
      const m = miniGrade(r), L = letter(m.total), when = new Date(r.created_at).toLocaleString('vi-VN');
      const grp = rosterGroup(roster, r.player_name);
      const common = { home: m.home, markets: m.markets, profile: m.profile, total: rnd1(m.total), letter: L.l, g4: L.g4, pass: L.pass, when };
      if (grp && grp.members.length) return grp.members.map(mm => Object.assign({ group: grp.label, mssv: mm.mssv, name: mm.name, email: mm.email }, common));
      return [Object.assign({ group: '', mssv: '', name: r.player_name || 'Ẩn danh', email: '' }, common)];
    });
  }

  function decRows(team) {
    const head = ['Vòng', 'Giá (k₫)', 'Marketing', 'Sản lượng', 'R&D', 'Nhân công', 'Vốn', 'Thị phần', 'Lợi nhuận', 'Kết quả'];
    const cells = [];
    (team ? team.rs : []).forEach(r => {
      const j = r0(r), d = j.decision || j.decisions || j.input || {};
      const pick = (...k) => { for (const x of k) if (d[x] != null) return d[x]; return '–'; };
      const np = +j.netProfit || 0;
      [['V' + r.round_number, 700], [pick('price', 'gia'), 400], [pick('marketing', 'mkt'), 400], [pick('production', 'prod'), 400], [pick('rd'), 400], [pick('workers'), 400],
        [pick('funding') === 'loan' ? 'Vay' : pick('funding') === 'equity' ? 'Vốn CSH' : pick('funding'), 400], [(+j.share || 0).toFixed(1) + '%', 700], [money(np), 700], [j.win ? '🚩 Cắm cờ' : np > 0 ? 'Có lãi' : 'Lỗ', 700]]
        .forEach(([v, w], i) => cells.push({ v, w, color: i === 8 ? (np >= 0 ? '#3f8a44' : '#c0443a') : '#1f3f4a' }));
    });
    return { head, cells };
  }
  // Bài tình huống trước – sau (R2): một dòng cho mỗi câu trả lời; khoá ẩn danh = FNV-1a(email) và băm journey_id (khớp CSV trang Hành trình).
  function caseTaskCsv(code, rows) {
    const D = window.BizOnCaseTaskData, fnv = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16).padStart(8, '0'); };
    // ô chữ bắt đầu bằng = + - @ (sinh viên gõ) thêm dấu ' để Excel không chạy như công thức; số âm giữ nguyên (rà an ninh 03/12/2026, SEC-005)
    const cell = v => { let s = String(v == null ? '' : v); if (/^[\t\r\n ]*[=+\-@]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const head = ['class', 'student_key', 'team', 'phase', 'form', 'item', 'mech', 'choice', 'expected', 'aligned', 'logic', 'why', 'duration_s', 'explain_condition', 'journey_hash', 'submitted_at', 'answers_version'];
    const lines = [head.join(',')];
    for (const r of rows || []) {
      const items = (r.answers && Array.isArray(r.answers.items)) ? r.answers.items : [];
      for (const it of items) {
        const def = D && D.item ? D.item(r.form, it.id) : null, exp = def && def.expected ? def.expected : '';
        lines.push([code, fnv(String(r.student_email || '').toLowerCase()), r.team_name || '', r.phase, r.form, it.id, it.mech || (def && def.mech) || '', it.choice || '', exp, exp && it.choice ? (it.choice === exp ? 1 : 0) : '',
          def && def.logic && it.choice ? def.logic[it.choice] || '' : '', it.why != null ? it.why : (it.text || ''), r.duration_s ?? '', r.explain || '', r.journey_id ? fnv(r.journey_id) : '', r.updated_at || r.created_at || '', (r.answers && r.answers.version) || ''].map(cell).join(','));
      }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + lines.join('\n') + '\n'], { type: 'text/csv;charset=utf-8' })); a.download = `BizOn-${code}-bai-tinh-huong.csv`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    return lines;
  }
  // Cảng Cái Mép (js/cang-cai-mep.js): lựa chọn của đội ở vụ 5 nằm trong quyết định đã nộp (decisions.portChoice).
  // Không tính điểm, chỉ để giảng viên hỏi «vì sao đội chọn vậy?». Ván chơi trước khi có luật cảng để trống.
  const PORT_LABEL = { a: 'a · Trả phí ưu tiên', b: 'b · Chờ hoặc đổi cảng', c: 'c · Đàm phán lùi ngày giao' };
  function portOf(T, name) {
    const t = (T || []).find(x => x.name === name), r5 = t && (t.rs || []).filter(r => +r.round_number === 5).pop();
    const d = r5 ? (r0(r5).decisions || r0(r5).decision || {}) : {};
    return PORT_LABEL[d.portChoice] || '';
  }
  function xls(code, T, G, BP, MB, AC, rubric, roster) {
    const esc = v => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const row = c => '<Row>' + c.map(x => `<Cell><Data ss:Type="${typeof x === 'number' && isFinite(x) ? 'Number' : 'String'}">${esc(x)}</Data></Cell>`).join('') + '</Row>';
    const sheet = (n, rows) => `<Worksheet ss:Name="${esc(n)}"><Table>${rows.join('')}</Table></Worksheet>`;
    const r1 = v => v == null ? '' : Math.round(v * 100) / 100;
    const s1 = [row(['Đội', 'Số vòng', 'LN lũy kế (tr₫)', 'Thị phần V6 (%)', 'OEE TB', 'Lỗi V6 (%)', 'Quick ratio V6', 'Thành tựu', 'Vòng biến cố bất lợi', 'Vòng đóng góp (B5)', 'Chuẩn bị (B6)',
      'B1 /2', 'B2 /2', 'B3 /2', 'B4 /1,5', 'B5 /1,5', 'B6 /1', 'Tổng /10', 'Điểm chữ', 'Thang 4', 'Tích lũy', 'Nhận xét', 'Lựa chọn ở cảng (vụ 5)'])]
      .concat(G.map(g => row([g.name, g.rounds, Math.round(g.profit), g.share, r1(g.oee), r1(g.defect), r1(g.qr), g.ach ?? '', g.adv, g.reasoning === '' ? '' : +g.reasoning, g.teamwork ? 'Có' : 'Không',
        r1(g.b1), r1(g.b2), r1(g.b3), r1(g.b4), r1(g.b5), r1(g.b6), rnd1(g.total), letter(g.total).l, letter(g.total).g4, letter(g.total).pass ? 'Đạt' : 'Không', g.note || g.autoNote, portOf(T, g.name)])));
    const s2 = [row(['Đội', 'Vòng', 'Biến cố', 'Giá', 'Marketing', 'Sản lượng', 'R&D', 'Nhân công', 'Vốn', 'Thị phần (%)', 'Doanh thu (tr₫)', 'Lợi nhuận (tr₫)', 'Số dư (tr₫)', 'OEE', 'Lỗi (%)', 'Quick ratio', 'Nộp lúc'])];
    T.forEach(t => t.rs.forEach(r => { const j = r0(r), d = j.decision || j.decisions || j.input || {};
      s2.push(row([t.name, r.round_number, j.eventId || '', d.price ?? d.gia ?? '', d.marketing ?? '', d.production ?? '', d.rd ?? '', d.workers ?? '', d.funding ?? '', +(+j.share || 0).toFixed(1), Math.round(+j.revenue || 0), +(+j.netProfit || 0).toFixed(1), Math.round(+j.balance || 0), j.oee ?? '', j.defect ?? '', j.quickRatio ?? '', new Date(r.created_at).toLocaleString('vi-VN')])); }));
    const s3 = [row(['Sinh viên', 'Doanh nghiệp', 'Quốc gia xuất phát', 'Điểm tổng /100', 'Chiều thấp nhất', 'Lựa chọn Vững', 'Số sự kiện', 'Quý âm tiền', 'A1 /5', 'A2 /1', 'A3 /2', 'A4a /1,5', 'A4b /0,5', 'Tổng /10', 'Điểm chữ', 'Thang 4', 'Tích lũy', 'Nộp lúc'])]
      .concat((BP || []).filter(r => !/^HC Mini/.test(r.company || '')).map(r => { const a = bpGrade(r), d = r.detail_json || {}; return row([r.player_name || 'Ẩn danh', r.company || '', d.home || '', r.total_score ?? '', Math.round(a.lo), a.solid ?? '', a.picks ?? '', a.negQ ?? '',
        r1(a.a1), r1(a.a2), r1(a.a3), r1(a.a4a), r1(a.a4b), rnd1(a.total), letter(a.total).l, letter(a.total).g4, letter(a.total).pass ? 'Đạt' : 'Không', new Date(r.created_at).toLocaleString('vi-VN')]); }));
    const s4 = [row(['Đội', 'Thành viên', 'Email', 'Vai', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'Vòng tham gia', 'Vòng được áp dụng', 'Lần Nếu–Thì', 'B5 cá nhân /1,5', 'Tổng cá nhân /10', 'Điểm chữ', 'Thang 4', 'Tích lũy'])]
      .concat((MB || []).map(m => { const g = G.find(x => x.name === m.team), tot = g ? g.total - g.b5 + m.b5 : m.b5, L = letter(tot);
        return row([m.team, m.name, m.email, m.role].concat(m.dots.map(d => d === 2 ? 'Áp dụng' : d === 1 ? 'Tham gia' : ''), [m.p, m.a, m.whatif, r1(m.b5), rnd1(tot), L.l, L.g4, L.pass ? 'Đạt' : 'Không'])); }));
    const s5 = [row(['Nhóm/Đội', 'MSSV', 'Họ và tên', 'Email', 'Quốc gia xuất phát', 'Số thị trường đầu tư', 'Hồ sơ nhà đầu tư', 'Điểm /10', 'Điểm chữ', 'Thang 4', 'Tích lũy', 'Nộp lúc'])]
      .concat(miniExport(BP, roster).map(r => row([r.group, r.mssv, r.name, r.email, r.home, r.markets, r.profile, r.total, r.letter, r.g4, r.pass ? 'Đạt' : 'Không', r.when])));
    const s6 = [row(['Đội', 'Chỉ số đồng đội /100', 'Mức rubric', 'Thành viên', 'Vai', 'Đề xuất', 'Biên bản', 'Nếu–Thì', 'Hỏi Lumina', 'Chốt vòng', 'Vòng thấu chi', 'Điểm tham gia /100'])]
      .concat((AC || []).flatMap(t => { const lv = rubricLevel(t.balance, rubric);
        return t.members.map(m => row([t.team, t.balance, lv.label, m.name, m.role, m.proposals, m.minutes, m.whatif, m.lumina, m.commits, m.overdraftRounds, m.score])); }));
    const xml = `<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">${sheet('Bật Nghiệp', s1)}${sheet('Quyết định theo vòng', s2)}${sheet('Hộ Chiếu', s3)}${sheet('Thành viên', s4)}${sheet('Hộ Chiếu Mini', s5)}${sheet('Sổ điểm', s6)}</Workbook>`;
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([xml], { type: 'application/vnd.ms-excel' })); a.download = `BizOn-${code}-so-diem.xls`; document.body.appendChild(a); a.click(); a.remove();
  }
  const EVENTS = [['', 'Theo kịch bản (không can thiệp)'], ['EV_STABLE', '🌤️ Thị trường ổn định'], ['EV_GOLDEN', '🌟 Cơ hội vàng – tổng cầu tăng'], ['EV_PRICEWAR', '⚔️ Cạnh tranh về giá – nhạy giá'], ['EV_RECESSION', '⚡ Khủng hoảng năng lượng'], ['EV_SUPPLY', '🚢 Khủng hoảng chuỗi cung ứng'], ['EV_MILESTONE', '🐉 Việt Nam hóa Rồng']];
  /* Dòng thời gian theo đội × vòng (đặc tả 007, câu chuyện 3): đề xuất theo vai → Nếu–Thì → Lumina → lý do → quyết định → kết quả.
   * Chỉ đọc nhật ký đội (bizon_member_log, chủ lớp xem) và lượt nộp; không chấm điểm. */
  function timeline(log, T) {
    const byTeam = {}, label = {};
    (log || []).forEach(l => { const k = tkey(l.team_name); if (!(k in label)) label[k] = String(l.team_name || '').trim(); (byTeam[k] = byTeam[k] || []).push(l); });
    (T || []).forEach(t => { const k = tkey(t.name); if (!(k in label)) label[k] = t.name; byTeam[k] = byTeam[k] || []; });
    return Object.keys(byTeam).sort().map(k => {
      const L = byTeam[k].slice().sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || '')));
      const t = (T || []).find(x => tkey(x.name) === k), rounds = [];
      for (let r = 1; r <= 6; r++) {
        const Lr = L.filter(l => +l.round_number === r), sub = t && (t.rs || []).find(s => +s.round_number === r);
        if (!Lr.length && !sub) continue;
        const n = kind => Lr.filter(l => l.kind === kind).length;
        const commits = Lr.filter(l => l.kind === 'commit' && !isReason(l)), why = Lr.filter(isReason);
        const lastC = commits[commits.length - 1], lastW = why[why.length - 1], res = sub ? r0(sub) : null;
        const num = v => (v == null || v === '' || isNaN(+v)) ? null : +v;
        rounds.push({
          round: r,
          proposals: Lr.filter(l => l.kind === 'proposal').map(l => l.role),
          whatif: n('whatif'), lumina: n('lumina'), minutes: n('minutes'),
          reasons: lastW ? ((lastW.payload || {}).reasons || []).slice(0, 2).map(String) : [],
          note: lastW ? String((lastW.payload || {}).note || '').slice(0, 120) : '',
          committed: !!(lastC || sub),
          decision: lastC ? lastC.payload : (res && (res.decisions || res.decision)) || null,
          profit: res ? num(res.netProfit) : (lastC ? num((lastC.payload || {}).netProfit) : null),
          share: res ? num(res.share) : null,
        });
      }
      return { team: label[k], rounds };
    });
  }

  window.BizOnInstructorPage = { timeline, money, f1, letter, members, autoNote, teams, grades, bpGrade, miniGrade, parseRoster, rosterGroup, miniExport, decRows, xls, caseTaskCsv, EVENTS, memberActivity, rubricLevel };
})();
