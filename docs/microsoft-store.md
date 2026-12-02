# Đưa BizOn lên Microsoft Store (Windows)

BizOn lên Microsoft Store dưới dạng **PWA đóng gói bằng PWABuilder**: dùng chính trang https://bizonland.com, không viết lại ứng dụng. App tự cập nhật theo web. Chỉ cần nộp lại khi đổi tên, biểu tượng hay `manifest.webmanifest`.

Chuẩn bị ngày 30/11/2026. Ảnh và câu chữ dưới đây khớp phạm vi miễn phí của đặc tả 013 và trang Chính sách.

## Chi phí và thời gian

| Khoản | Chi phí |
|---|---|
| Tài khoản nhà phát triển cá nhân (Partner Center) | **Miễn phí** (Microsoft đã bỏ phí đăng ký cho cá nhân) |
| PWABuilder (công cụ đóng gói của Microsoft) | Miễn phí |
| Phí năm, phí theo lượt tải | Không có |

- **Xác minh tài khoản:** cần giấy tờ tùy thân, thường xong trong 1–2 ngày.
- **Duyệt bản nộp:** thường vài ngày.

## Đã có sẵn trong kho

- `manifest.webmanifest`:
  - tên, mô tả, biểu tượng 192/512 và biểu tượng maskable;
  - `orientation: any`, để dùng được cả màn hình ngang trên máy tính;
  - danh mục `education`, `games`;
  - 6 ảnh chụp (3 ngang, 3 dọc) trong `assets/store/`.
- **Service worker** chạy ngoại tuyến.
- **Chính sách quyền riêng tư** VI/EN: https://bizonland.com/chinh-sach.html
- **5 ảnh 1920 × 1080 để tải lên trang Store**, trong `docs/ms-store-assets/` (thư mục này không đưa lên web):

  | Tệp | Nội dung |
  |---|---|
  | `ms-01-bat-nghiep-3d-1920x1080.png` | Bật Nghiệp 3D: đội khởi nghiệp cưỡi rồng trên bản đồ Việt Nam (ảnh đầu) |
  | `ms-02-trang-chu-1920x1080.png` | Trang chủ: lối vào cho sinh viên, giảng viên, người tự học |
  | `ms-03-ho-chieu-sau-rieng-3d-1920x1080.png` | Hộ Chiếu Sầu Riêng 3D: chọn vai trong đội 5 người |
  | `ms-04-ben-phu-sa-3d-1920x1080.png` | Bến Phù Sa: chợ nổi, 5 tuần, mỗi tuần 3 quyết định |
  | `ms-05-ben-bizon-3d-1920x1080.png` | Bến BizOn 3D: chọn vai, đi thẳng tới từng game |

## Việc chị làm, theo thứ tự

**Trước hết:** làm xong việc chuyển tên miền sang kho BizOn-site (`docs/trien-khai-bizon-site.md`), để `https://bizonland.com/` ổn định. Gói Store trỏ thẳng vào địa chỉ này.

### 1. Mở tài khoản Partner Center (cá nhân)

1. Vào https://storedeveloper.microsoft.com, bấm **Get started for free**, chọn **Individual developer**, đăng nhập bằng tài khoản Microsoft của chị. Phải bắt đầu từ trang này mới được miễn phí; vào thẳng Partner Center sẽ gặp quy trình cũ có phí.
2. Điền tên hiển thị nhà phát hành, ví dụ **BizOn – Đỗ Thùy Hương & Phan Anh Tú**, hoặc **BizOn Team**. Tên này hiện trên trang Store.
3. Xác minh danh tính bằng giấy tờ tùy thân bản gốc và ảnh chân dung, chụp bằng điện thoại nơi đủ sáng. Xong thì bấm **Go to Partner Center dashboard**.

### 2. Giữ tên app

1. Partner Center → **Apps and games** → **New product** → **MSIX or PWA app**.
2. Giữ tên **BizOn Bật Nghiệp**, cùng tên với bản CH Play. Nếu trùng thì dùng **BizOn – Business Simulation**.
3. Mở **Product management → Product identity** và chép ba giá trị:
   - **Package/Identity/Name**;
   - **Package/Identity/Publisher** (dạng `CN=…`);
   - **Publisher display name**.

### 3. Đóng gói bằng PWABuilder

1. Vào https://www.pwabuilder.com, nhập `https://bizonland.com`, bấm **Start**.
2. Xem bảng điểm. Manifest đã có ảnh chụp, danh mục, biểu tượng, hướng xoay; các mục «tùy chọn» còn thiếu không chặn việc nộp.
3. Bấm **Package for stores → Windows → Generate package**:
   - điền ba giá trị ở bước 2;
   - **App version:** `1.0.0` (lần sau tăng `1.0.1`…).
4. Tải tệp zip về. Trong đó có gói `.msixbundle` và tệp hướng dẫn. Chỉ tải gói `.msixbundle` lên Store.

### 4. Tạo bản nộp trong Partner Center

| Mục | Điền |
|---|---|
| **Pricing and availability** | Free · mọi thị trường (hoặc chọn Việt Nam, Indonesia và các nước có lớp) · Không mua trong app |
| **Properties** | Category: **Education** · Privacy policy URL: `https://bizonland.com/chinh-sach.html` · Website: `https://bizonland.com` · Support contact: `bricoleur@bizonland.com` |
| **Age ratings** | Trả lời bảng hỏi IARC theo mục «Bảng hỏi độ tuổi» bên dưới |
| **Packages** | Tải lên tệp `.msixbundle` từ PWABuilder |
| **Store listings** | Thêm hai ngôn ngữ: **Tiếng Việt** và **English (United States)**, dán nội dung ở mục «Nội dung trang Store», tải 5 ảnh trong `docs/ms-store-assets/` theo đúng thứ tự |

Bấm **Submit to the Store**.

## Nội dung trang Store

### Tiếng Việt

- **Tên:** BizOn Bật Nghiệp
- **Mô tả ngắn:** Game mô phỏng kinh doanh 3D phong cách đất sét cho lớp học khởi nghiệp và kinh doanh quốc tế.
- **Mô tả:**

  > BizOn là hệ sinh thái game mô phỏng kinh doanh 3D phong cách đất sét, làm tại Cần Thơ cho sinh viên và lớp học kinh tế. Người chơi ra quyết định, thấy ngay kết quả và giải thích được vì sao.
  >
  > • Bến Phù Sa: khởi nghiệp ở chợ nổi miền Tây, 5 tuần, mỗi tuần 3 quyết định.
  > • Bật Nghiệp 3D: điều hành doanh nghiệp qua 6 vòng trên bản đồ Việt Nam, đội 5 vai CEO, CFO, CMO, COO, Thư ký.
  > • Hộ Chiếu Sầu Riêng: đưa sầu riêng Việt Nam ra thế giới, chọn kênh xuất khẩu, mã vùng trồng, kiểm nghiệm.
  > • Hộ Chiếu Thương Hiệu, BizOn Arcade, Hành trình 3 bậc và công cụ cho giảng viên.
  >
  > Cố vấn học tập Lumina gợi ý và đặt câu hỏi theo luật của game; đối thủ là đối thủ ảo chạy theo luật.
  >
  > Gói Khám phá dùng ngay, không cần tài khoản: BizOn Arcade, Bến Phù Sa, video, trang Bằng chứng và Học thuật. Bật Nghiệp, các Hộ chiếu, Hành trình 3 bậc, các Lab và công cụ giảng viên mở bằng mã lớp do giảng viên cấp, từ ngày 02/12/2026.
  >
  > Không quảng cáo. Chơi ở chế độ thông thường thì dữ liệu chỉ lưu trên máy. Khi nhập mã lớp, kết quả từng vòng được gửi cho giảng viên chấm điểm, theo Chính sách quyền riêng tư.
  >
  > Sản phẩm giáo dục của nhóm BizOn: Đỗ Thùy Hương và Phan Anh Tú, Trường Kinh tế, Đại học Cần Thơ.

- **Tính năng nổi bật (Product features):**
  - Game 3D đất sét chạy ngay trên Windows, không cần cài thêm phần mềm
  - Đội 5 vai, quyết định theo vòng, báo cáo cuối ván
  - Song ngữ Việt và Anh
  - Chơi được khi mất mạng sau lần mở đầu tiên
  - Màn hình lớp học và trang giảng viên (cần mã lớp)
- **Từ khóa:** mô phỏng kinh doanh, khởi nghiệp, kinh doanh quốc tế, game học tập, đại học, Việt Nam, xuất khẩu

### English

- **Name:** BizOn Bật Nghiệp
- **Short description:** 3D clay-style business simulation games for entrepreneurship and international business classes.
- **Description:**

  > BizOn is an ecosystem of 3D clay-style business simulation games, made in Can Tho, Vietnam, for students and business classes. Players make decisions, see the results at once, and learn to explain why.
  >
  > • Ben Phu Sa: start a business at a Mekong floating market, 5 weeks, 3 decisions a week.
  > • Bat Nghiep 3D: run a company for 6 rounds across a map of Vietnam, in a team of 5 roles (CEO, CFO, CMO, COO, Secretary).
  > • Durian Passport: take Vietnamese durian to the world by choosing export channels, growing-area codes and testing.
  > • Brand Passport, BizOn Arcade, the 3-Level Journey and tools for instructors.
  >
  > Lumina, a rule-based learning advisor, gives hints and asks questions; rivals are rule-based virtual competitors.
  >
  > The Discovery pack works right away, with no account: BizOn Arcade, Ben Phu Sa, videos, and the Evidence and Academic pages. Bat Nghiep, the Passports, the 3-Level Journey, the Labs and instructor tools open with a class code from your instructor, from 2 December 2026.
  >
  > No ads. In normal play, data stays on your device. When you enter a class code, each round's results are sent to your instructor for grading, as described in the Privacy Policy.
  >
  > An education product by the BizOn team: Do Thuy Huong and Phan Anh Tu, School of Economics, Can Tho University.

- **Product features:**
  - 3D clay games that run on Windows with no extra software
  - Teams of 5 roles, round-based decisions, end-of-game report
  - Vietnamese and English
  - Works offline after the first visit
  - Classroom screen and instructor pages (class code required)
- **Keywords:** business simulation, entrepreneurship, international business, educational game, university, Vietnam, export

## Bảng hỏi độ tuổi (IARC)

| Câu hỏi | Trả lời |
|---|---|
| Loại ứng dụng | Game hoặc ứng dụng giáo dục |
| Bạo lực, máu, nội dung tình dục, ngôn ngữ thô tục, ma túy, rượu, thuốc lá | Không |
| Cờ bạc, cờ bạc mô phỏng | Không (tiền trong game là tiền ảo của mô phỏng kinh doanh, không đổi ra tiền thật) |
| Người dùng trò chuyện hay gửi nội dung cho nhau | Không có trò chuyện. Tên đội hiện trên bảng xếp hạng lớp khi có mã lớp. |
| Chia sẻ vị trí | Không |
| Mua trong ứng dụng | Không |
| Quảng cáo | Không |

Kết quả thường là **Mọi lứa tuổi** (PEGI 3 / ESRB Everyone).

## Lưu ý về chính sách của Microsoft Store

- **Mã lớp:** mã lớp do trường cấp, không bán trong app. App không có nút mua hay giá. Nút «Xin mã dùng thử một học kỳ» chỉ dẫn tới trang Liên hệ, nên không dính quy định thanh toán trong app.
- **Tên ứng dụng và ảnh:** phải đúng nội dung thật. Không ghi «miễn phí» cho cả app, vì các game ngoài Gói Khám phá cần mã lớp.
- **Khi đổi phạm vi miễn phí hoặc Chính sách:** sửa lại mô tả trang Store cho khớp, như với CH Play.
- **Tài liệu CH Play còn ghi cũ:** `docs/huong-dan-ch-play.md` còn ghi «Không thu thập dữ liệu» và địa chỉ `thuyhuongctu.github.io/BizOn`. Phần khai báo dữ liệu ở CH Play nên sửa theo đúng câu trên (dữ liệu chỉ gửi khi có mã lớp) khi chị cập nhật Play Console.

## Lần cập nhật sau

- **Đổi nội dung trang web:** không cần làm gì, app tự cập nhật.
- **Đổi tên, biểu tượng, `manifest.webmanifest`:** chạy lại PWABuilder với số phiên bản mới (`1.0.1`…), rồi tải gói mới lên một bản nộp mới.
- **Chụp lại ảnh khi giao diện đổi nhiều:**
  - ảnh 1920 × 1080 lưu tệp mới trong `docs/ms-store-assets/`, không ghi đè ảnh cũ;
  - ảnh manifest để trong `assets/store/`.
