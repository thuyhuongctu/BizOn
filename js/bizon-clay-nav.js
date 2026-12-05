/* ============================================================================
   BizOn Clay – thanh điều hướng đất sét (pill-nav) dùng chung cho trang đất sét.
   Bơm #clay-nav vào đầu <body>. Nút VI/EN nối với js/bizon-clay-i18n.js.
   Nút ☀️/🌙 nối với js/bizon-boot.js (chỉ hiện khi trang có nạp boot, tức trang
   web; game không nạp boot nên giữ nguyên giao diện của game).
   Nạp SAU bizon-clay-i18n.js. CSS ở css/bizon-clay.css.
   ========================================================================== */
(function(){
  if(window.__bizonClayNav) return; window.__bizonClayNav = true;
  /* Trang được nhúng trong khung (vd pilot nhúng Learning Edition) dùng menu của trang ngoài */
  try{ if(window.top !== window.self) return; }catch(e){ return; }
  window.BIZON_NO_NAV = true; /* chặn site-nav.js cũ nếu vô tình được nạp */

  /* Sơ đồ trang dùng chung (đặc tả 017, 02/12/2026): menu 5 nhóm theo chuẩn website quốc tế – Trò chơi · Giải pháp ·
     Nghiên cứu · Tài nguyên · Giới thiệu. Mỗi trang chỉ thuộc MỘT nhóm để dấu «đang ở đâu» và breadcrumb không mơ hồ.
     Chân trang (js/bizon-clay-footer.js) và breadcrumb đọc lại window.BZ_SITE; tệp này luôn nạp trước chân trang.
     Không đổi địa chỉ trang nào (hồ sơ quyền tác giả). Logo «BizOn» về trang chủ; bảng ☰ có thêm mục «Trang chủ». */
  var SITE = window.BZ_SITE = window.BZ_SITE || {
    home: { href:'index.html', vi:'Trang chủ', en:'Home' },
    groups: [
      { id:'tro-choi', vi:'Trò chơi', en:'Games', items: [
        { href:'games.html',    vi:'Tất cả trò chơi', en:'All games', dvi:'BizOn Arcade: chọn game theo bài học', den:'BizOn Arcade: pick a game by lesson' },
        { href:'hub-3d.html',   vi:'Bến BizOn 3D',    en:'BizOn Pier 3D', dvi:'Thế giới 3D nối các game, máy hát, văn phòng đội', den:'The 3D world linking games, jukebox and team offices' },
        { href:'games.html#sa-ban', vi:'Sa bàn 3D & logistics', en:'3D dioramas & logistics', dvi:'Cảng Cái Mép, chuỗi lạnh, cửa khẩu và các phòng 3D', den:'Cái Mép port, cold chain, border gates and 3D rooms' },
        { href:'universe.html', vi:'Vũ trụ BizOn',    en:'BizOn Universe', dvi:'Các thế giới, nhân vật và câu chuyện', den:'The worlds, characters and story' },
        { href:'lop-hoc.html',  vi:'Kịch bản lớp học & Lab', en:'Classroom playbook & Labs', dvi:'Bốn Lab luyện sâu một khái niệm', den:'Four labs to practise one concept deeply' }
      ]},
      { id:'giai-phap', vi:'Giải pháp', en:'Solutions', items: [
        { href:'hanh-trinh.html', vi:'Cho sinh viên', en:'For students', dvi:'Hành trình 3 bậc, từ Bến Phù Sa ra thế giới', den:'A 3-level journey from Bến Phù Sa to the world' },
        { href:'giang-vien.html', vi:'Cho giảng viên', en:'For instructors', dvi:'Mở lớp, theo dõi đội, chấm và tổng kết', den:'Set up a class, follow teams, grade and debrief' },
        { href:'giai-phap.html',  vi:'Cho trường & đối tác', en:'For institutions & partners', dvi:'Gói triển khai, Pilot và hợp tác', den:'Deployment packages, pilots and partnerships' },
        { href:'chinh-sach.html', vi:'Giấy phép & quyền riêng tư', en:'Licence & privacy', dvi:'Gói Khám phá miễn phí, mã lớp, dữ liệu người học', den:'Free Discovery Pack, class codes, learner data' }
      ]},
      { id:'nghien-cuu', vi:'Nghiên cứu', en:'Research', items: [
        { href:'truong-hoc-thuat.html',    vi:'Nền tảng học thuật', en:'Academic foundation', dvi:'Lý thuyết, chuẩn đầu ra, giới hạn', den:'Theory, learning outcomes, limits' },
        { href:'bang-chung.html',          vi:'Bằng chứng lớp học', en:'Classroom evidence', dvi:'Kết quả đo trước–sau ở lớp thật', den:'Pre–post results from real classes' },
        { href:'thiet-ke-nghien-cuu.html', vi:'Thiết kế nghiên cứu', en:'Research design', dvi:'Cách BizOn được đánh giá', den:'How BizOn is evaluated' },
        { href:'khi-hau-dau-tu.html',      vi:'Khí hậu và đầu tư', en:'Climate and investment', dvi:'Giải thích một nghiên cứu JIBS 2026', den:'A 2026 JIBS study explained' },
        { href:'container-bi-tra-ve.html', vi:'Container bị trả về', en:'The returned container', dvi:'Bài khám phá: bốn cửa của sầu riêng xuất khẩu', den:'Explainer: four gates for durian exports' },
        { href:'dinh-huong.html',          vi:'Định hướng tác động vùng', en:'Regional impact statement', dvi:'Đồng bằng sông Cửu Long và hội nhập', den:'The Mekong Delta and global integration' }
      ]},
      { id:'tai-nguyen', vi:'Tài nguyên', en:'Resources', items: [
        { href:'tin-tuc.html',               vi:'Tin tức', en:'News', dvi:'BizOn có gì mới', den:'What is new at BizOn' },
        { href:'hoi-dap.html',               vi:'Hỏi đáp', en:'FAQ', dvi:'Câu hỏi thường gặp, chia 4 nhóm', den:'Frequently asked, in 4 groups' },
        { href:'huong-dan.html',             vi:'Hướng dẫn chơi', en:'How to play', dvi:'Từng bước cho người mới', den:'Step by step for newcomers' },
        { href:'thu-vien.html',              vi:'Thư viện Sáng tạo', en:'Creative Library', dvi:'Tranh, video, MV, tình huống', den:'Art, videos, music videos, cases' },
        { href:'am-nhac.html',               vi:'Kho Âm nhạc', en:'Music Library', dvi:'Bài hát BizOn và lời', den:'BizOn songs and lyrics' },
        { href:'phim-dua-trai-ra-bien.html', vi:'Phim «Đưa trái ra biển»', en:'Film «Fruit to the Sea»', dvi:'Loạt phim hoạt hình BizOn', den:'The BizOn animated series' }
      ]},
      { id:'gioi-thieu', vi:'Giới thiệu', en:'About', items: [
        { href:'doi-ngu.html',    vi:'Đội ngũ & sứ mệnh', en:'Team & mission', dvi:'Ai làm BizOn và vì sao', den:'Who builds BizOn and why' },
        { href:'bao-chi.html',    vi:'Báo chí', en:'Press', dvi:'BizOn và đội ngũ trên báo', den:'BizOn and the team in the press' },
        { href:'tuyen-dung.html', vi:'Tuyển dụng', en:'Careers', dvi:'Cùng làm BizOn', den:'Work with us' },
        { href:'lien-he.html',    vi:'Liên hệ & hợp tác', en:'Contact & partnerships', dvi:'Đặt lịch, hỏi giấy phép, hợp tác', den:'Book a call, ask about licences, partner' }
      ]}
    ],
    /* Nút chính (chị chọn 02/12/2026): «Chơi thử miễn phí» – Bến Phù Sa thuộc Gói Khám phá miễn phí (đặc tả 013) */
    cta: { href:'ben-phu-sa.html', vi:'Chơi thử miễn phí', en:'Try it free', svi:'Chơi thử', sen:'Try free' },
    /* Hàng pháp lý cuối chân trang (đặc tả 017, PR 2). 02/12/2026 (chị chọn): bỏ «Sơ đồ trang» khỏi hàng này cho gọn;
       trang so-do-trang.html vẫn còn, vẫn có trong sitemap.xml */
    legal: [
      { href:'dieu-khoan.html',  vi:'Điều khoản sử dụng', en:'Terms of use' },
      { href:'chinh-sach.html',  vi:'Chính sách dữ liệu & quyền riêng tư', en:'Data & privacy policy' },
      { href:'tiep-can.html',    vi:'Tuyên bố tiếp cận', en:'Accessibility statement' }
    ],
    /* Mạng xã hội chính thức: chỉ thêm kênh khi chị gửi link (làm rõ 02/12/2026). Bỏ tham số theo dõi ?si= */
    social: [
      { id:'youtube', href:'https://www.youtube.com/@jemappellehuong', vi:'Kênh YouTube BizOnland', en:'BizOnland on YouTube' }
    ]
  };
  /* Nhóm và trang con của một địa chỉ (tên tệp, không phân biệt hoa thường) */
  SITE.groupOf = SITE.groupOf || function(file){
    file = String(file || '').toLowerCase();
    for (var i = 0; i < SITE.groups.length; i++) for (var j = 0; j < SITE.groups[i].items.length; j++)
      if (SITE.groups[i].items[j].href.toLowerCase() === file) return { group: SITE.groups[i], item: SITE.groups[i].items[j] };
    return null;
  };
  var CTA = SITE.cta;
  var DL_ARIA = { vi:'Tải app BizOn', en:'Get the BizOn app' };
  var THEME_ARIA = { vi:'Chế độ tối', en:'Dark mode' };
  /* Menu điện thoại một tầng (28/11/2026, rà UX trang chủ): ≤ 820 px bỏ hàng menu thứ hai, thay bằng nút ☰ mở bảng danh sách trang */
  var MENU_ARIA = { vi:'Mở menu', en:'Open menu' }, MENU_DONG = { vi:'Đóng menu', en:'Close menu' };
  var PANEL_RELOAD = { vi:'⟳ Làm mới trang', en:'⟳ Reload page' };
  var PANEL_THEME = { vi:'🌙 Sáng / tối', en:'🌙 Light / dark' }, PANEL_APP = { vi:'Tải app BizOn', en:'Get the BizOn app' };
  var hasTheme = typeof window.clayToggleTheme === 'function';
  /* Đặc tả 020: bộ chọn bảng màu «Giao diện: Aqua / Đất sét». js/bizon-boot.js lo việc gắn data-bang-mau trước khi vẽ;
     trang công cụ cũ không nạp boot thì dựng tạm cùng API ở đây (có thể chớp màu một nhịp trên trang ấy, PR 4 sẽ xử lý). */
  if (typeof window.clayApplyPalette !== 'function') (function(){
    var K = 'bizon-bang-mau', phien = null, r = document.documentElement;
    function g(){ try{ return localStorage.getItem(K); }catch(e){ return undefined; } }   /* undefined = bị chặn */
    function cur(){ var b = g(); if (b === undefined) b = phien; return b === 'dat-set' ? 'dat-set' : 'aqua'; }
    function ve(b){ if (b === 'dat-set') r.setAttribute('data-bang-mau', 'dat-set'); else r.removeAttribute('data-bang-mau');
      try{ window.dispatchEvent(new CustomEvent('bizon:palettechange', { detail:{ palette:b } })); }catch(e){} }
    window.clayCurrentPalette = cur;
    window.clayApplyPalette = function(b){ b = b === 'dat-set' ? 'dat-set' : 'aqua'; phien = b; try{ localStorage.setItem(K, b); }catch(e){} ve(b); };
    if (cur() === 'dat-set') r.setAttribute('data-bang-mau', 'dat-set');
    window.addEventListener('storage', function(e){ if (e.key === K || e.key === null) ve(cur()); });
  })();
  var MAU_NHAN = { vi:'Giao diện', en:'Theme' }, MAU_AQUA = { vi:'Aqua', en:'Aqua' }, MAU_DATSET = { vi:'Đất sét', en:'Clay' };
  /* Game (data-default-lang="vi") và cảnh 3D (data-giu-mau) giữ màu riêng: không hiện bộ chọn ở đó */
  var giuMau = document.documentElement.getAttribute('data-default-lang') === 'vi' || document.documentElement.hasAttribute('data-giu-mau');
  function mauHtml(lop){
    if (giuMau) return '';
    return '<div class="'+lop+'" role="group" aria-label="'+esc(MAU_NHAN.vi)+'" data-en-aria="'+esc(MAU_NHAN.en)+'">'
      + '<span class="cn-mau-nhan" data-en="'+esc(MAU_NHAN.en)+'">'+esc(MAU_NHAN.vi)+'</span>'
      + '<button type="button" class="cn-mau" data-bang="aqua" aria-pressed="false" data-en="'+esc(MAU_AQUA.en)+'">'+esc(MAU_AQUA.vi)+'</button>'
      + '<button type="button" class="cn-mau" data-bang="dat-set" aria-pressed="false" data-en="'+esc(MAU_DATSET.en)+'">'+esc(MAU_DATSET.vi)+'</button>'
      + '</div>';
  }
  window.clayPaletteHtml = mauHtml;
  var DL_OPTIONS = [
    { href:'https://play.google.com/store/apps/details?id=io.github.thuyhuongctu.bizon', ext:true,
      vi:'🤖 Android – Google Play', en:'🤖 Android – Google Play' },
    { href:'huong-dan-cai-dat.html', ext:false,
      vi:'🍎 iPhone / iPad – Xem hướng dẫn cài', en:'🍎 iPhone / iPad – See install guide' }
  ];

  var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  /* Trang con có thể chỉ định mục menu cha: <meta name="bizon-nav-current" content="lop-hoc.html"> */
  var navCur = document.querySelector('meta[name="bizon-nav-current"]');
  if(navCur && navCur.content) here = navCur.content.toLowerCase();
  /* Trang ở thư mục con (app/, lab/…) nạp '../js/bizon-clay-nav.js': lấy phần trước
     'js/' làm gốc để mọi liên kết tương đối trỏ đúng về trang ở thư mục gốc. */
  var cs = document.currentScript;
  var BASE = cs ? (cs.getAttribute('src') || '').replace(/js\/bizon-clay-nav\.js.*$/, '') : '';
  function u(h){ return /^(?:[a-z]+:|#|\/)/i.test(h) ? h : BASE + h; }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]; }); }

  var curHit = SITE.groupOf(here);
  function link(it, desc){
    var cur = it.href.toLowerCase() === here ? ' aria-current="page"' : '';
    if (!desc) return '<a href="'+u(it.href)+'"'+cur+' data-en="'+esc(it.en)+'">'+esc(it.vi)+'</a>';
    return '<a href="'+u(it.href)+'"'+cur+'><b data-en="'+esc(it.en)+'">'+esc(it.vi)+'</b>'
      + '<span data-en="'+esc(it.den)+'">'+esc(it.dvi)+'</span></a>';
  }
  /* Máy tính: 5 nút nhóm theo mẫu «disclosure» (button + aria-expanded + aria-controls), mỗi nút mở một bảng trang con */
  function groupsHtml(){
    return SITE.groups.map(function(g){
      var isCur = curHit && curHit.group === g;
      return '<div class="cn-g">'
        + '<button type="button" class="cn-gbtn'+(isCur ? ' is-current' : '')+'" aria-expanded="false" aria-controls="cn-drop-'+g.id+'" data-g="'+g.id+'">'
          + '<span data-en="'+esc(g.en)+'">'+esc(g.vi)+'</span><span class="cn-caret" aria-hidden="true"></span></button>'
        + '<div class="cn-drop" id="cn-drop-'+g.id+'" hidden>' + g.items.map(function(it){ return link(it, true); }).join('') + '</div>'
      + '</div>';
    }).join('');
  }
  /* Điện thoại (bảng ☰): «Trang chủ» rồi 5 nhóm có tiêu đề, trang con xếp dưới */
  function panelHtml(){
    return '<div class="cn-plinks cn-phome">' + link(SITE.home) + '</div>'
      + SITE.groups.map(function(g){
        return '<div class="cn-pgroup"><p class="cn-ph" data-en="'+esc(g.en)+'">'+esc(g.vi)+'</p>'
          + '<div class="cn-plinks">' + g.items.map(function(it){ return link(it); }).join('') + '</div></div>';
      }).join('');
  }

  function dlMenuHtml(){
    return DL_OPTIONS.map(function(o){
      var extra = o.ext ? ' target="_blank" rel="noopener"' : '';
      return '<a href="'+u(o.href)+'"'+extra+' data-en="'+esc(o.en)+'">'+esc(o.vi)+'</a>';
    }).join('');
  }

  var nav = document.createElement('nav');
  nav.id = 'clay-nav';
  nav.setAttribute('aria-label', 'BizOn');
  nav.innerHTML =
    '<div class="cn-bar">'
    + '<a class="cn-brand" href="'+u('index.html')+'" aria-label="BizOn">Biz<span class="cn-o"></span>n</a>'
    + '<div class="cn-links">' + groupsHtml() + '</div>'
    + '<div class="cn-right">'
      + '<div class="cn-lang" role="group" aria-label="Ngôn ngữ / Language">'
        + '<button type="button" data-lang="vi" aria-pressed="true">VI</button>'
        + '<button type="button" data-lang="en" aria-pressed="false">EN</button>'
      + '</div>'
      + (hasTheme ? '<button type="button" class="cn-theme" aria-pressed="false" aria-label="'+esc(THEME_ARIA.vi)+'" data-en-aria="'+esc(THEME_ARIA.en)+'">🌙</button>' : '')
      + '<div class="cn-dlwrap">'
        + '<button type="button" class="cn-dl" aria-haspopup="true" aria-expanded="false" aria-label="'+esc(DL_ARIA.vi)+'" data-en-aria="'+esc(DL_ARIA.en)+'">⬇</button>'
        + '<div class="cn-dlmenu" hidden>' + dlMenuHtml() + '</div>'
      + '</div>'
      /* Màn hẹp (≤ 640 px) hiện bản ngắn «Chơi thử» để thanh không tràn ngang; bản đủ ẩn bằng CSS */
      + '<a class="cn-cta" href="'+u(CTA.href)+'"><span class="cn-cta-l" data-en="'+esc(CTA.en)+'">'+esc(CTA.vi)+'</span><span class="cn-cta-s" data-en="'+esc(CTA.sen)+'">'+esc(CTA.svi)+'</span></a>'
      + '<button type="button" class="cn-menu" aria-expanded="false" aria-controls="cn-panel" aria-label="'+esc(MENU_ARIA.vi)+'" data-en-aria="'+esc(MENU_ARIA.en)+'"><span aria-hidden="true">☰</span></button>'
    + '</div>'
    + '</div>'
    + '<div class="cn-panel" id="cn-panel" hidden>'
      + panelHtml()
      + '<div class="cn-pextra">'
        + '<button type="button" class="cn-preload" hidden data-en="'+esc(PANEL_RELOAD.en)+'">'+esc(PANEL_RELOAD.vi)+'</button>'
        + (hasTheme ? '<button type="button" class="cn-ptheme" data-en="'+esc(PANEL_THEME.en)+'">'+esc(PANEL_THEME.vi)+'</button>' : '')
        + mauHtml('cn-pmau')
        + '<p class="cn-papp" data-en="'+esc(PANEL_APP.en)+'">'+esc(PANEL_APP.vi)+'</p>' + dlMenuHtml()
      + '</div>'
    + '</div>';

  document.body.insertBefore(nav, document.body.firstChild);
  document.documentElement.classList.add('cn-on');   // bỏ chỗ giữ sẵn body.clay::before trong cùng khung hình (đặc tả 022)

  /* Liên kết «Bỏ qua tới nội dung»: phần tử đầu tiên khi bấm Tab, ẩn tới khi được focus – người dùng bàn phím và
     trình đọc màn hình nhảy qua menu vào thẳng <main> (rà soát 27/10/2026, theo danh mục ship requirements). */
  var mainEl = document.querySelector('main');
  if (mainEl) {
    if (!mainEl.id) mainEl.id = 'noi-dung';
    if (!mainEl.hasAttribute('tabindex')) mainEl.setAttribute('tabindex', '-1');
    var skip = document.createElement('a');
    skip.className = 'cn-skip'; skip.href = '#' + mainEl.id;
    skip.textContent = 'Bỏ qua tới nội dung'; skip.setAttribute('data-en', 'Skip to content');
    document.body.insertBefore(skip, document.body.firstChild);
  }

  /* Bảng thả xuống của 5 nhóm: bấm (hoặc Enter/Space) để mở; rê chuột mở trên máy có chuột thật (hover:hover).
     Chỉ một bảng mở một lúc; Esc, bấm ra ngoài hay mở nhóm khác thì đóng. ↓ trên nút nhóm vào mục đầu; ↑/↓ đi giữa các mục. */
  var gbtns = [].slice.call(nav.querySelectorAll('.cn-gbtn'));
  function dropOf(b){ return document.getElementById(b.getAttribute('aria-controls')); }
  function closeDrops(except, focusBtn){
    gbtns.forEach(function(b){ if (b !== except && b.getAttribute('aria-expanded') === 'true') { b.setAttribute('aria-expanded', 'false'); dropOf(b).hidden = true; if (focusBtn) b.focus(); } });
  }
  function openDrop(b, focusFirst){
    closeDrops(b); b.setAttribute('aria-expanded', 'true'); var d = dropOf(b); d.hidden = false;
    if (focusFirst) { var a = d.querySelector('a'); if (a) a.focus(); }
  }
  var hoverOk = window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches, hoverT = null, hoverAt = 0;
  gbtns.forEach(function(b){
    var wrap = b.parentNode, d = dropOf(b);
    /* Rê chuột vừa mở bảng thì cú bấm ngay sau đó (chuột đi tới rồi bấm) giữ bảng mở, không đóng lại */
    b.addEventListener('click', function(e){ e.stopPropagation(); if (b.getAttribute('aria-expanded') === 'true' && Date.now() - hoverAt > 400) closeDrops(); else openDrop(b); });
    b.addEventListener('keydown', function(e){ if (e.key === 'ArrowDown') { e.preventDefault(); openDrop(b, true); } });
    d.addEventListener('keydown', function(e){
      var items = [].slice.call(d.querySelectorAll('a')), i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (i <= 0) { closeDrops(null, true); } else items[i - 1].focus(); }
    });
    if (hoverOk) {
      wrap.addEventListener('mouseenter', function(){ clearTimeout(hoverT); if (b.getAttribute('aria-expanded') !== 'true') { hoverAt = Date.now(); openDrop(b); } });
      wrap.addEventListener('mouseleave', function(){ clearTimeout(hoverT); hoverT = setTimeout(function(){ if (b.getAttribute('aria-expanded') === 'true') closeDrops(); }, 180); });
    }
  });
  document.addEventListener('click', function(e){ if (!(e.target.closest && e.target.closest('.cn-g'))) closeDrops(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') { var o = gbtns.filter(function(b){ return b.getAttribute('aria-expanded') === 'true'; })[0]; if (o) closeDrops(null, true); } });
  nav.addEventListener('focusout', function(e){ if (e.relatedTarget && !(e.relatedTarget.closest && e.relatedTarget.closest('.cn-links'))) closeDrops(); });

  /* Nút ☰ (màn ≤ 820 px): mở/đóng bảng danh sách trang. Esc hoặc bấm ra ngoài thì đóng, trả tiêu điểm về nút */
  var menuBtn = nav.querySelector('.cn-menu'), panel = nav.querySelector('.cn-panel');
  function moMenu(mo, traTieuDiem){
    panel.hidden = !mo; menuBtn.setAttribute('aria-expanded', String(mo));
    pReload.hidden = !nav.querySelector('.cn-refresh');   /* nút ⟳ chỉ trang chủ gắn thêm vào thanh */
    var l = (window.clayCurrentLang && window.clayCurrentLang()) === 'en' ? 'en' : 'vi';
    menuBtn.setAttribute('aria-label', (mo ? MENU_DONG : MENU_ARIA)[l]); menuBtn.setAttribute('data-en-aria', (mo ? MENU_DONG : MENU_ARIA).en);
    menuBtn.firstChild.textContent = mo ? '✕' : '☰';
    if (mo) { var a = panel.querySelector('a'); if (a) a.focus(); } else if (traTieuDiem) menuBtn.focus();
  }
  menuBtn.addEventListener('click', function(e){ e.stopPropagation(); moMenu(panel.hidden); });
  panel.addEventListener('click', function(e){ if (e.target.closest && e.target.closest('a')) moMenu(false); });
  /* .cn-theme: nút «Sáng / tối» trong bảng bấm hộ nút 🌙 đang ẩn; cú bấm đó nổi lên document, không được coi là bấm ra ngoài */
  document.addEventListener('click', function(e){ if (!panel.hidden && !panel.contains(e.target) && !menuBtn.contains(e.target) && !(e.target.closest && e.target.closest('.cn-theme,.cn-refresh'))) moMenu(false); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !panel.hidden) moMenu(false, true); });
  window.addEventListener('resize', function(){ if (!panel.hidden && window.innerWidth > 1099) moMenu(false); });
  var pReload = panel.querySelector('.cn-preload');
  pReload.addEventListener('click', function(){ var r = nav.querySelector('.cn-refresh'); if (r) r.click(); });
  var pTheme = panel.querySelector('.cn-ptheme');
  if (pTheme) pTheme.addEventListener('click', function(){ var t = nav.querySelector('.cn-theme'); if (t) t.click(); });

  /* Nút tải app: mở menu chọn Android / iPhone */
  var dlBtn = nav.querySelector('.cn-dl');
  var dlMenu = nav.querySelector('.cn-dlmenu');
  function closeDlMenu(){
    dlMenu.hidden = true;
    dlBtn.setAttribute('aria-expanded', 'false');
  }
  dlBtn.addEventListener('click', function(e){
    e.stopPropagation();
    var open = dlMenu.hidden;
    dlMenu.hidden = !open;
    dlBtn.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', function(e){
    if(!dlMenu.hidden && !nav.querySelector('.cn-dlwrap').contains(e.target)) closeDlMenu();
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape') closeDlMenu();
  });

  /* Nút VI/EN */
  var btns = nav.querySelectorAll('.cn-lang button');
  btns.forEach(function(b){
    b.addEventListener('click', function(){
      if(window.clayApplyLang) window.clayApplyLang(b.getAttribute('data-lang'));
    });
  });
  function syncLang(lang){
    btns.forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
  }
  window.addEventListener('bizon:langchange', function(e){ syncLang(e.detail && e.detail.lang); });

  /* Nút sáng/tối: biểu tượng chỉ chế độ sẽ chuyển sang, aria-pressed = đang tối */
  var themeBtn = nav.querySelector('.cn-theme');
  function syncTheme(){
    if(!themeBtn) return;
    var dark = window.clayCurrentTheme && window.clayCurrentTheme() === 'dark';
    themeBtn.textContent = dark ? '☀️' : '🌙';
    themeBtn.setAttribute('aria-pressed', String(!!dark));
  }
  if(themeBtn){
    themeBtn.addEventListener('click', function(){ window.clayToggleTheme(); });
    window.addEventListener('bizon:themechange', syncTheme);
    syncTheme();
  }

  /* Bộ chọn bảng màu (bảng menu và chân trang dùng chung cách nối): bấm thì đổi và lưu; aria-pressed theo bảng đang dùng,
     kể cả khi tab khác đổi (bizon-boot.js phát bizon:palettechange khi nhận sự kiện storage). */
  function syncMau(){
    var b = window.clayCurrentPalette ? window.clayCurrentPalette() : 'aqua';
    [].forEach.call(document.querySelectorAll('.cn-mau[data-bang]'), function(x){ x.setAttribute('aria-pressed', String(x.getAttribute('data-bang') === b)); });
  }
  window.claySyncPalette = syncMau;
  document.addEventListener('click', function(e){
    var x = e.target.closest && e.target.closest('.cn-mau[data-bang]');
    if (x && window.clayApplyPalette) window.clayApplyPalette(x.getAttribute('data-bang'));   /* bizon:palettechange gọi syncMau */
  });
  window.addEventListener('bizon:palettechange', syncMau);
  syncMau();

  /* Dịch nhãn nav vừa bơm theo ngôn ngữ hiện tại (không lưu: khách chưa chọn thì giữ mặc định) */
  var cur = window.clayCurrentLang ? window.clayCurrentLang() : 'vi';
  if(window.clayRefreshLang) window.clayRefreshLang(); else syncLang(cur);
  syncLang(cur);
})();

/* Mũi tên đất sét (19/11/2026, chị góp ý dấu «→» trông xấu): trên các trang clay, dấu «→» ở đầu hay cuối chữ
 * của liên kết và nút được thay bằng một viên đất sét nhỏ có mũi tên (css/bizon-clay.css · .clay-go).
 * Chữ gốc vẫn giữ trong data-vi/data-en, nên đổi VI/EN rồi đổi lại vẫn ra đúng; người dùng trình đọc màn hình
 * không nghe thấy viên đất sét (aria-hidden). Muốn giữ dấu «→» ở một chỗ nào thì thêm data-giu-mui-ten. */
(function(){
  if(!document.body || !document.body.classList.contains('clay')) return;
  var SEL = 'a, button, .hp-door-go';
  var RE_END = /\s*→\s*$/, RE_START = /^\s*→\s*/;
  function ball(){ var s = document.createElement('span'); s.className = 'clay-go'; s.setAttribute('aria-hidden', 'true'); return s; }
  function deco(el){
    if(el.closest('[data-giu-mui-ten], pre, code, svg')) return;
    if(el.dataset && el.dataset.en != null && el.dataset.vi == null) el.dataset.vi = el.textContent;   // giữ chữ gốc cho bizon-clay-i18n.js
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n, list = [];
    while((n = w.nextNode())) if(n.nodeValue.indexOf('→') >= 0) list.push(n);
    list.forEach(function(t){
      if(t.parentNode.closest('.clay-go')) return;
      var p = t.parentNode;   // dòng chữ có data-en nằm trong liên kết: giữ chữ gốc (còn «→») trước khi bỏ dấu
      if(p.dataset && p.dataset.en != null && p.dataset.vi == null) p.dataset.vi = p.textContent;
      var v = t.nodeValue;
      if(RE_END.test(v)){ t.nodeValue = v.replace(RE_END, ' '); if(!/\S/.test(t.nodeValue)) t.nodeValue = ''; t.parentNode.insertBefore(ball(), t.nextSibling); }
      else if(RE_START.test(v)){ t.nodeValue = v.replace(RE_START, ' '); t.parentNode.insertBefore(ball(), t); }
    });
  }
  function run(root){ (root && root.querySelectorAll ? [root].concat([].slice.call(root.querySelectorAll(SEL))) : [].slice.call(document.querySelectorAll(SEL))).forEach(function(el){ if(el.matches && el.matches(SEL)) deco(el); }); }
  run();
  // Chỉ xét lại phần vừa đổi (đổi ngôn ngữ, nội dung bơm bằng JS), gom theo khung hình cho nhẹ
  var pend = [], queued = false;
  new MutationObserver(function(recs){
    recs.forEach(function(r){ var t = r.target.nodeType === 1 ? r.target : r.target.parentElement; if(t) pend.push(t); });
    if(queued) return; queued = true;
    (window.requestAnimationFrame || setTimeout)(function(){
      queued = false; var todo = pend; pend = [];
      todo.forEach(function(t){ if(!t.isConnected) return; var c = t.closest(SEL); run(c || t); });
    });
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
