/* Ô «Trích dẫn trang này» (đặc tả 022, PR 3; theo mẫu «Cite this work» của Our World in Data).
 * Dựng trong <aside class="trich-dan" data-trang="…"> từ window.BZ_TRICH_DAN (js/trich-dan-data.js): APA 7 cho trang web,
 * BibTeX @misc, nút chép, ngày cập nhật, dòng bản quyền. Chữ dựng bằng textContent, bản tiếng Anh ở data-en;
 * nạp trước js/bizon-clay-i18n.js nên lần đổi ngôn ngữ đầu tiên đã gồm ô này. */
(function () {
  'use strict';
  var DATA = window.BZ_TRICH_DAN || {};
  var THANG_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var TAC_GIA = 'Đỗ, T. H., & Phan, A. T.', BIB_TAC_GIA = 'Đỗ, Thùy Hương and Phan, Anh Tú';
  function el(tag, cls, vi, en) {
    var e = document.createElement(tag); if (cls) e.className = cls;
    if (vi != null) e.textContent = vi; if (en != null) e.setAttribute('data-en', en);
    return e;
  }
  [].forEach.call(document.querySelectorAll('aside.trich-dan[data-trang]'), function (box) {
    var key = box.getAttribute('data-trang'), d = DATA[key]; if (!d) return;
    var p = d.capNhat.split('-'), y = p[0], m = +p[1], dd = +p[2];
    var apaVi = TAC_GIA + ' (' + y + ', ' + dd + ' tháng ' + m + '). ' + d.vi + '. BizOn. ' + d.url;
    var apaEn = TAC_GIA + ' (' + y + ', ' + THANG_EN[m - 1] + ' ' + dd + '). ' + d.en + '. BizOn. ' + d.url;
    function bib(title) {
      return '@misc{bizon-' + key + '-' + y + ',\n  author = {' + BIB_TAC_GIA + '},\n  title = {' + title + '},\n  year = {' + y + '},\n  howpublished = {BizOn},\n  url = {' + d.url + '},\n  note = {' + dd + '/' + m + '/' + y + '}\n}';
    }
    var det = document.createElement('details');
    det.appendChild(el('summary', null, 'Trích dẫn trang này', 'Cite this page'));
    var bao = el('p', 'td-bao'); bao.setAttribute('aria-live', 'polite');
    [['APA 7', 'td-apa', apaVi, apaEn, 'apa'], ['BibTeX', 'td-bib', bib(d.vi), bib(d.en), 'bib']].forEach(function (r) {
      var dong = el('div', 'td-dong');
      dong.appendChild(el('span', 'td-nhan', r[0]));
      var pre = el('pre', r[1], r[2], r[3]); dong.appendChild(pre);
      var nut = el('button', 'td-chep', 'Chép', 'Copy'); nut.type = 'button'; nut.setAttribute('data-chep', r[4]);
      nut.addEventListener('click', function () {
        var xong = function () { bao.textContent = (document.documentElement.lang === 'en' ? 'Copied ' : 'Đã chép ') + r[0]; };
        try { navigator.clipboard.writeText(pre.textContent).then(xong, function () {}); } catch (e) {}
      });
      dong.appendChild(nut);
      det.appendChild(dong);
    });
    det.appendChild(bao);
    det.appendChild(el('p', 'td-ghi', 'Cập nhật lần cuối: ' + dd + '/' + m + '/' + y + ' · © ' + y + ' Đỗ Thùy Hương & Phan Anh Tú. Được trích dẫn theo mẫu trên; muốn dùng lại nội dung, hãy liên hệ tác giả.',
      'Last updated: ' + THANG_EN[m - 1] + ' ' + dd + ', ' + y + ' · © ' + y + ' Đỗ Thùy Hương & Phan Anh Tú. Cite using the formats above; to reuse the content, please contact the authors.'));
    box.appendChild(det);
  });
})();
