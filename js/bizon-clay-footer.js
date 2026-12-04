/* ============================================================================
   BizOn Clay – chân trang đất sét dùng chung cho trang bản đất sét.
   Bơm #clay-footer vào cuối <body>. Nạp SAU bizon-clay-i18n.js.
   ========================================================================== */
(function(){
  if(window.__bizonClayFooter) return; window.__bizonClayFooter = true;
  /* Trang được nhúng trong khung (vd pilot nhúng Learning Edition) dùng menu của trang ngoài */
  try{ if(window.top !== window.self) return; }catch(e){ return; }

  /* Trang ở thư mục con nạp '../js/bizon-clay-footer.js' → gắn tiền tố gốc cho liên kết tương đối */
  var cs = document.currentScript;
  var BASE = cs ? (cs.getAttribute('src') || '').replace(/js\/bizon-clay-footer\.js.*$/, '') : '';
  function u(h){ return /^(?:[a-z]+:|#|\/)/i.test(h) ? h : BASE + h; }

  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]; }); }
  /* Mỗi cột là một <details>: máy tính luôn mở (tiêu đề không bấm được); điện thoại ≤ 560 px gập lại, bấm tiêu đề để mở,
     để 5 cột không làm trang dài thêm nửa màn hình (đặc tả 017, PR 2) */
  function col(titleVi, titleEn, links){
    return '<details class="cf-col" open><summary><h4 data-en="'+esc(titleEn)+'">'+esc(titleVi)+'</h4></summary>'
      + links.map(function(l){ return '<a href="'+u(l.href)+'" data-en="'+esc(l.en)+'">'+esc(l.vi)+'</a>'; }).join('')
      + '</details>';
  }

  var GP = 'https://play.google.com/store/apps/details?id=io.github.thuyhuongctu.bizon';
  /* Chân trang chuẩn quốc tế (đặc tả 017, PR 2 – 02/12/2026): 5 cột khớp 5 nhóm của menu (window.BZ_SITE trong
     js/bizon-clay-nav.js, luôn nạp trước tệp này), hàng mạng xã hội, hàng pháp lý cuối trang.
     Riêng cột «Trò chơi» giữ đúng 5 bản 3D theo Hành trình 3 bậc (chị duyệt 12/11/2026): chân trang là lối vào chơi thẳng.
     Tên tệp có dấu cách thì mã hoá %20. */
  var SITE = window.BZ_SITE || { groups: [], legal: [
      { href:'chinh-sach.html', vi:'Chính sách dữ liệu & quyền riêng tư', en:'Data & privacy policy' },
      { href:'tiep-can.html', vi:'Tuyên bố tiếp cận', en:'Accessibility statement' } ],
    social: [ { id:'youtube', href:'https://www.youtube.com/@jemappellehuong', vi:'Kênh YouTube BizOnland', en:'BizOnland on YouTube' } ] };
  var GAMES_3D = [
    { href:'hub-3d.html', vi:'🧭 Bến BizOn 3D', en:'🧭 BizOn Wharf 3D' },
    { href:'ben-phu-sa-3d.html', vi:'Bến Phù Sa 3D · Bậc 1', en:'Bến Phù Sa 3D · Tier 1' },
    { href:'BizOn%20Game%203D.html', vi:'Bật Nghiệp 3D · Bậc 2', en:'Bật Nghiệp 3D · Tier 2' },
    { href:'Ho%20Chieu%20Thuong%20Hieu%203D.html', vi:'Hộ Chiếu Thương Hiệu 3D · Bậc 3', en:'Brand Passport 3D · Tier 3' },
    { href:'lab/ho-chieu-sau-rieng-3d.html', vi:'Hộ Chiếu Sầu Riêng 3D · Bậc 3', en:'Durian Passport 3D · Tier 3' }
  ];
  /* Trò chơi nhỏ 2D (BizOn Arcade) đặt ở cột «Tài nguyên», như cột «Sáng tạo» trước đây */
  var EXTRA = { 'tai-nguyen': [ { href:'games.html', vi:'BizOn Arcade', en:'BizOn Arcade' } ] };
  var cols = SITE.groups.map(function(g){
    var links = g.id === 'tro-choi' ? GAMES_3D : g.items.concat(EXTRA[g.id] || []);
    return col(g.vi, g.en, links);
  }).join('');
  var social = SITE.social.map(function(x){
    return '<a class="cf-gp cf-'+(x.id === 'youtube' ? 'yt' : esc(x.id))+'" href="'+esc(x.href)+'" target="_blank" rel="noopener" aria-label="'+esc(x.vi)+'" data-en-aria="'+esc(x.en)+'">'
      + '<span data-en="▶ '+esc(x.en)+'">▶ '+esc(x.vi)+'</span></a>';
  }).join('');
  var legal = SITE.legal.map(function(l){ return '<a href="'+u(l.href)+'" data-en="'+esc(l.en)+'">'+esc(l.vi)+'</a>'; }).join('');
  var YEAR = new Date().getFullYear();

  var disVi = 'Trang web chỉ phục vụ mục đích giáo dục và nghiên cứu, không đại diện cho bất kỳ tổ chức chính trị nào. Hình ảnh quốc kỳ, bản đồ chỉ mang ý nghĩa minh họa văn hóa – giáo dục; quần đảo Hoàng Sa và Trường Sa thuộc chủ quyền Việt Nam. Bản đồ dữ liệu dùng ranh giới Natural Earth (dữ liệu công cộng), tham chiếu Bản đồ nền – Hệ thống VNSDI, Bộ Nông nghiệp và Môi trường.';
  var disEn = 'This website serves educational and research purposes only and does not represent any political organization. Flag and map images are cultural and educational illustrations only; the Hoàng Sa and Trường Sa archipelagos are part of Viet Nam. Data maps use Natural Earth boundaries (public domain), referenced against the national basemap of the VNSDI system, Ministry of Agriculture and Environment.';

  var f = document.createElement('footer');
  f.id = 'clay-footer';
  /* Bố cục: khối thương hiệu (logo + mô tả + Google Play + mạng xã hội + ngôn ngữ) | 5 cột theo nhóm menu (2 cột trên điện thoại)
     | dải dưới cùng (hàng pháp lý · bản quyền · DOI · hộp thư, miễn trừ) */
  f.innerHTML =
    '<div class="cf-wave" aria-hidden="true"></div>'
    + '<div class="cf-inner">'
      + '<div class="cf-top">'
        + '<div class="cf-brand">'
          + '<a class="cf-logo" href="'+u('index.html')+'" aria-label="BizOn">Biz<span class="cf-o" aria-hidden="true"></span>n</a>'
          + '<p data-en="Decision simulations for business education – from the Mekong Delta.">Mô phỏng ra quyết định cho giáo dục kinh doanh – từ Đồng bằng sông Cửu Long.</p>'
          + '<a class="cf-gp" href="'+GP+'" target="_blank" rel="noopener" data-en="▶ Get it on Google Play">▶ Tải trên Google Play</a>'
          /* Hàng mạng xã hội (kênh YouTube BizOnland, chị gửi 22/11/2026: MV, video bài học, video hướng dẫn) */
          + '<div class="cf-social" role="group" aria-label="Mạng xã hội" data-en-aria="Social media">' + social + '</div>'
          + '<div class="cf-lang" role="group" aria-label="Ngôn ngữ / Language">'
            + '<button type="button" data-lang="vi" aria-pressed="true">Tiếng Việt</button>'
            + '<button type="button" data-lang="en" aria-pressed="false">English</button>'
          + '</div>'
          /* Đặc tả 020: chọn giao diện Aqua / Đất sét. Ở màn máy tính nút ☰ ẩn, nên chân trang là lối vào chung mọi bề rộng */
          + (window.clayPaletteHtml ? window.clayPaletteHtml('cf-mau') : '')
        + '</div>'
        + '<nav class="cf-cols" aria-label="Liên kết chân trang" data-en-aria="Footer links">' + cols + '</nav>'
      + '</div>'
      + '<div class="cf-bottom">'
        + '<nav class="cf-legal cf-legal-links" aria-label="Pháp lý" data-en-aria="Legal">' + legal + '</nav>'
        + '<div class="cf-legal">'
          + '<span data-en="© '+YEAR+' Bizonland · Do Thuy Huong &amp; Phan Anh Tu · All rights reserved">© '+YEAR+' Bizonland · Đỗ Thùy Hương &amp; Phan Anh Tú · Bảo lưu mọi quyền</span>'
          + '<span><span data-en="Cite as:" data-vi="Trích dẫn:">Trích dẫn:</span> <a href="https://doi.org/10.5281/zenodo.23325489" target="_blank" rel="noopener">doi:10.5281/zenodo.23325489</a></span>'
        + '</div>'
        /* Hộp thư chung là kênh chính; email hai tác giả đi kèm cho liên hệ học thuật/cấp phép */
        + '<div class="cf-legal cf-mail" style="margin-top:6px">'
          + '<span><span data-en="Main inbox:">Hộp thư chung:</span> <a href="mailto:bricoleur@bizonland.com">bricoleur@bizonland.com</a></span>'
          + '<span><span data-en="Authors: Do Thuy Huong">Tác giả: Đỗ Thùy Hương</span> · <a href="mailto:thuyhuongctu@gmail.com">thuyhuongctu@gmail.com</a></span>'
          + '<span><span data-en="Assoc. Prof. Dr. Phan Anh Tu">PGS.TS. Phan Anh Tú</span> · <a href="mailto:patu@ctu.edu.vn">patu@ctu.edu.vn</a></span>'
        + '</div>'
        + '<div class="cf-dis" data-en="'+esc(disEn)+'">'+esc(disVi)+'</div>'
      + '</div>'
    + '</div>';

  document.body.appendChild(f);
  if (window.claySyncPalette) window.claySyncPalette();

  var mq = window.matchMedia ? window.matchMedia('(max-width:560px)') : null, colsEl = f.querySelectorAll('.cf-col');
  function fitCols(){ var phone = !!(mq && mq.matches); [].forEach.call(colsEl, function(d){ d.open = !phone; var sm = d.querySelector('summary'); if (phone) sm.removeAttribute('tabindex'); else sm.setAttribute('tabindex', '-1'); }); }
  fitCols(); if (mq) { if (mq.addEventListener) mq.addEventListener('change', fitCols); else if (mq.addListener) mq.addListener(fitCols); }
  /* Máy tính: tiêu đề cột chỉ là nhãn, không gập */
  [].forEach.call(colsEl, function(d){ d.querySelector('summary').addEventListener('click', function(e){ if (!(mq && mq.matches)) e.preventDefault(); }); });

  /* Nút đổi ngôn ngữ ở chân trang (người cuộn hết trang không phải quay lên menu) */
  var lb = f.querySelectorAll('.cf-lang button');
  [].forEach.call(lb, function(b){ b.addEventListener('click', function(){ if(window.clayApplyLang) window.clayApplyLang(b.getAttribute('data-lang')); }); });
  function syncLang(l){ [].forEach.call(lb, function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === l)); }); }
  window.addEventListener('bizon:langchange', function(e){ syncLang(e.detail && e.detail.lang); });
  syncLang(window.clayCurrentLang ? window.clayCurrentLang() : 'vi');

  /* Dịch chân trang vừa bơm theo ngôn ngữ hiện tại, không lưu lựa chọn */
  if(window.clayRefreshLang) window.clayRefreshLang();
})();
