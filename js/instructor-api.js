/* BizOn — API giảng viên (Supabase Auth + RPC). Dùng chung cho Trang Giảng viên.
 * Nếu backend tắt hoặc chọn "Dùng thử", chạy dữ liệu mẫu trong bộ nhớ (DEMO-2026). */
(function () {
  const cfg = () => window.BIZON_BACKEND || {};
  const base = () => (cfg().url || '').replace(/\/$/, '');
  const SKEY = 'bizon-instructor-session';
  let session = null, demo = false;
  try { session = JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch (e) {}
  const saveS = s => { session = s; try { s ? localStorage.setItem(SKEY, JSON.stringify(s)) : localStorage.removeItem(SKEY); } catch (e) {} };

  async function auth(path, body) {
    const r = await fetch(base() + '/auth/v1/' + path, { method: 'POST', headers: { apikey: cfg().anonKey, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error_description || j.msg || j.message || ('Lỗi đăng nhập ' + r.status));
    return j;
  }
  async function authPut(path, tok, body) {
    const r = await fetch(base() + '/auth/v1/' + path, { method: 'PUT', headers: { apikey: cfg().anonKey, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error_description || j.msg || j.message || ('Lỗi ' + r.status));
    return j;
  }
  const keep = j => saveS({ access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, email: j.user && j.user.email });
  async function token() {
    if (!session) throw new Error('Chưa đăng nhập.');
    if (Date.now() > session.exp - 60000) keep(await auth('token?grant_type=refresh_token', { refresh_token: session.refresh }));
    return session.access;
  }
  async function rpc(fn, args) {
    const r = await fetch(base() + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: cfg().anonKey, Authorization: 'Bearer ' + await token(), 'Content-Type': 'application/json' }, body: JSON.stringify(args || {}) });
    const j = await r.json().catch(() => null);
    if (!r.ok) throw new Error((j && (j.message || j.hint)) || ('Lỗi máy chủ ' + r.status));
    return j;
  }

  // ---------- dữ liệu mẫu ----------
  const D = { classes: [{ class_code: 'DEMO-2026', created_at: new Date().toISOString() }], controls: { locked_round: null, forced_event: null, message: '', journey_carry: null, explain_hidden: null }, grants: [], journey: [], caseTasks: [], scores: {}, subs: [], feedback: [], exam: null, cert: { course_code: '', course_name: 'BizOn Bật Nghiệp', course_dates: '', org_name: '', org_sub: '', org_logo: '', org_logo2: '', signer_name: '', signer_title: '', signer_sig: '' }, rubric: { level1: 'Rất cân bằng', level2: 'Khá cân bằng', level3: 'Lệch rõ', level4: 'Lệch nhiều' } };
  (function seed() {
    const T = [['Đội Rồng Vàng', 1.0], ['Đội Sông Hậu', 0.9], ['Đội Miệt Vườn', 0.8], ['Đội Phù Sa', 1.1], ['Đội Gốm Đỏ', 0.7]];
    T.forEach(([n, k], ti) => { const rounds = 6 - (ti % 3); for (let r = 1; r <= rounds; r++) {
      const price = 140 + ((ti * 7 + r * 5) % 40), mkt = 50 + ((ti * 11 + r * 9) % 60), share = +(16 + k * r * 1.6 + (ti % 2 ? -1.2 : 1.1)).toFixed(1), np = +(k * 60 + r * 18 - (ti === 4 ? 70 : 0)).toFixed(1);
      D.subs.push({ team_name: n, round_number: r, created_at: new Date(Date.now() - (60 - r * 8 - ti) * 60000).toISOString(),
        result_hash: 'demo-' + ti + '-' + r,
        // Các chỉ số vận hành cho Trợ lý giảng viên (nhan-xet-vong.html): mỗi đội lệch một kiểu để bảng nháp có đủ tín hiệu.
        result_json: { round: r, share, netProfit: np, revenue: Math.round((1300 + r * 220) * k), balance: Math.round(500 + r * 60 * k), win: share > 20 && np > 0,
          quickRatio: +(ti === 2 ? 0.78 + r * 0.01 : 1.1 + k * 0.2).toFixed(2), sold: Math.round(8000 * k + r * 300), lostSales: ti === 1 ? 900 + r * 40 : 120,
          defect: ti === 3 ? 5.1 : +(2 + (r % 3) * 0.4).toFixed(1), oee: ti === 0 ? 88 : 80, rivalTopShare: 30,
          decisions: { price, marketing: ti === 4 && r > 1 ? mkt + 60 * r : mkt },
          decision: { price, marketing: mkt, production: 900 + r * 120, rd: 20 + ti * 4, workers: 8 + r, training: 5 + ti, funding: r % 2 ? 'equity' : 'loan' } } }); } });
  })();
  // Ghi một dòng nhận xét vào bộ nhớ, cùng luật phiên bản với bizon_feedback_send / bizon_feedback_set_state.
  function demoFb(team, round, prev, row) {
    const cur = D.feedback.filter(f => f.team_name === team && f.round_number === round).reduce((m, f) => Math.max(m, f.phien_ban), 0);
    if (cur !== prev) throw new Error('Nhận xét này vừa được cập nhật ở nơi khác. Tải lại trang rồi làm tiếp.');
    if (row.trang_thai === 'da_gui' && !row.noi_dung) throw new Error('Nhận xét đang trống.');
    const sub = D.subs.filter(s => s.team_name === team && s.round_number === round).pop();
    const now = new Date().toISOString();
    const f = Object.assign({ id: 'demo-fb-' + (D.feedback.length + 1), class_code: 'DEMO-2026', team_name: team, round_number: round, phien_ban: prev + 1, result_hash: sub ? sub.result_hash : null, created_at: now, updated_at: now }, row);
    D.feedback.push(f); return Object.assign({}, f);
  }
  const dRows = code => D.subs.filter(s => code === 'DEMO-2026');
  const MIG = 'Cần chạy migration supabase/migrations/20260928000000_class_controls.sql trong Supabase SQL Editor để dùng Khóa vòng / Cấp vốn / Biến cố / Chấm điểm.';
  const missing = e => /Could not find the function|PGRST202|schema cache/i.test((e && e.message) || '');
  const guard = async p => { try { return await p; } catch (e) { if (missing(e)) { api.needsMigration = true; throw new Error(MIG); } throw e; } };

  const ADMIN_EMAILS = ['thuyhuongctu@gmail.com', 'patu@ctu.edu.vn'];
  var api = {
    get demo() { return demo; },
    get email() { return demo ? 'khach@demo' : session && session.email; },
    get signedIn() { return demo || !!session; },
    get backendOn() { return !!(cfg().enabled && cfg().url && cfg().anonKey); },
    get isAdmin() { return ADMIN_EMAILS.includes(String(api.email || '').toLowerCase()); },
    useDemo() { demo = true; },
    async signIn(email, password) { demo = false; keep(await auth('token?grant_type=password', { email, password })); },
    async signUp(email, password) { const j = await auth('signup', { email, password }); if (j.access_token) keep(j); return !!j.access_token; },
    signOut() { demo = false; saveS(null); },
    async resetPassword(email) { return auth('recover?redirect_to=' + encodeURIComponent(location.href.split('#')[0]), { email }); },
    async completeRecovery(recoveryToken, password) { return authPut('user', recoveryToken, { password }); },
    async myClasses() { return demo ? D.classes : rpc('bizon_my_classes'); },
    async claimClass(code) { code = String(code || '').trim().toUpperCase(); if (demo) { if (!D.classes.some(c => c.class_code === code)) D.classes.unshift({ class_code: code, created_at: new Date().toISOString() }); return true; } return rpc('bizon_claim_class', { p_class_code: code }); },
    async deleteClass(code) { code = String(code || '').trim().toUpperCase(); if (demo) { const i = D.classes.findIndex(c => c.class_code === code); if (i >= 0) D.classes.splice(i, 1); return true; } return rpc('bizon_delete_class', { p_class_code: code }); },
    async adminAllClasses() { return demo ? [] : rpc('bizon_admin_all_classes'); },
    // Giấy phép (đặc tả 013, migration 20261201000000_giay_phep.sql): quản trị xem, tạo, gắn lớp, đổi ngày bật khóa.
    // Chưa áp migration thì giayPhepDs trả null để trang báo «cần áp migration», không làm hỏng mục Quản trị.
    async giayPhepDs() { if (demo) return []; try { return (await rpc('bizon_admin_giay_phep_ds')) || []; } catch (e) { if (missing(e)) return null; throw e; } },
    async giayPhepLuu(p) { return rpc('bizon_admin_giay_phep_luu', { p }); },
    async giayPhepGanLop(code, id) { return rpc('bizon_admin_giay_phep_gan_lop', { p_class_code: String(code || '').trim().toUpperCase(), p_giay_phep: id }); },
    async datNgayBatKhoa(ngay) { return rpc('bizon_admin_dat_ngay_bat_khoa', { p_ngay: ngay }); },
    async giayPhepLopToi() { if (demo) return []; try { return (await rpc('bizon_giay_phep_lop_toi')) || []; } catch (e) { if (missing(e)) return []; throw e; } },
    needsMigration: false, migrationNote: MIG,
    async submissions(code) { if (demo) return dRows(code);
      try { return await rpc('bizon_submissions_v2', { p_class_code: code }); }
      catch (e) { if (!missing(e)) throw e; api.needsMigration = true;
        const rows = await rpc('bizon_feed_v2', { p_class_code: code, p_limit: 1000 }) || [];
        const seen = {}; return rows.filter(r => { const k = r.team_name + '#' + r.round_number; if (seen[k]) return false; seen[k] = 1; return true; })
          .map(r => ({ team_name: r.team_name, round_number: r.round_number, created_at: r.created_at, result_json: { share: +r.share || 0, netProfit: +r.net_profit || 0 } })); } },
    async state(code) { if (demo) return { controls: D.controls, grants: D.grants, scores: Object.values(D.scores) };
      try { return (await rpc('bizon_class_state_v2', { p_class_code: code })) || {}; } catch (e) { if (missing(e)) { api.needsMigration = true; return {}; } throw e; } },
    async setControls(code, c) { if (demo) { Object.assign(D.controls, c); return true; }
      return guard(rpc('bizon_set_controls', { p_class_code: code, p_locked_round: c.locked_round ?? null, p_forced_event: c.forced_event || '', p_forced_event_round: c.forced_event_round ?? null, p_message: c.message || '' })); },
    // Hành trình 3 bậc (J7): cờ hành trang của lớp và hộ chiếu đã đồng bộ (migration 20261026000000_journey_passports.sql)
    async setJourneyCarry(code, on) { if (demo) { D.controls.journey_carry = !!on; return true; }
      return guard(rpc('bizon_set_journey_carry', { p_class_code: code, p_on: !!on })); },
    async setExplainHidden(code, on) { if (demo) { D.controls.explain_hidden = !!on; return true; }
      return guard(rpc('bizon_set_explain_hidden', { p_class_code: code, p_on: !!on })); },
    async surveyExport(code) { if (demo) return []; try { return (await rpc('bizon_survey_export_v2', { p_class_code: code })) || []; } catch (e) { if (missing(e)) return []; throw e; } },
    async caseTasks(code) { if (demo) return D.caseTasks; try { return (await rpc('bizon_case_task_class', { p_class_code: code })) || []; } catch (e) { if (missing(e)) return []; throw e; } },
    async journeyPassports(code) { if (demo) return D.journey; try { return (await rpc('bizon_journey_class', { p_class_code: code })) || []; } catch (e) { if (missing(e)) return []; throw e; } },
    async setExam(code, ex) { if (demo) { D.exam = ex; return true; }
      return guard(rpc('bizon_set_exam', { p_class_code: code, p_active: !!ex.active, p_start_at: ex.start_at || null, p_setup_min: ex.setup_min ?? 10, p_round_min: ex.round_min ?? 8, p_capital: ex.capital ?? 500 })); },
    async examFeed(code) { if (demo) return { now: new Date().toISOString(), exam: D.exam }; try { return (await rpc('bizon_exam_feed', { p_class_code: code })) || {}; } catch (e) { if (missing(e)) return {}; throw e; } },
    async setCertConfig(code, c) { if (demo) { Object.assign(D.cert, c); return true; }
      return guard(rpc('bizon_set_cert_config', { p_class_code: code, p_course_code: c.course_code || '', p_course_name: c.course_name || '', p_course_dates: c.course_dates || '' })); },
    async setCertIssuer(code, c) { if (demo) { Object.assign(D.cert, c); return true; }
      return guard(rpc('bizon_set_cert_issuer', { p_class_code: code, p_org_name: c.org_name || '', p_org_sub: c.org_sub || '', p_org_logo: c.org_logo || '', p_org_logo2: c.org_logo2 || '', p_signer_name: c.signer_name || '', p_signer_title: c.signer_title || '', p_signer_sig: c.signer_sig || '' })); },
    // Chữ ký thật lưu kín theo lớp (20261115010000_chu_ky_luu_kin.sql): chỉ chủ lớp/quản trị đọc, ghi; không qua feed công khai.
    async getCertSignature(code) { if (demo) return D.sig || ''; try { return (await rpc('bizon_get_cert_signature', { p_class_code: code })) || ''; } catch (e) { if (missing(e)) return ''; throw e; } },
    async setCertSignature(code, sig) { if (demo) { D.sig = sig || ''; return true; } return guard(rpc('bizon_set_cert_signature', { p_class_code: code, p_sig: sig || '' })); },
    async certFeed(code) { if (demo) return D.cert; try { return (await rpc('bizon_cert_feed', { p_class_code: code })) || D.cert; } catch (e) { if (missing(e)) return D.cert; throw e; } },
    async grant(code, team, amount, reason) { if (demo) { D.grants.unshift({ team_name: team, amount, reason, created_at: new Date().toISOString() }); return true; } return guard(rpc('bizon_grant', { p_class_code: code, p_team_name: team, p_amount: amount, p_reason: reason || '' })); },
    async saveScore(code, team, reasoning, teamwork, note) { if (demo) { D.scores[team] = { team_name: team, reasoning, teamwork, note }; return true; } return guard(rpc('bizon_save_score', { p_class_code: code, p_team_name: team, p_reasoning: reasoning, p_teamwork: teamwork, p_note: note || '' })); },
    async memberLog(code) { if (demo) return []; try { return (await rpc('bizon_member_log', { p_class_code: code })) || []; } catch (e) { if (missing(e)) return []; throw e; } },
    async rubricFeed(code) { if (demo) return D.rubric; try { return (await rpc('bizon_rubric_config_feed', { p_class_code: code })) || D.rubric; } catch (e) { if (missing(e)) return D.rubric; throw e; } },
    async setRubricConfig(code, r) { if (demo) { Object.assign(D.rubric, r); return true; }
      return guard(rpc('bizon_set_rubric_config', { p_class_code: code, p_level1: r.level1 || '', p_level2: r.level2 || '', p_level3: r.level3 || '', p_level4: r.level4 || '' })); },
    // Màn hình lớp học: bảng Bến Phù Sa của lớp (ft_class_leaderboard, migration 20261002000000_ft_leaderboard.sql)
    async ftBoard(code) { if (demo) return []; try { return (await rpc('ft_class_leaderboard', { p_class_code: code })) || []; } catch (e) { if (missing(e)) return []; throw e; } },
    // Tiến độ đang chơi (migration 20261103000000_live_progress.sql); chưa áp migration thì trả rỗng
    async liveProgress(code, game) { if (demo) return []; try { return (await rpc('bizon_live_progress_class', { p_class_code: code, p_game: game })) || []; } catch (e) { if (missing(e)) return []; throw e; } },
    // Trợ lý giảng viên: nhận xét cuối vòng (migration 20261106000000_class_feedback.sql). Dùng thử thì giữ trong bộ nhớ.
    async feedbackClass(code) {
      if (demo) return { feedback: D.feedback.slice(), hashes: D.subs.map(s => ({ team_name: s.team_name, round_number: s.round_number, result_hash: s.result_hash })) };
      try { return (await rpc('bizon_feedback_class', { p_class_code: code })) || { feedback: [], hashes: [] }; } catch (e) { if (missing(e)) { api.needsMigration = true; return { feedback: [], hashes: [], missing: true }; } throw e; } },
    async feedbackSend(code, team, round, text, lang, canCu, prev) {
      if (demo) return demoFb(team, round, prev, { trang_thai: 'da_gui', noi_dung: String(text || '').trim(), ngon_ngu: lang === 'en' ? 'en' : 'vi', can_cu: canCu || null, da_sua: D.feedback.some(f => f.team_name === team && f.round_number === round && f.trang_thai !== 'bo') });
      return guard(rpc('bizon_feedback_send', { p_class_code: code, p_team_name: team, p_round: round, p_noi_dung: text, p_ngon_ngu: lang, p_can_cu: canCu || null, p_phien_ban_truoc: prev })); },
    async feedbackSetState(code, team, round, state, prev) {
      if (demo) {
        if (state === 'thu_hoi') { const f = D.feedback.find(x => x.team_name === team && x.round_number === round && x.phien_ban === prev); if (!f || f.trang_thai !== 'da_gui') throw new Error('Chỉ thu hồi được nhận xét đang gửi.'); f.trang_thai = 'thu_hoi'; f.updated_at = new Date().toISOString(); return Object.assign({}, f); }
        return demoFb(team, round, prev, { trang_thai: 'bo', noi_dung: '', ngon_ngu: 'vi', can_cu: null, da_sua: false });
      }
      return guard(rpc('bizon_feedback_set_state', { p_class_code: code, p_team_name: team, p_round: round, p_trang_thai: state, p_phien_ban_truoc: prev })); },
    async bpResults(code) { if (demo) return []; try { return (await rpc('bizon_bp_results', { p_class_code: code })) || []; } catch (e) { if (missing(e)) return []; throw e; } },
  };
  window.BizOnInstructor = api;
})();
