/* BizOn – Cổng «Cần mã lớp» ở cửa các game trả phí (đặc tả specs/013-mien-phi-giay-phep, câu chuyện 3, PR 3).
 * © 2026 Đỗ Thùy Hương & Phan Anh Tú.
 *
 * Gắn bằng MỘT dòng trước </body>, không sửa mã của trang (FR-011):
 *   <script src="js/cong-giay-phep.js" defer data-game="bat-nghiep"></script>
 * data-game: bat-nghiep | hcth | hcsr | hanh-trinh | lab | pitch | lop-hoc.
 *
 * - Trước ngày bật khóa (máy chủ trả ngày_bat_khoa, mặc định 02/12/2026): chỉ hiện một dòng báo ngắn, không chặn,
 *   không bắt chuột (pointer-events: none), tự ẩn sau 8 giây, mỗi máy một lần trong 7 ngày.
 * - Từ ngày bật: có quyền nhớ còn hạn (≤ 10 ngày từ lần xác nhận, ≤ hạn giấy phép, đúng game) thì vào thẳng và làm mới
 *   ngầm; không thì thử mã ở ?lop= và các mã lớp đã lưu (khóa *-class của cổng đăng nhập game), gọi bizon_kiem_quyen;
 *   vẫn không được thì phủ màn «Cần mã lớp» (Shadow DOM, role=dialog, giữ tiêu điểm trong cổng).
 * - Máy chủ chưa có hàm (chưa áp migration): coi như trước ngày bật. Lỗi mạng: báo và cho thử lại, không treo.
 * - Bản app Android (trình duyệt mở từ android-app://, hoặc ?app=android): không hiện giá, không có đường dẫn mua (FR-010).
 * - Trên máy thử (127.0.0.1, localhost) cổng chỉ chạy khi có ?cong_ngay=YYYY-MM-DD, để các bài test khác không phụ thuộc
 *   ngày chạy. Đây là «khóa cửa lịch sự»: bảo vệ thật nằm ở máy chủ (lớp phải có giấy phép mới nhận được bài nộp) và LICENSE.
 */
(function (root) {
  'use strict';
  var GAMES = ['bat-nghiep', 'hcth', 'hcsr', 'hanh-trinh', 'lab', 'pitch', 'lop-hoc'];
  var NGAY_BAT_MAC_DINH = '2026-12-02', HAN_NHO_MAC_DINH = 10, CAU_HINH_CU = 6;   // 02/12/2026: chị cho khóa sớm từ hôm nay (trước là 04/01/2027)
  var KHOA_QUYEN = 'bizon-quyen-v1', KHOA_CAU_HINH = 'bizon-cong-cau-hinh', KHOA_BAO = 'bizon-cong-bao-luc';

  // ---------- hàm thuần (test trong Node: require('js/cong-giay-phep.js').core) ----------
  var core = {
    GAMES: GAMES,
    normCode: function (s) { var c = String(s == null ? '' : s).trim().toUpperCase(); return /^[A-Z0-9_-]{3,40}$/.test(c) ? c : ''; },
    // Ngày dùng để xét: ngày thật theo giờ máy; trên máy thử chỉ có khi ?cong_ngay= hợp lệ (null = cổng không chạy).
    homNay: function (now, search, host) {
      var m = /[?&]cong_ngay=(\d{4}-\d{2}-\d{2})(?:&|$)/.exec(search || '');
      if (/^(127\.0\.0\.1|localhost|\[::1\])$/.test(host || '')) return m ? m[1] : null;
      var d = now || new Date();
      return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    },
    // Cấu hình ngày bật đã lưu trên máy có cần hỏi lại máy chủ không (chưa có, không có dấu thời gian, hoặc cũ hơn CAU_HINH_CU giờ)
    cauHinhCu: function (c, now) { return !c || !c.ngay_bat_khoa || !c.luc || now - c.luc > CAU_HINH_CU * 3600e3; },
    congNgay: function (ngay, so) { var d = new Date(ngay + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + so); return d.toISOString().slice(0, 10); },
    // Quyền nhớ trên máy còn dùng được cho game này hôm nay?
    quyenHopLe: function (q, game, homNay, hanNho) {
      if (!q || !q.ma || !Array.isArray(q.games) || q.games.indexOf(game) < 0 || !q.xac_nhan) return false;
      if (q.het_han && homNay > q.het_han) return false;
      return homNay <= core.congNgay(q.xac_nhan, hanNho || HAN_NHO_MAC_DINH);
    },
    // Mã lớp để thử, theo thứ tự: ?lop= rồi các mã lớp cổng đăng nhập game đã lưu (khóa *-class); bỏ trùng, tối đa 3.
    maUngVien: function (search, entries) {
      var out = [], add = function (c) { c = core.normCode(c); if (c && out.indexOf(c) < 0) out.push(c); };
      var m = /[?&]lop=([^&#]*)/.exec(search || ''); if (m) { try { add(decodeURIComponent(m[1])); } catch (e) {} }
      (entries || []).forEach(function (kv) { if (/(^|-)class$/.test(kv[0])) add(kv[1]); });
      return out.slice(0, 3);
    },
    // Kết quả bizon_kiem_quyen → được vào hay lý do không được.
    xet: function (kq, game) {
      if (!kq) return { vao: false, ly_do: 'mang' };
      if (!kq.hop_le) return { vao: false, ly_do: kq.ly_do || 'khong_co', het_han: kq.het_han };
      if (!Array.isArray(kq.games) || kq.games.indexOf(game) < 0) return { vao: false, ly_do: 'khong_mo_game' };
      return { vao: true };
    },
    laApp: function (referrer, search) { return /^android-app:\/\//.test(referrer || '') || /[?&]app=android(&|$)/.test(search || ''); },
    TEN: {
      'bat-nghiep': ['Bật Nghiệp', 'Bật Nghiệp'], hcth: ['Hộ Chiếu Thương Hiệu', 'Brand Passport'], hcsr: ['Hộ Chiếu Sầu Riêng', 'Durian Passport'],
      'hanh-trinh': ['Hành trình 3 bậc', 'the 3-Level Journey'], lab: ['Lab này', 'this Lab'], pitch: ['Phòng luyện pitch', 'the Pitch Room'], 'lop-hoc': ['Màn hình lớp học', 'the Classroom Screen']
    },
    cau: function (key, en, game, them) {
      var ten = (core.TEN[game] || ['Game này', 'This game'])[en ? 1 : 0], ngay = them ? core.ngayDep(them, en) : '';
      var T = {
        tieuDe: ['Cần mã lớp', 'Class code needed'],
        moDau: [ten + ' dành cho lớp học có giấy phép BizOn. Nhập mã lớp thầy cô đã gửi để vào chơi.', ten.charAt(0).toUpperCase() + ten.slice(1) + ' is for classes with a BizOn licence. Enter the class code your instructor gave you.'],
        oNhap: ['Mã lớp, ví dụ KT330H-HK2', 'Class code, e.g. KT330H-HK2'],
        nut: ['Mở game', 'Open game'], thuLai: ['Thử lại', 'Try again'], dangKiem: ['Đang kiểm tra mã lớp…', 'Checking the class code…'],
        mienPhi: ['🛶 Chơi Bến Phù Sa miễn phí', '🛶 Play Bến Phù Sa for free'], goi: ['Thầy cô: xem gói cho nhà trường →', 'Instructors: see packages for institutions →'],
        app: ['Nhập mã lớp do trường cấp.', 'Enter the class code from your school.'],
        khong_co: ['Không tìm thấy mã lớp này. Kiểm tra lại chữ và số, hoặc hỏi thầy cô.', 'This class code was not found. Check it again or ask your instructor.'],
        het_han: ['Mã lớp này đã hết hạn giấy phép' + (ngay ? ' ngày ' + ngay : '') + '. Thầy cô cần gia hạn.', 'This class code’s licence expired' + (ngay ? ' on ' + ngay : '') + '. Your instructor needs to renew it.'],
        qua_nhieu_lan: ['Nhập sai quá nhiều lần. Thử lại sau 10 phút.', 'Too many wrong attempts. Try again in 10 minutes.'],
        khong_mo_game: ['Mã lớp này không mở ' + ten + '. Hỏi thầy cô game của lớp.', 'This class code does not unlock ' + ten + '. Ask your instructor which game your class uses.'],
        mang: ['Không kết nối được máy chủ. Lần đầu xác nhận mã lớp cần có mạng.', 'Could not reach the server. The first check of a class code needs a connection.'],
        trong: ['Hãy nhập mã lớp.', 'Please enter a class code.'],
        sapKhoa: ['Từ ' + ngay + ', ' + ten + ' cần mã lớp của thầy cô. Gói Khám phá (Bến Phù Sa, Arcade, CVP Lab) vẫn miễn phí.', 'From ' + ngay + ', ' + ten + ' needs a class code from your instructor. The Discovery Pack (Bến Phù Sa, Arcade, CVP Lab) stays free.']
      };
      return (T[key] || ['', ''])[en ? 1 : 0];
    },
    ngayDep: function (iso, en) { var p = String(iso).split('-'); return p.length === 3 ? (en ? (+p[2]) + '/' + (+p[1]) + '/' + p[0] : p[2] + '/' + p[1] + '/' + p[0]) : iso; }
  };
  if (typeof module === 'object' && module.exports) { module.exports = { core: core }; return; }

  // ---------- trên trình duyệt ----------
  var doc = root.document, script = doc.currentScript;
  var game = script && script.getAttribute('data-game');
  if (!game || GAMES.indexOf(game) < 0) return;
  var goc = new URL('../', script.src).href;   // gốc trang web (tệp này nằm trong js/)
  // root.__bizonCong: 'tat' | 'bao' | 'vao' | 'cong' – cổng đã xét xong (để test và trang khác biết, không dùng để mở khóa)
  var xong = function (v) { root.__bizonCong = v; };
  var homNay = core.homNay(new Date(), location.search, location.hostname);
  if (!homNay) return xong('tat');
  var LS = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    entries: function () { var o = []; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); o.push([k, localStorage.getItem(k)]); } } catch (e) {} return o; }
  };
  var en = function () { try { return (localStorage.getItem('bizon-lang') || doc.documentElement.lang || 'vi').slice(0, 2) === 'en'; } catch (e) { return false; } };
  var cfg = LS.get(KHOA_CAU_HINH) || {}, ngayBat = cfg.ngay_bat_khoa || NGAY_BAT_MAC_DINH, hanNho = cfg.han_nho_ngay || HAN_NHO_MAC_DINH;
  var B = root.BIZON_BACKEND || {}, URL_ = (B.url || 'https://ceytblfelodpnudomccn.supabase.co').replace(/\/$/, ''), KEY = B.anonKey || 'sb_publishable_5FPpCma_dVUs05K4hvahzQ_Yeq0bLJt';

  function hoi(ma) {   // → kết quả, 'thieu-ham' (chưa áp migration) hoặc null (lỗi mạng / máy chủ)
    var ctl = root.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, 5000);
    return fetch(URL_ + '/rest/v1/rpc/bizon_kiem_quyen', { method: 'POST', signal: ctl && ctl.signal, headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_ma: ma }) })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (j) {
        if (r.status === 404 || (j && /PGRST202|Could not find the function/.test(JSON.stringify(j)))) return 'thieu-ham';
        if (!r.ok || !j) return null;
        if (j.ngay_bat_khoa) { cfg = { ngay_bat_khoa: j.ngay_bat_khoa, han_nho_ngay: j.han_nho_ngay || HAN_NHO_MAC_DINH, luc: Date.now() }; LS.set(KHOA_CAU_HINH, cfg); }
        return j; }); })
      .catch(function () { return null; }).then(function (x) { clearTimeout(t); return x; });
  }
  function luu(ma, kq) { LS.set(KHOA_QUYEN, { ma: ma, games: kq.games, het_han: kq.het_han || null, xac_nhan: homNay }); }

  // ---------- giao diện (Shadow DOM: không đụng CSS, biến của trang) ----------
  var host, sr, dlg;
  var CSS = ':host{all:initial}*{box-sizing:border-box;font-family:"Be Vietnam Pro",system-ui,sans-serif}' +
    '.phu{position:fixed;inset:0;z-index:2147483000;background:rgba(3,40,44,.72);display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto}' +
    '.the{width:100%;max-width:420px;background:#FFFBF4;color:#123B2E;border-radius:24px;padding:22px 20px;box-shadow:0 18px 40px rgba(0,0,0,.35)}' +
    'h2{margin:0 0 8px;font-size:22px;color:#033337}p{margin:0 0 12px;font-size:15px;line-height:1.5}' +
    'input{width:100%;min-height:48px;border:2px solid #9DB8B4;border-radius:14px;padding:10px 12px;font-size:17px;letter-spacing:.04em;text-transform:uppercase;background:#fff;color:#123B2E}' +
    'input:focus,button:focus-visible,a:focus-visible{outline:3px solid #0E7C86;outline-offset:2px}' +
    'button{width:100%;min-height:48px;margin-top:10px;border:0;border-radius:14px;background:#0E7C86;color:#fff;font-size:17px;font-weight:800;cursor:pointer}button[disabled]{opacity:.6}' +
    '.loi{color:#9B2C1F;font-weight:700;min-height:1.4em;margin:8px 0 0;font-size:14px}' +
    'a{display:flex;align-items:center;min-height:44px;color:#0B5F66;font-weight:800;font-size:15px;text-decoration:underline;text-underline-offset:3px}' +
    '.bao{position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483000;margin:0 auto;max-width:560px;background:#033337;color:#fff;border-radius:16px;padding:10px 14px;font-size:14px;line-height:1.45;pointer-events:none;box-shadow:0 8px 20px rgba(0,0,0,.3)}' +
    '@media (prefers-color-scheme:dark){.the{background:#10292B;color:#E8F2EF}h2{color:#fff}input{background:#0B1F21;color:#E8F2EF;border-color:#3D6763}a{color:#7FD3D9}.loi{color:#FFB4A6}}';
  // Trang đóng gói (x-dc bundler) thay cả <html> sau khi tải: cổng tự gắn lại vào trang mới chừng nào còn mở.
  var giu = null, khoaCuon = false;
  function dung() {
    if (host) return; host = doc.createElement('div'); host.id = 'bizon-cong-giay-phep'; doc.body.appendChild(host);
    sr = host.attachShadow({ mode: 'open' }); var st = doc.createElement('style'); st.textContent = CSS; sr.appendChild(st);
    giu = setInterval(function () {
      if (!host) return clearInterval(giu);
      if (!host.isConnected && doc.body) { doc.body.appendChild(host); if (khoaCuon) doc.documentElement.style.overflow = 'hidden'; }
    }, 300);
  }

  function baoSapKhoa() {
    xong('bao'); var lan = LS.get(KHOA_BAO); if (lan && homNay <= core.congNgay(lan, 6)) return;
    LS.set(KHOA_BAO, homNay); dung();
    var d = doc.createElement('div'); d.className = 'bao'; d.setAttribute('role', 'status'); d.textContent = core.cau('sapKhoa', en(), game, ngayBat); sr.appendChild(d);
    setTimeout(function () { d.remove(); if (!dlg) { clearInterval(giu); host.remove(); host = null; } }, 8000);
  }

  function moCong(lyDoDau, het) {
    dung(); var E = en(), app = core.laApp(doc.referrer, location.search);
    var phu = doc.createElement('div'); phu.className = 'phu';
    phu.innerHTML = '<div class="the" role="dialog" aria-modal="true" aria-labelledby="t" aria-describedby="m"><h2 id="t"></h2><p id="m"></p>' +
      '<form novalidate><label for="o" class="sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)"></label><input id="o" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text"><p class="loi" id="l" role="alert"></p><button type="submit" id="n"></button></form>' +
      '<a id="f"></a>' + (app ? '<p id="a"></p>' : '<a id="g"></a>') + '</div>';
    var $ = function (id) { return phu.querySelector('#' + id); };
    $('t').textContent = core.cau('tieuDe', E, game); $('m').textContent = core.cau('moDau', E, game);
    $('o').placeholder = core.cau('oNhap', E, game); phu.querySelector('label').textContent = core.cau('oNhap', E, game);
    $('n').textContent = core.cau('nut', E, game);
    $('f').textContent = core.cau('mienPhi', E, game); $('f').href = goc + 'ben-phu-sa-3d.html';
    if (app) $('a').textContent = core.cau('app', E, game); else { $('g').textContent = core.cau('goi', E, game); $('g').href = goc + 'giai-phap.html'; }
    if (lyDoDau) $('l').textContent = core.cau(lyDoDau, E, game, het);
    sr.appendChild(phu); dlg = phu; xong('cong');
    var cu = doc.documentElement.style.overflow; doc.documentElement.style.overflow = 'hidden'; khoaCuon = true;
    phu.querySelector('form').addEventListener('submit', function (ev) {
      ev.preventDefault(); var ma = core.normCode($('o').value);
      if (!ma) { $('l').textContent = core.cau($('o').value.trim() ? 'khong_co' : 'trong', E, game); return; }
      $('n').disabled = true; $('n').textContent = core.cau('dangKiem', E, game); $('l').textContent = '';
      hoi(ma).then(function (kq) {
        $('n').disabled = false; $('n').textContent = core.cau('nut', E, game);
        if (kq === 'thieu-ham') { xong('vao'); return dong(); }
        var x = core.xet(kq, game);
        if (x.vao) { luu(ma, kq); xong('vao'); return dong(); }
        $('l').textContent = core.cau(x.ly_do, E, game, x.het_han); if (x.ly_do === 'mang') $('n').textContent = core.cau('thuLai', E, game);
      });
    });
    phu.addEventListener('keydown', function (ev) {   // giữ tiêu điểm trong cổng
      if (ev.key !== 'Tab') return; var f = [].slice.call(phu.querySelectorAll('input,button,a[href]')), i = f.indexOf(sr.activeElement);
      if (ev.shiftKey && i <= 0) { ev.preventDefault(); f[f.length - 1].focus(); } else if (!ev.shiftKey && i === f.length - 1) { ev.preventDefault(); f[0].focus(); }
    });
    setTimeout(function () { $('o').focus(); }, 30);
    function dong() { phu.remove(); dlg = null; khoaCuon = false; doc.documentElement.style.overflow = cu; clearInterval(giu); host.remove(); host = null; }
  }

  // ---------- chạy ----------
  function thuLan(ds, i, lyDoCuoi, het) {   // thử lần lượt các mã ứng viên
    if (i >= ds.length) return moCong(lyDoCuoi, het);
    hoi(ds[i]).then(function (kq) {
      if (kq === 'thieu-ham') return xong('vao');
      var x = core.xet(kq, game);
      if (x.vao) { luu(ds[i], kq); return xong('vao'); }
      thuLan(ds, i + 1, lyDoCuoi && lyDoCuoi !== 'mang' ? lyDoCuoi : x.ly_do, x.het_han || het);
    });
  }
  var daHoiNgay = false;
  function chay() {
    // Ngày bật có thể đã đổi trên máy chủ: cấu hình trên máy chưa có, không có dấu thời gian hoặc cũ hơn CAU_HINH_CU giờ thì hỏi máy chủ
    // TRƯỚC (bằng mã đang có, hoặc mã mẫu DEMO-2026 không ghi nhật ký mã sai), rồi mới xét. 02/12/2026: bản cũ chỉ hỏi khi hôm nay còn trước ngày đã nhớ,
    // nên máy đã nhớ 04/01/2027 không bao giờ khóa, còn máy chưa nhớ gì thì theo ngày mặc định dù máy chủ để ngày khác.
    if (!daHoiNgay && core.cauHinhCu(cfg, Date.now())) {
      daHoiNgay = true;
      var q0 = LS.get(KHOA_QUYEN), ds0 = core.maUngVien(location.search, LS.entries());   // có mã thật thì hỏi bằng mã đó (máy chủ trả kèm ngày)
      hoi(ds0[0] || (q0 && q0.ma) || 'DEMO-2026').then(function () { ngayBat = cfg.ngay_bat_khoa || ngayBat; hanNho = cfg.han_nho_ngay || hanNho; chay(); });
      return;
    }
    if (homNay < ngayBat) { baoSapKhoa(); return; }
    var q = LS.get(KHOA_QUYEN), ds = core.maUngVien(location.search, LS.entries());
    if (core.quyenHopLe(q, game, homNay, hanNho) && (!ds.length || ds[0] === q.ma)) {
      xong('vao'); hoi(q.ma).then(function (kq) { if (kq && kq !== 'thieu-ham' && core.xet(kq, game).vao) luu(q.ma, kq); });   // làm mới ngầm
      return;
    }
    if (q && q.ma && ds.indexOf(q.ma) < 0) ds.push(q.ma);
    if (!ds.length) return moCong('');
    thuLan(ds, 0, '', null);
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', chay); else chay();
})(typeof window !== 'undefined' ? window : globalThis);
