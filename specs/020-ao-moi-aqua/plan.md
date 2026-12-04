# Kế hoạch triển khai: Áo mới Aqua Splash 2027 cho bizonland.com, giữ Đất sét làm tùy chọn

**Nhánh đặc tả**: `claude/ao-moi-aqua` | **Ngày**: 04/12/2026 | **Đặc tả**: [spec.md](spec.md)

## Tóm tắt

- **Cách làm:** đè biến màu theo mẫu đã chạy ở jemappellehuong.com.
  - Một khối CSS «Aqua» trong `css/bizon-clay.css` với bộ chọn `html:not([data-bang-mau="dat-set"])`, khai lại các biến `--clay-*`.
  - Chọn Đất sét thì khối ấy tắt và trang về đúng bảng cũ.
- **Hai lựa chọn độc lập:**
  - **Bảng màu** (`bizon-bang-mau`): gắn thuộc tính trước khi vẽ trong `js/bizon-boot.js`.
  - **Sáng/tối** (`bizon-theme`): giữ nguyên như hiện có.
- **Bộ chọn:** nằm trong bảng menu của `js/bizon-clay-nav.js`.
- **Màu viết cứng:** đưa dần về biến, theo từng nhóm trang.

## Bối cảnh kỹ thuật

- **Ngôn ngữ**: HTML, CSS, JS thuần, không bước build.
  - `css/bizon-clay-chrome.css` sinh lại bằng `node scripts/build-clay-chrome.mjs`.
- **Test**: Playwright qua `node scripts/run-tests.mjs <tên>`; axe-core đo tương phản (đã dùng ở các test tiếp cận hiện có).
- **Ràng buộc**:
  - Không chớp màu.
  - Không `!important` cho khối Aqua.
  - Không đổi ảnh gốc.
  - Game giữ màu.
  - 360–390 px không tràn ngang.

## Thiết kế chi tiết

### Nền chung: khối biến Aqua + khóa lưu (PR 1)

**`css/bizon-clay.css`:** ngay sau `:root{…}`, thêm khối có mốc chú thích `/* === Aqua Splash 2027 === */`:

```css
html:not([data-bang-mau="dat-set"]):not([data-theme=dark]){
  --clay-bg:#F2F9F9; --clay-card:#FFFFFF; --clay-tray:#E2F2F2; --clay-cream-deep:#E2F2F2;
  --clay-ink:#0F2E30; --clay-ink-2:#1F4E51; --clay-sub:#4A6668;
  --clay-teal:#0E6A6F; --clay-teal-2:#3C9DA2;
  --clay-c1:#85CED1; --clay-c5:#E2F2F2; --clay-mint-soft:#E2F2F2;
  --clay-foot:#0F2E30; --clay-foot-fg:#A9DEE0; --clay-foot-link:#85CED1;
  --clay-shadow:…rgba(15,46,48,…); --clay-shadow-sm:…; --clay-tray-shadow:…;
  /* giữ nguyên: --clay-orange, --clay-gold, --clay-accent, --clay-c2..c4 (Q1) */
}
```

- **Bản tối Aqua (PR 2):** dùng `html:not([data-bang-mau="dat-set"])[data-theme="dark"]:not([data-default-lang="vi"])`, có độ ưu tiên cao hơn luật «đất sét đêm» hiện có. Chữ trên cam giữ `--clay-on-orange`.
- **`scripts/build-clay-chrome.mjs`:** chép thêm khối Aqua (tìm theo mốc) sang chrome. Test hiện có của build script phải xanh.

**`js/bizon-boot.js`:** thêm đoạn đọc khóa và gắn thuộc tính trước khi vẽ:

```js
var BKEY = 'bizon-bang-mau';
function bang(){ return get(BKEY) === 'dat-set' ? 'dat-set' : 'aqua'; }
function vePalette(b){ if (b === 'dat-set') root.setAttribute('data-bang-mau','dat-set'); else root.removeAttribute('data-bang-mau'); }
vePalette(bang());
window.clayApplyPalette = function(b){ b = b === 'dat-set' ? 'dat-set' : 'aqua'; set(BKEY, b); vePalette(b); dispatch('bizon:palettechange'); };
window.clayCurrentPalette = bang;
addEventListener('storage', function(e){ if (e.key === BKEY) vePalette(bang()); });
```

Trang công cụ không nạp boot thì cần một đoạn inline 3 dòng trong `<head>`, hoặc nạp boot. PR 4 sẽ đếm số trang này rồi chọn.

### Câu chuyện 1 + 2 – Aqua mặc định và bộ chọn Đất sét (PR 1)

**`js/bizon-clay-nav.js`:** trong `.cn-panel`, dưới nút `.cn-ptheme`, thêm nhóm:

```html
<div class="cn-pmau" role="group" aria-label="Giao diện" data-en-aria="Theme">
  <span>Giao diện</span>
  <button type="button" class="cn-mau" data-bang="aqua" aria-pressed="true">Aqua</button>
  <button type="button" class="cn-mau" data-bang="dat-set" aria-pressed="false" data-en="Clay">Đất sét</button>
</div>
```

- Mỗi nút cao ≥ 44 px.
- Bấm vào thì gọi `clayApplyPalette`.
- `aria-pressed` cập nhật theo `bizon:palettechange` và sự kiện `storage`.
- Chỉ hiện khi `typeof clayApplyPalette === 'function'`.

**`tiep-can.html`:** thêm một câu VI/EN nói cách đổi giao diện.

**Test hỏng trước:** `test/ao-moi-aqua.test.js` kiểm:
- mặc định Aqua (màu `body`, menu, thẻ);
- chọn Đất sét thì gắn thuộc tính, lưu khóa, khung đầu đúng màu;
- đồng bộ hai tab;
- giá trị lạ hoặc `localStorage` bị chặn thì về Aqua;
- game giữ màu;
- axe-core 0 lỗi tương phản ở 10 trang chính;
- 360 px không tràn ngang.

### Câu chuyện 3 – Bản tối Aqua (PR 2)

- Thêm khối tối Aqua. Đo lại tương phản những chỗ «đất sét đêm» đang đè riêng (eyebrow, footer h4, hero…), dùng các luật có sẵn ở dòng 345–367.
- Ở bản tối, khối nào ghi màu nâu ánh kem thì đổi sang ánh xanh khi ở Aqua.
- **Test:** thêm vào `test/ao-moi-aqua.test.js` các ca `colorScheme: 'dark'` cho bốn tổ hợp.

### Câu chuyện 4 – Màu viết cứng ở 10 trang chính (PR 3)

- **10 trang:** `index.html` (= `academia3d-v2.html`), `games.html`, `giai-phap.html`, `giang-vien.html`, `truong-hoc-thuat.html`, `bang-chung.html`, `tin-tuc.html`, `hoi-dap.html`, `doi-ngu.html`, `lien-he.html`.
- **Cách làm:**
  - Màu nền, chữ viết cứng trong `style=""` và `<style>` của trang đổi sang biến (`var(--clay-bg)`, `var(--clay-card)`…).
  - Màu nhận diện có chủ ý (thẻ hồng, dải sông xanh) chuyển thành biến mới, ví dụ `--clay-song`, và có giá trị Aqua riêng.
  - Ngoại lệ có lý do (ảnh, logo, cờ) ghi vào danh sách trong test.
- **Test:** quét `getComputedStyle` mọi phần tử nhìn thấy, ở Aqua sáng và tối:
  - không còn màu nền thuộc `{#FBF4E8, #FFFBF4, #F3E6CF, #FFF3DA}`;
  - ở Đất sét thì so ảnh với ảnh chụp trước khi đổi, lưu trong `test/fixtures/` (sai lệch ≤ 1 %).

### Câu chuyện 5 – Trang công cụ và chữ không rớt (PR 4)

- **Trang công cụ:** trang nạp `bizon-clay-chrome.css`, `clay-legacy.css`, `clay-tool-skin.css` nhận khối Aqua qua chrome đã sinh lại. Hai tệp skin thì rà màu viết cứng như PR 3.
- **`css/bizon-clay.css`:**
  - `.clay :where(h1,h2,h3,h4,figcaption,.clay-eyebrow){text-wrap:balance}`
  - `.clay :where(p,li,dd,blockquote){text-wrap:pretty}`
  - Dùng `:where` để không tăng độ ưu tiên.
- **Test:** đo dòng cuối một từ ở 10 trang chính, 390 px và 1 440 px. Kiểm 3 trang công cụ có bộ chọn và nền Aqua.

## Kiểm theo hiến chương

| Nguyên tắc | Bị ảnh hưởng? | Cách giữ |
|---|---|---|
| I. Học là chính | Không | Không đổi luật chơi, câu hỏi, điểm. |
| II. Nói thật | Không | Không đổi câu chữ chính sách; chỉ thêm một câu hướng dẫn ở `tiep-can.html`. |
| III. Trang tĩnh, lớp học thật | **Có** | Không bước build mới (chrome đã có script). Tương phản ≥ 4,5 đo bằng axe ở bốn tổ hợp. 360 px không tràn. PWA: nâng `CACHE` mỗi PR. Có trạng thái khi `localStorage` bị chặn. |
| IV. Có test | **Có** | Mỗi PR có test hỏng trước; `html-validate@8.24.1` 0 lỗi; `index.html` trùng byte `academia3d-v2.html`. |
| V. Dữ liệu tối thiểu | Không | Chỉ thêm một khóa `localStorage` trên máy khách, không gửi đi đâu. |
| Hồ sơ quyền tác giả | Cần kiểm | Đối chiếu `docs/roadmap/KE-HOACH-DON-HE-SINH-THAI-2026-11.md` (Giai đoạn 3) trước PR 3 và PR 4. Tệp có tên trong đó thì chỉ đổi CSS dùng chung, không sửa tệp ấy; nếu buộc phải sửa thì hỏi chị. |
| Tài sản gốc | Có thể | Không sửa ảnh gốc. Ảnh nền kem lệch tông thì làm bản `-v2` và hỏi chị trước. |
| Tệp sinh tự động | **Có** | `bizon-clay-chrome.css` sửa ở nguồn rồi chạy `build-clay-chrome.mjs`. |

## Cấu trúc dự án

### Tài liệu (tính năng này)

```
specs/020-ao-moi-aqua/
├── spec.md
├── plan.md
├── tasks.md
└── xem-truoc/   (ba ảnh xem trước trang chủ)
```

### Mã nguồn sẽ chạm

```
css/bizon-clay.css              khối Aqua sáng/tối, text-wrap
css/bizon-clay-chrome.css       sinh lại
scripts/build-clay-chrome.mjs   chép thêm khối Aqua
js/bizon-boot.js                khóa bizon-bang-mau, gắn data-bang-mau, sự kiện storage
js/bizon-clay-nav.js            bộ chọn trong bảng menu
tiep-can.html                   một câu hướng dẫn
10 trang chính (PR 3), css/clay-legacy.css, css/clay-tool-skin.css (PR 4)
test/ao-moi-aqua.test.js        (mới)
sw.js                           CACHE +1 mỗi PR
```

Không chạm game hay cảnh 3D. Không có migration Supabase.

## Rủi ro

- **Độ ưu tiên CSS:** trang có `:root[data-theme=…]` riêng có thể thắng khối Aqua. Thêm `:not([data-theme=x])` như JMH, và test quét màu bắt được trường hợp này.
- **Chớp màu ở trang không nạp boot:** PR 4 đếm số trang này rồi thêm đoạn inline hoặc nạp boot.
- **Ảnh chụp mốc Đất sét:** phải chụp **trước** PR 1 để so. Việc này nằm ở T002.
