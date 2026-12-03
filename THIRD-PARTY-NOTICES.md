# Thông báo thành phần bên thứ ba · Third-Party Notices

**BizOn Bật Nghiệp — Business Simulation Game Ecosystem** · bizonland.com
Bản quyền phần do nhóm tác giả tạo: © 2026 Đỗ Thùy Hương và Phan Anh Tú — xem [`LICENSE`](LICENSE).

Tệp này liệt kê **mọi thành phần không do hai tác giả tạo ra** đang nằm trong kho mã hoặc được tải khi vận hành, kèm giấy phép của từng thành phần. Các thành phần này **không thuộc phạm vi giấy phép độc quyền** của BizOn và **không được kê khai** trong hồ sơ đăng ký quyền tác giả, nhãn hiệu của nhóm (xem [`docs/ho-so-so-huu-tri-tue.md`](docs/ho-so-so-huu-tri-tue.md), Mục B1 «Phải loại trừ khỏi phần khai»).

Cách duy trì: **mỗi khi thêm, nâng cấp hoặc gỡ một thư viện, phông chữ, bộ dữ liệu, mô hình hay dịch vụ**, cập nhật bảng tương ứng dưới đây trong cùng PR. Bộ test `test/third-party-notices.test.js` kiểm tra rằng mọi tệp trong `js/vendor/`, `vendor/` và mọi họ phông trong `assets/fonts/` đều có mặt ở đây.

*English summary at the end.*

---

## 1 · Thư viện JavaScript đóng gói trong kho (tải cùng trang, không qua CDN)

| Thành phần | Phiên bản | Giấy phép | Tệp trong kho | Dùng ở đâu |
|---|---|---|---|---|
| **three.js** (lõi + bản mô-đun) · Three.js Authors | r184 | MIT | `js/vendor/three.module.min.js`, `js/vendor/three.core.min.js` (bản rút gọn chính thức, mọi trang dùng chung một đường dẫn); `js/vendor/three.module.js`, `js/vendor/three.core.js` (bản đầy đủ, chỉ còn làm dự phòng và để đối chiếu) | Mọi cảnh 3D: Bật Nghiệp 3D, Bến Phù Sa 3D, Hộ Chiếu Thương Hiệu 3D, Hộ Chiếu Sầu Riêng 3D, Vũ trụ, trung tâm 3D |
| **three.js** (bản UMD cũ, không còn được dự án three.js duy trì) | r15x | MIT | `js/vendor/three.min.js` | Một số trang 3D cũ còn nạp kiểu `<script>` |
| **three.js** (bản UMD nhúng sẵn trong gói trang) | 0.160.0 | MIT | nằm trong `lab/ho-chieu-sau-rieng-3d.html` | Hộ Chiếu Sầu Riêng 3D; nếu bản nhúng hỏng thì trang nạp `js/vendor/three.module.min.js` (r184) trong kho, không gọi CDN |
| **three.js add-ons** · OrbitControls, GLTFLoader, SkeletonUtils, BufferGeometryUtils | r184 | MIT | `js/vendor/OrbitControls.js`, `js/vendor/GLTFLoader.js`, `js/vendor/SkeletonUtils.js`, `js/vendor/BufferGeometryUtils.js` | Điều khiển camera, nạp mô hình `.glb` |
| **GSAP** · GreenSock / Webflow | 3.15.0 | GSAP Standard «No Charge» License (miễn phí kể cả thương mại; không được dùng để dựng công cụ tạo hoạt ảnh không mã cạnh tranh với Webflow; không phải mã nguồn mở) — https://gsap.com/community/standard-license/ | `js/vendor/gsap.min.js` | Hoạt ảnh giao diện ở 3 trang |
| **@formkit/auto-animate** · FormKit Inc. | 0.10.0 | MIT (bản sao giấy phép: `vendor/auto-animate/LICENSE`) | `js/vendor/auto-animate.min.js` (gói lại thành biến toàn cục `window.autoAnimate`, có ghi chú trong tệp), `vendor/auto-animate/index.mjs` | Chuyển động danh sách ở Hộ Chiếu Thương Hiệu (thẻ + 3D) |
| **Rough.js** · Preet Shihn | 4.6.6 | MIT (bản sao giấy phép: `vendor/roughjs/LICENSE`) | `js/vendor/rough.min.js` (bản `bundled/rough.js` của gói npm, không sửa, thêm dòng ghi nguồn) | Đường nối vẽ tay ở Bản đồ tiên quyết (`lab/bo-do-tien-quyet.html`) |
| **D3** · Mike Bostock | 7.9.0 | ISC | `js/vendor/d3.min.js` | Bản đồ thế giới trong Hộ Chiếu Thương Hiệu (`js/bp-worldmap.js`) |
| **topojson-client** · Mike Bostock | 3.1.0 | ISC | `js/vendor/topojson-client.min.js` | Giải nén dữ liệu bản đồ |
| **QR Code Generator for JavaScript** · Kazuhiko Arase | bản 2009 (tệp gốc của tác giả) | MIT (ghi chú giấy phép ở đầu tệp). «QR Code» là nhãn hiệu của DENSO WAVE | `js/vendor/qrcode.js` | Mã QR mở từng sản phẩm trên trang tổng hợp CHAM (`cham/index.html`) |
| **React** và **ReactDOM** · Meta Platforms | 18.3.1 | MIT | `vendor/react/react.production.min.js`, `vendor/react/react-dom.production.min.js` | Các trang tài liệu `*.dc.html`, Trang Giảng viên, trang thiết kế trong `design/`; các trang này ánh xạ URL unpkg sang bản cục bộ qua `window.__resources` nên **không gọi ra unpkg** |
| **PeerJS** | 1.5.4 | MIT | `vendor/peerjs/peerjs.min.js` | Chơi theo nhóm ngang hàng trong «Ben Phu Sa Game v4 Nhom.dc.html» (kèm máy chủ tín hiệu công cộng của PeerJS, xem Mục 5) |
| **Tweakpane** · cocopon | 4.0.5 | MIT (bản sao giấy phép: `vendor/tweakpane/LICENSE.txt`) | `vendor/tweakpane/tweakpane.min.js` | Bảng tinh chỉnh cảnh 3D cho người làm game (`js/tinh-chinh-3d.js`), chỉ nạp khi địa chỉ có `?tinh-chinh=1`; người chơi không tải tệp này |
| **Tailwind CSS** · Tailwind Labs | bản dựng rút gọn | MIT | `css/tw.css` (44 KB, chỉ chứa lớp tiện ích được dùng) | 10 trang |
| **Bản dựng Vite của trang lớp học KT330H** | — | React (MIT), biểu tượng **lucide-react** (ISC) và các gói phụ thuộc của chúng, đóng gói trong một tệp | `kt330h/assets/index-*.js` | `kt330h/index.html` |

Mã còn lại trong `js/`, `*.html`, `css/` (engine mô phỏng, cố vấn, hành trình, giao diện đất sét, service worker…) do nhóm tác giả viết.

## 2 · Phông chữ tự lưu trữ (`assets/fonts/`)

Tất cả theo **SIL Open Font License 1.1** (bản sao: `assets/fonts/OFL.txt`). OFL chỉ áp dụng cho các tệp phông; nó không ràng buộc phần còn lại của kho. Tên phông được bảo lưu theo điều khoản OFL.

| Họ phông | Tác giả / nguồn | Tệp |
|---|---|---|
| Be Vietnam Pro | Lâm Bảo, Tony Lê, Vietnam Type Foundry · Google Fonts | `BeVietnamPro-{300…800}-{latin,latin-ext,vietnamese}.woff2` |
| Plus Jakarta Sans | Tokotype · Google Fonts | `PlusJakartaSans-var-*.woff2` |
| Manrope | Mikhail Sharanda · Google Fonts | `Manrope-var-*.woff2` |
| IBM Plex Mono | IBM · Google Fonts | `IBMPlexMono-{400,600}-*.woff2` (một số bảng kiểu đặt tên họ là «JetBrains Mono» nhưng trỏ vào chính các tệp IBM Plex Mono này; không có tệp JetBrains Mono trong kho) |
| DM Serif Display | Colophon Foundry · Google Fonts | `DMSerifDisplay-400-*.woff2` |
| Nunito | Vernon Adams, Cyreal, Jacques Le Bailly · Google Fonts | `Nunito-var-*.woff2` |
| Baloo 2 | Ek Type · Google Fonts | `Baloo2-var-*.woff2` |

## 3 · Dữ liệu và mô hình 3D

| Thành phần | Giấy phép | Tệp | Ghi chú |
|---|---|---|---|
| **Bản đồ thế giới 1:110m** (`world-atlas`, topojson) · Mike Bostock | ISC; dữ liệu gốc **Natural Earth** thuộc phạm vi công cộng | `js/vendor/countries-110m.json` | Bản đồ trong Hộ Chiếu Thương Hiệu |
| **Đường bờ cù lao Tân Lộc và sông Hậu** · © OpenStreetMap contributors | ODbL 1.0 (ghi nguồn bắt buộc) | `assets/geo/tan-loc-clay.svg` | Giản lược để minh họa; dòng ghi nguồn đặt ngay dưới bản đồ trên `cham-homestay.html` và `cham/website.html` |
| **Mô hình nhà kho và container** · Kenney.nl, City Kit: Industrial v2.0 | CC0 1.0 (không bắt buộc ghi công; ghi để minh bạch) | `assets/models/tan-cang-warehouse.glb`, `assets/models/crate.glb`, `assets/models/Textures/colormap.png` | Chi tiết: `assets/models/SOURCES.md` |
| **Thuyền, nhà nổi, cây, bụi, đá, hoa, lục bình** · Kenney.nl, Watercraft Kit 2.1 và Nature Kit 2.1 | CC0 1.0 (không bắt buộc ghi công; ghi để minh bạch) | `assets/models/kenney-thuyen/` (3 mô hình + `Textures/colormap.png`), `assets/models/kenney-cay/` (16 mô hình); giấy phép gốc kèm trong từng thư mục | Trang Ra Khơi Cùng Lớp 3D (`ra-khoi-3d.html`) |

## 4 · Tài nguyên tải từ máy chủ ngoài khi vận hành

Các trang chính của bizonland.com (trang chủ, bốn trò chơi, hành trình, trang giảng viên, chính sách…) **không tải phông hay mã từ CDN**. Ngoại lệ, liệt kê để người dùng và cơ quan thẩm định biết:

| Nguồn ngoài | Trang | Ghi chú |
|---|---|---|
| **Google Fonts** (`fonts.googleapis.com`, `fonts.gstatic.com`) — phông OFL, phát qua máy chủ Google | `kt330h/index.html`, `BizOn Game 3D.html`, `Characters 3D.html`, `HQ Asset Gallery.html`, `Trang Giang Vien.dc.html`, 4 trang thang điểm `*.dc.html` | Điều khoản dịch vụ Google Fonts; trình duyệt gửi địa chỉ IP tới Google khi mở các trang này |
| **unpkg.com** — three.js 0.184.0 (MIT) qua import map | 3 trang xưởng ghe `bp3d-boat/` | Công cụ nội bộ dựng mô hình ghe, không nằm trong luồng chơi |
| **unpkg.com** — `@babel/standalone` 7.29.0 (MIT) | `bp3d-explainer.html` | Trang giải thích kỹ thuật |
| **YouTube** (`youtube-nocookie.com`) | Kho Âm nhạc | Chỉ tải sau khi người xem bấm phát |

## 5 · Dịch vụ bên thứ ba (không phải mã trong kho)

| Dịch vụ | Vai trò | Điều khoản |
|---|---|---|
| **Supabase** (Postgres, Auth, PostgREST) | Lưu kết quả lớp học, đăng nhập, RPC. Nhóm chỉ sở hữu phần SQL trong `supabase/` và mã gọi trong `js/`; nhóm **không dùng** thư viện `supabase-js` mà gọi REST trực tiếp | Supabase Terms of Service |
| **GitHub Pages** · GitHub Actions | Lưu trữ trang tĩnh và CI | GitHub Terms of Service |
| **Google Play** · Trusted Web Activity | Ứng dụng Android `io.github.thuyhuongctu.bizon` bọc trang web; mã bọc sinh bởi Bubblewrap, dùng thư viện **android-browser-helper 2.2.0** (Apache License 2.0) | Google Play Developer Distribution Agreement |
| **PeerJS Cloud** (máy chủ tín hiệu công cộng) | Kết nối ngang hàng cho chế độ chơi nhóm | Điều khoản của PeerJS |
| **Zenodo** (CERN) | DOI 10.5281/zenodo.21592241 cho bản phát hành | Điều khoản Zenodo |
| **GoatCounter** (mã nguồn mở, EUPL 1.2) | Đếm lượt xem trang ẩn danh từ 23/11/2026: không cookie, không lưu IP, không nạp mã của bên thứ ba (trang tự gửi yêu cầu `/count` từ `js/thong-ke.js`); chi tiết ở `chinh-sach.html#thong-ke` | Điều khoản và chính sách riêng tư của GoatCounter |
| **ND-GAIN Country Index** (University of Notre Dame), bản 2026 | Dữ liệu, không phải mã: điểm ND-GAIN, dễ tổn thương, sẵn sàng của 7 nước trung tâm trong Go Global (đặc tả 009). Chép 7 dòng vào `docs/research/du-lieu/nd-gain-2026-nuoc-trung-tam.csv` và `js/go-global-khi-hau.js` bằng `scripts/research/trich-nd-gain.mjs`; trang ghi nguồn và năm số liệu | ND-GAIN là công cụ mở, miễn phí; trích dẫn theo cách ND-GAIN đề xuất: «Notre Dame Global Adaptation Initiative Country Index (ND-GAIN). (2026). University of Notre Dame.» |

## 6 · Công cụ phát triển (không được phân phối cùng sản phẩm)

Chỉ chạy trên máy phát triển hoặc trong CI; không có mã của chúng trong trang web: Node.js, **Playwright** (Apache 2.0, kiểm thử trình duyệt), **html-validate** (MIT), **sharp**/libvips (Apache 2.0 / LGPL, xử lý ảnh), **ffmpeg** (LGPL, mã hoá lại video MP4 H.264/AAC), **rembg** (MIT) với mô hình U²-Net (Apache 2.0, tách nền ảnh — tệp mới, không ghi đè ảnh gốc), **Demucs** (MIT, tách giọng khỏi nhạc nền), **faster-whisper** (MIT) với mô hình Whisper (MIT, nhận dạng lời để kiểm phát âm), **edge-tts** (LGPL-3.0, gọi dịch vụ đọc của Edge), Android SDK và Gradle (xây gói Android), các action chính thức của GitHub.

Mười một lệnh cho Claude Code trong `.claude/skills/` (`balance-check`, `playtest-report`, `design-review`, `ux-review`; từ 16/11/2026 thêm `security-audit`, `localize`, `asset-audit`, `perf-profile`, `smoke-check`, `patch-notes`, `prototype` theo bản 1.3.0) phỏng theo các skill cùng tên của **Claude Code Game Studios** (© 2026 Donchitos, giấy phép **MIT**), đã Việt hóa và viết lại cho BizOn. Đây là hướng dẫn làm việc cho công cụ phát triển, không chạy trên trang web; mỗi tệp giữ dòng ghi nguồn. Toàn văn giấy phép MIT: <https://opensource.org/license/mit>.

Từ 25/11/2026, lệnh `security-audit` có thêm phần lần theo «nguồn → đích» trong DOM, «Cổng xác minh 7 câu» và bảng «Một mình chưa thành lỗi», phỏng theo các skill `hunt-dom`, `hunt-xss`, `hunt-open-redirect`, `triage-validation` của **Claude-BugHunter** (© 2026 Sachin Sharma, <https://github.com/elementalsouls/Claude-BugHunter>; mã theo MIT, nội dung skill theo giấy phép **CC BY 4.0** – <https://creativecommons.org/licenses/by/4.0/>). Đã thay đổi: rút gọn, Việt hóa, bỏ toàn bộ kỹ thuật tấn công, công cụ quét và mã của kho đó, chỉ giữ bảng kiểm phòng thủ cho trang tĩnh BizOn + Supabase. Không cài bộ công cụ Claude-BugHunter vào kho.

Lệnh `video-ngan` (`.claude/skills/video-ngan/`) và công cụ kiểm video `scripts/kiem-video.mjs` phỏng theo công thức kịch bản và `scripts/short_qa.py` của **Claude Animated Shorts** (© 2026 Mr omi, giấy phép **MIT**), viết lại bằng tiếng Việt và Node cho BizOn; không dùng ảnh tham khảo hay mã dựng hình của kho đó.


Lệnh `ffmpeg-skill` (`.claude/skills/ffmpeg-skill/`, thêm 19/11/2026) chép nguyên phần skill (`SKILL.md`, `scripts/`, `references/`, `templates/`) của **kajisho5/ffmpeg-skill** (© 2026 kajisho5, giấy phép **MIT**, toàn văn trong `LICENSE` cùng thư mục; nguồn và commit ghi ở `NGUON.md`): bộ script Python gọi ffmpeg trên máy để cắt, ghép, đổi khổ, gắn phụ đề, chuẩn độ to và kiểm video trước khi đăng. Đây là công cụ phát triển, không chạy trên trang web.

Bộ lệnh `yt-*` (`.claude/skills/yt-audit`, `yt-chapters`, `yt-comment`, `yt-edit`, `yt-package`, `yt-plan`, `yt-retention`, `yt-script`, `yt-seo`, `yt-shorts`, `yt-viral`, thêm 24/11/2026) chép 11 skill của **Jakeschincariol/youtube-agent-skill** (© 2026 Jake Schincariol, giấy phép **MIT**, toàn văn trong `.claude/skills/yt-script/LICENSE`; nguồn, commit và thay đổi ghi ở `.claude/skills/yt-script/NGUON.md`): hướng dẫn và công cụ Python (thư viện chuẩn, không gọi mạng) để viết kịch bản, tiêu đề, mô tả, chương mục, cắt Shorts và lên lịch cho kênh YouTube. Skill chỉ viết, không đăng video. Thay đổi duy nhất: đọc thêm hồ sơ giọng kênh `docs/youtube/giong-kenh.md`. Đây là công cụ phát triển, không chạy trên trang web.

Lệnh `diagram-design` (`.claude/skills/diagram-design/`, thêm 19/11/2026) chép phần skill (`SKILL.md`, `references/`, `scripts/`, 7 tệp khuôn trong `assets/`) của **cathrynlavery/diagram-design** (© 2025 Cathryn Lavery, giấy phép **MIT**, toàn văn trong `LICENSE` cùng thư mục; nguồn, commit và quy tắc BizOn ghi ở `NGUON.md`): hướng dẫn và script để vẽ sơ đồ (lưu đồ, dòng thời gian, hành trình người dùng, sơ đồ dữ liệu…) thành tệp HTML/SVG tự chứa. Biểu tượng đi kèm thuộc Tabler Icons (MIT), Simple Icons (CC0), log-z/logos (MIT) và Devicon (MIT), kê ở `THIRD_PARTY_LICENSES.md`. Đây là công cụ phát triển, không chạy trên trang web; sơ đồ nó tạo ra là tác phẩm của nhóm tác giả.

Lệnh `motion-design` (`.claude/skills/motion-design/`, thêm 19/11/2026) chép nguyên thư mục skill của **LottieFiles/motion-design-skill** (© 2025 LottieFiles, giấy phép **MIT**, toàn văn trong `LICENSE` cùng thư mục; nguồn, commit và quy tắc BizOn ghi ở `NGUON.md`): hướng dẫn căn thời gian, easing, dàn dựng và 12 nguyên tắc hoạt hình áp vào giao diện. Chỉ gồm tệp Markdown, không có script. Đây là công cụ phát triển, không chạy trên trang web.

**Spec Kit** (`.specify/`, các lệnh `speckit-*` trong `.claude/skills/`) lấy nguyên từ **github/spec-kit** bản 0.9.5.dev0 (© GitHub, Inc., giấy phép **MIT**), cài qua bản sao `thuyhuongctu/spec-kit`; chỉ phần hiến chương `.specify/memory/constitution.md` là viết riêng cho BizOn. Lệnh `dac-ta` (`.claude/skills/dac-ta/`) là lối vào tiếng Việt viết riêng cho BizOn, phỏng theo quy trình của Spec Kit, gọi lại các lệnh `speckit-*` chứ không chép mẫu. Đây là công cụ phát triển, không chạy trên trang web.

## 7 · Nội dung được tạo với sự hỗ trợ của công cụ AI

Một phần tài sản nghe nhìn của BizOn được dựng với công cụ AI rồi do nhóm tác giả biên tập, chọn lọc và tích hợp; nhóm **không** kê các phần máy tạo thuần tuý là tác phẩm của mình (phương án A, Mục F1 hồ sơ SHTT). Ghi ở đây để minh bạch với người dùng và cơ quan thẩm định:

| Nhóm tài sản | Phần công cụ tham gia | Phần của con người |
|---|---|---|
| Hình ảnh nhân vật, bối cảnh, sa bàn (`assets/`) | Tạo ảnh bằng công cụ AI | Ý tưởng, mô tả, chọn bản, tách nền, biên tập, hệ thống tạo hình thống nhất 760 × 1100 px |
| Bản thu âm nhạc (`assets/audio/`) | Hoà âm và giọng hát bằng công cụ sản xuất nhạc có AI (ghi trong `docs/loi-bai-hat.md`) | Toàn bộ lời ca, thể loại, nhịp độ, cấu trúc bài, nghe chọn qua nhiều vòng |
| Giọng Lumina và giọng Tu Phan | Mô hình giọng nhân bản | Giọng gốc là **giọng của chính hai tác giả**, tự đồng ý (xem `docs/ip/BIZON_EXTERNAL_MEDIA_PROVENANCE_phan-anh-tu-media_2026-08-04.md`) |
| Video giới thiệu (`assets/video/`) | Dựng hình bằng công cụ AI, ghép bằng ffmpeg | Kịch bản, lời dẫn, dựng, phụ đề |
| Trailer Bật Nghiệp bản v6 (`assets/video/bizon-trailer-v6-720p.mp4`, 16/11/2026) | Hình của bản v5, lời đọc của bản v4; nhạc nền không lời «Mekong Compass» của BizOn trải suốt video, tự hạ khi có lời (ffmpeg sidechaincompress), cân −14 LUFS | Chọn nhạc, mức hạ nhạc, cân âm lượng |
| Video hướng dẫn tiếng Anh «chơi một vòng Bật Nghiệp 3D» bản có nhạc (`assets/video/bat-nghiep-3d-huong-dan-en-v2.mp4`, 15/11/2026) | Quay màn hình game BizOn, phụ đề in trên hình; nhạc nền không lời «Mekong Compass» của BizOn (`assets/audio/mekong-compass.mp3`), nối vòng và trộn bằng ffmpeg | Kịch bản, quay, phụ đề, chọn nhạc và mức âm lượng |
| Lời đọc trailer Bật Nghiệp bản v3 (`assets/video/bizon-trailer-v3.mp4`) | Giọng thần kinh `en-US-AvaMultilingualNeural` của Microsoft (dịch vụ đọc của Edge); nhạc nền tách từ bản v2 bằng Demucs | Kịch bản, chọn cách đọc từng tên riêng tiếng Việt, căn giờ, trộn — xem `docs/video/trailer-bat-nghiep-loi-doc.md` |
| Video «Một trái sầu riêng, cả vùng cùng sầu» (`assets/video/sau-rieng-ma-so-*.mp4`) | Hình ghép từ ảnh Hộ Chiếu Sầu Riêng (đã tạo với công cụ AI, xem dòng đầu bảng) bằng `scripts/video/dung-sau-rieng.mjs`; nhạc nền không lời «Mekong Compass» của BizOn | Kịch bản và tra nguồn (`docs/video/kich-ban-sau-rieng-ma-so-vung-trong.md`), **giọng đọc VI/EN của tác giả Đỗ Thùy Hương** (tác giả cung cấp tệp), dựng cảnh, căn giờ |
| Video vẽ tay khổ dọc «Một trái sầu riêng, cả vùng cùng sầu» (`assets/video/sau-rieng-ma-so-doc-ve-tay-*`, 13/11/2026) | Hình vẽ bằng mã (nét chì, khối màu, máy quay) dựng với bộ công cụ **Lemo-Opuscar** (`lemomo-ai/lemo-opuscar`, © 2026 Lemomo, mã giấy phép **MIT**), theo phong cách Tablet Sketch Explainer; nhạc nền viết riêng, phát bằng mẫu âm thanh **FreePats** và **Karoryfer Samples** (CC0 1.0); chữ trên hình dùng phông Caveat, Patrick Hand (SIL OFL 1.1) và Be Vietnam Pro | Kịch bản, số liệu có nguồn, lời đọc (bản ghi tiếng Việt sẵn có của BizOn), chọn phong cách, duyệt hình. Tài liệu hướng dẫn phong cách của Lemo-Opuscar (CC BY-NC 4.0) chỉ dùng trên máy khi dựng, không nằm trong kho |
| Video vẽ tay khổ dọc CHAM «Hòa vốn sau năm tháng» (`assets/video/cham-hoa-von-ve-tay-*`, 14/11/2026), hai bản tiếng Việt và tiếng Anh | Hình vẽ bằng mã (nét chì, khối màu, máy quay) dựng với bộ công cụ **Lemo-Opuscar** (`lemomo-ai/lemo-opuscar`, © 2026 Lemomo, mã giấy phép **MIT**), theo phong cách Tablet Sketch Explainer; nhạc nền viết riêng, phát bằng mẫu âm thanh **FreePats** và **Karoryfer Samples** (CC0 1.0); chữ trên hình dùng phông Caveat, Patrick Hand (SIL OFL 1.1) và Be Vietnam Pro | Kịch bản và số liệu từ học liệu CHAM (`docs/video/kich-ban-cham-hoa-von.md`), **giọng đọc tiếng Việt và tiếng Anh của tác giả Đỗ Thùy Hương** (tệp gốc trong `assets/video/src/cham-hoa-von/`), bố cục trang vẽ, duyệt hình. Tài liệu hướng dẫn phong cách của Lemo-Opuscar (CC BY-NC 4.0) chỉ dùng trên máy khi dựng, không nằm trong kho |
| Video vẽ tay khổ dọc Bến Phù Sa «Thứ không treo lên sào được» (`assets/video/ben-phu-sa-cay-beo-ve-tay-*`, 14/11/2026), hai bản tiếng Việt và tiếng Anh | Hình vẽ bằng mã (nét chì, khối màu, máy quay) dựng với bộ công cụ **Lemo-Opuscar** (`lemomo-ai/lemo-opuscar`, © 2026 Lemomo, mã giấy phép **MIT**), theo phong cách Tablet Sketch Explainer; nhạc nền viết riêng, phát bằng mẫu âm thanh **FreePats** và **Karoryfer Samples** (CC0 1.0); chữ trên hình dùng phông Caveat, Patrick Hand (SIL OFL 1.1) và Be Vietnam Pro | Kịch bản và tra nguồn (`docs/video/kich-ban-ben-phu-sa-cay-beo.md`: Cục Du lịch Quốc gia 2021, Báo Công Thương 2023, Tuổi Trẻ 2024), **giọng đọc tiếng Việt và tiếng Anh của tác giả Đỗ Thùy Hương** (tệp gốc trong `assets/video/src/ben-phu-sa-cay-beo/`), bố cục trang vẽ, duyệt hình |
| Video «Đường ngắn nhất đi qua Singapore» về Cảng Cái Mép (`assets/video/cang-cai-mep-*`, 21/11/2026), hai bản tiếng Việt và tiếng Anh | Lời đọc bằng giọng máy **HeyGen Voice 1 Turbo** (giọng công khai «Deirdre», gọi qua Agensi), cắt từng câu theo mốc ký tự bằng `scripts/video/cat-giong-theo-cau.py`; hình là 4 ảnh chụp màn hình thật của Bật Nghiệp 3D (`assets/video/src/cang-cai-mep/`) và hình vẽ bằng mã (`scripts/video/cang-cai-mep/canh.html`), dựng bằng `scripts/video/dung-cang-cai-mep.mjs`; nhạc nền không lời «Mekong Compass» của BizOn. Đã thử nhân bản giọng tác giả bằng Fish Audio nhưng không dùng vì sai dấu tiếng Việt. **Từ 03/12/2026 bản tiếng Việt dùng giọng thật của tác giả** (`assets/video/cang-cai-mep-vi-v2*`, 13 câu tự thu, nguồn ở `assets/video/src/cang-cai-mep/vi-giong-chi/`); bản tiếng Anh vẫn giọng máy | Kịch bản và tra nguồn (`docs/video/kich-ban-cang-cai-mep.md`: SGGP 2023, Cảng vụ Hàng hải Vũng Tàu 2024, ITF/OECD 2015), chọn giọng, nghe kiểm bằng Whisper, dựng cảnh, căn giờ, duyệt |
| Sa bàn đất sét logistics (`assets/hc/sa-ban/*.webp`: cảng Cái Mép – Thị Vải, kho lạnh nông sản, cửa khẩu quốc tế; ảnh bìa video cảng `assets/video/cang-cai-mep-poster-v2.*`, 22/11/2026) | Tạo ảnh bằng công cụ thiết kế AI Stitch theo mô tả của tác giả (tác giả cung cấp tệp); chuyển sang WebP bằng ffmpeg | Tác giả viết mô tả, tạo và chọn bản; chọn 3/33 sa bàn có chữ trên biển đúng chính tả, không có bản đồ hay logo hãng thật; gắn vào chặng tương ứng của Hộ Chiếu Sầu Riêng |
| Mô hình 3D Thanh Long cưỡi mây (`assets/models/rong-bay-doi-bizon.glb`) và ảnh nền không rồng (`assets/illustrations/rong-bay-doi-bizon-nen.webp`), màn đăng nhập BizOn Game 3D | Meshy AI dựng từ chính tranh `rong-bay-doi-bizon-v5.webp` của BizOn (vẽ lại tranh trên nền trắng, Image to 3D, Remesh; vẽ lại nền bỏ rồng), 06/11/2026, tài khoản trả phí của tác giả | Tranh gốc, chọn bản, giảm lưới và màu vẽ cho web, đặt vào cảnh (`js/game3d-rong.js`); cách làm ghi ở `assets/models/SOURCES.md` |
| Nhân vật 3D có xương của BizOn Game 3D (`assets/models/nhan-vat/*.glb`) | Meshy AI dựng từ chính ảnh gốc của từng nhân vật (`assets/character/solid/`), gắn xương và clip chuyển động thư viện Meshy, 06/11/2026, tài khoản trả phí của tác giả | Ảnh gốc, chọn bản, giảm lưới và màu vẽ cho web, điều khiển trạng thái trong game (`bizon-characters.js`); cách làm ghi ở `assets/models/SOURCES.md` |

Điều khoản dịch vụ của từng công cụ tại thời điểm tạo được lưu kèm hồ sơ SHTT (việc 🔎 trong tài liệu nguồn gốc media).

## 8 · Nhãn hiệu và tên gọi của bên thứ ba xuất hiện trong nội dung

- **Đại học Cần Thơ** và **Trường Kinh tế** (`assets/docs/ctu-logo.png`, `assets/docs/soe-logo.png`, bản nền trong suốt `assets/docs/soe-logo-v2.png`): logo thuộc nhà trường; chỉ xuất hiện trên chứng nhận của lớp có cấu hình đơn vị cấp là CTU và trong tư liệu lớp học KT330H; không phải tài sản của nhóm và không nằm trong đơn nhãn hiệu nào của BizOn.
- Tên các nền tảng được nhắc tới để so sánh trong tài liệu học thuật (Capsim, Harvard Business Publishing, Forio…) là nhãn hiệu của chủ sở hữu tương ứng, dùng theo nghĩa mô tả.
- Các thương hiệu trong trò chơi (Alpha, Star Clay, Mekong, Kim Long Exports, Lumina…) là **hư cấu**, do nhóm tạo ra.
- Bộ học liệu CHAM (`cham/`) nhắc tên cơ sở và nền tảng có thật theo nghĩa mô tả, lấy từ thông tin đăng công khai: **Homestay Cẩm Lụa** (đối thủ trong Đấu trường Tân Lộc, giá theo thông tin đăng công khai, cần kiểm chứng), các vườn và di tích trên cù lao Tân Lộc, **Foody**, **Facebook**, **Zalo**. «Sơn Ca Garden» và «Green Lộc Retreat» trong Đấu trường là **hư cấu**.
- Ảnh minh họa đất sét trên trang Góc giảng viên (`assets/giang-vien/*.webp`) và ảnh chính của bộ CHAM (`assets/cham/clay-v2/*.webp`) do tác giả cung cấp (29/10/2026), thuộc nhóm tài sản tạo với công cụ AI ở Mục 7. Ảnh minh họa vườn trái cây, làng nghề, món ăn và thức uống trên màn hình «Khám phá cù lao» (`assets/cham/anh-v2/*.webp`) cũng do tác giả cung cấp; tên vườn, làng nghề ghi theo tác giả, không phải ảnh chụp cơ sở thật. Mọi ảnh trưng bày trong `assets/cham/` và `assets/giang-vien/` có dòng bản quyền in trên ảnh, góc dưới bên phải: «© 2026 Đỗ Thùy Hương · CHAM Tân Lộc» cho ảnh CHAM, «© 2026 BizOn · Đỗ Thùy Hương & Phan Anh Tú» cho ảnh Góc giảng viên; trang neo ảnh về góc này khi khung cắt ảnh. Ảnh `ca-phe-sua-da.webp` có hộp sữa đặc mang nhãn giống một thương hiệu sữa trong nước, chỉ là chi tiết trang trí. Ảnh `bang-diem-csv.webp` có tên một số thương hiệu quốc tế làm chữ trang trí trong bảng mẫu; các tên này là nhãn hiệu của chủ sở hữu, xuất hiện theo nghĩa minh họa, không hàm ý liên kết.

---

## English summary

This file lists every component of BizOn that the two authors did not create, with its licence: vendored JavaScript libraries (three.js r184 and add-ons, MIT; GSAP 3.15.0, GSAP Standard "No Charge" License; @formkit/auto-animate 0.10.0, MIT; D3 7.9.0 and topojson-client 3.1.0, ISC; React 18.3.1, MIT; PeerJS 1.5.4, MIT; a purged Tailwind CSS build, MIT; a Vite bundle with React and lucide-react for the KT330H classroom page; Kazuhiko Arase’s QR Code Generator, MIT), self-hosted fonts under the SIL Open Font License 1.1 (Be Vietnam Pro, Plus Jakarta Sans, Manrope, IBM Plex Mono, DM Serif Display, Nunito, Baloo 2), OpenStreetMap coastline data for the Tân Lộc map (ODbL), the world-atlas 110m map (ISC, Natural Earth data in the public domain), Kenney.nl models from the City, Watercraft and Nature kits (CC0), the few pages that still load Google Fonts, three.js or Babel from a CDN, the hosted services the product relies on (Supabase, GitHub Pages, Google Play with android-browser-helper under Apache 2.0, PeerJS Cloud, Zenodo), development-only tools, AI-assisted media with the human contribution stated, and third-party marks that appear in the content. None of these components is covered by BizOn's proprietary licence or claimed in the authors' copyright or trademark filings. Update the relevant table in the same pull request whenever a dependency changes; `test/third-party-notices.test.js` checks that every vendored file and font family is listed.
