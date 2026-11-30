# Đặc tả tính năng: Màn hình lớp học báo «đội cần giúp»

**Nhánh**: `claude/doi-can-giup` (thư mục đặc tả `015-doi-can-giup`)

**Ngày tạo**: 2026-11-30

**Trạng thái**: Đã làm rõ (30/11/2026), có kế hoạch và danh sách việc; chờ Hương duyệt.

**Đầu vào**: Hương duyệt ngày 30/11/2026 làm trước ý «đội cần giúp», phỏng theo ứng dụng Agent Standup (Atoll92/agent-standup,
giấy phép MIT). Ứng dụng đó đánh dấu agent bị kẹt (⏳ việc chạy quá một phút), im lặng (💤 3 phút), làm lặp (♻), lỗi (✗).
Với BizOn: trên Màn hình lớp học, mỗi đội một ô có dấu hiệu; giảng viên nhìn là biết đội nào cần tới hỗ trợ. Việc kế tiếp
(đặc tả riêng) là clip 25 giây để chia sẻ.

## Hiện trạng (đọc kho ngày 30/11/2026, main ở `a707c520`)

- `man-hinh-lop-hoc.html` (màn chiếu cho giảng viên, có cổng mã lớp từ 04/01/2027): bốn thẻ Bến Phù Sa, Hộ Chiếu Thương Hiệu,
  Hộ Chiếu Sầu Riêng, Bật Nghiệp; sa bàn 3D và bảng xếp hạng; làm mới 20 giây một lần (`setInterval(refresh, 20000)`).
- **Bến Phù Sa, Hộ Chiếu Thương Hiệu, Hộ Chiếu Sầu Riêng** gửi `live_progress` qua `js/live-progress.js` **sau mỗi vụ/tuần/quý**
  (`BizOnLive.report`): mỗi sinh viên × lớp × trò một dòng, có `round`, `rounds_total`, `score`, `finished`, `updated_at`.
  Màn hình đọc bằng `bizon_live_progress_class` (chỉ chủ lớp). **Không có nhịp «còn đang thao tác»**: giữa hai vụ, máy chủ không biết
  đội đang nghĩ hay đã bỏ máy.
- **Bật Nghiệp** không gửi `live_progress`; màn hình đọc lượt nộp từng vòng qua `bizon_submissions_v2` (chỉ chủ lớp), hàm này
  **gộp mỗi đội × vòng còn một dòng mới nhất**, nên không biết đội đã nộp lại một vòng mấy lần. Bảng `round_submissions` vẫn giữ
  mọi lần nộp (không có ràng buộc duy nhất).
- Lỗi phía máy sinh viên (nộp hỏng, mất mạng) không ghi theo đội trên máy chủ.
- Các trang game gọi `BizOnLive.report` đều thuộc hoặc gần hồ sơ bản quyền (`ben-phu-sa*.html`, `brand-passport.html`,
  `Ho Chieu Thuong Hieu 3D.html`); `js/live-progress.js` là tệp dùng chung, không thuộc danh sách hồ sơ.
- Màn chiếu thường **chiếu cho cả lớp xem**.

## Làm rõ

Hương trả lời ngày 30/11/2026 (chọn cả bốn phương án đề xuất):

| # | Câu hỏi | Hương chọn | Ảnh hưởng |
|---|---|---|---|
| 1 | Ai thấy dấu hiệu (màn chiếu cho cả lớp xem) | **Chỉ giảng viên**: ẩn sẵn trên màn chiếu, bật bằng nút 👁 «Đội cần giúp», hoặc mở sẵn khi có `?gv=1` (giảng viên mở trên máy riêng) | FR-005 |
| 2 | Ngưỡng ⏳ | **Theo nhịp lớp**: chờ quá 2 × thời gian trung vị một vòng của lớp, tối thiểu 6 phút | FR-002 |
| 3 | 💤 «ngưng thao tác» | **Làm ở PR 2**: nhịp «còn thao tác» mỗi 2 phút trong `js/live-progress.js` (dùng chung, không sửa trang khóa) + migration | Câu chuyện 2, FR-008 |
| 4 | ♻ đo bằng gì | **Bật Nghiệp nộp lại cùng một vòng từ 2 lần**; ba game kia không có ♻ | Câu chuyện 2, FR-009 |

## Kịch bản người dùng và kiểm thử *(bắt buộc)*

### Câu chuyện 1 – Giảng viên thấy ngay đội chậm hoặc tụt lại (Ưu tiên: P1)

**Người dùng:** giảng viên đứng lớp, trợ giảng.

**Hành trình:** giảng viên mở Màn hình lớp học như mọi buổi. Mỗi đội có một ô nhỏ: ⏳ khi đội lâu chưa sang vòng mới so với nhịp
cả lớp, ⏬ khi đội tụt sau đội nhanh nhất từ 2 vòng trở lên, ✓ khi đã xong ván. Một danh sách «Đội cần giúp» xếp đội chờ lâu nhất
lên đầu, ghi «chờ 9 phút ở vòng 3». Di chuột hoặc chạm vào dấu hiệu thì thấy lý do.

**Vì sao ưu tiên này:** chỉ dùng dữ liệu đang có, không sửa game, không thêm bảng; giảng viên dùng được ngay buổi sau.

**Cách thử độc lập:** dữ liệu giả lập (`page.route` cho `bizon_live_progress_class`, `bizon_submissions_v2`) với các đội ở vòng và giờ
cập nhật khác nhau; kiểm dấu hiệu, thứ tự danh sách, câu chữ VI/EN, 360 px và màn chiếu 1920 px.

**Chuẩn đầu ra:** gián tiếp CLO-E (hợp tác 5 vai): giảng viên tới đúng đội đang vướng để đặt câu hỏi gợi mở, không giải hộ.

**Kịch bản nghiệm thu:**
1. **Cho** lớp có 8 đội Bến Phù Sa, cả lớp mất trung bình 3 phút mỗi tuần, đội Sen dừng ở tuần 2 từ 9 phút trước, **khi** giảng viên
   nhìn màn hình, **thì** ô của đội Sen có ⏳ và danh sách «Đội cần giúp» có dòng «Sen · chờ 9 phút ở tuần 2» đứng đầu.
2. **Cho** đội nhanh nhất ở vòng 5 Bật Nghiệp, đội Gốm ở vòng 3, **khi** màn hình làm mới, **thì** ô đội Gốm có ⏬.
3. **Cho** đội đã xong ván, **khi** màn hình làm mới, **thì** ô có ✓ và đội không nằm trong «Đội cần giúp».
4. **Cho** màn hình ở chế độ minh họa (không lớp thật), **khi** mở, **thì** dấu hiệu chạy trên dữ liệu minh họa, ghi rõ «minh họa».

---

### Câu chuyện 2 – Biết đội đã ngưng thao tác hoặc đang làm lặp (Ưu tiên: P2)

**Người dùng:** giảng viên.

**Hành trình:** ngoài P1, ô của đội có 💤 khi không ai trong đội chạm vào game vài phút (máy còn mở), và ♻ khi đội làm lặp một
việc (Bật Nghiệp: nộp lại cùng một vòng từ 2 lần).

**Vì sao ưu tiên này:** cần dữ liệu mới (nhịp «còn thao tác», số lần nộp lại), tức là thêm migration và thêm lượt gọi máy chủ.

**Cách thử độc lập:** smoke SQL cho cột/hàm mới trên Postgres cục bộ; Playwright với dữ liệu giả lập.

**Kịch bản nghiệm thu:**
1. **Cho** đội Sầu Riêng mở game nhưng không chạm 5 phút, **khi** màn hình làm mới, **thì** ô có 💤 «không thao tác 5 phút». (Bật Nghiệp không gửi tiến độ trực tiếp nên không có 💤.)
2. **Cho** đội Bật Nghiệp nộp lại vòng 2 ba lần, **khi** màn hình làm mới, **thì** ô có ♻ 3.

---

### Trường hợp biên

- Lớp mới bắt đầu, chưa đủ dữ liệu nhịp (chưa đội nào xong vòng 1): dùng ngưỡng tối thiểu, không báo ⏳ trong 6 phút đầu.
- Đội chỉ còn một máy, hoặc nhiều sinh viên cùng đội gửi tiến độ: gộp theo tên đội, lấy lần cập nhật mới nhất.
- Giảng viên mở màn hình giữa buổi: dấu hiệu tính theo `updated_at` có sẵn, không cần đã mở từ đầu.
- Đồng hồ máy giảng viên lệch: lấy mốc «bây giờ» là giờ máy, nhưng không sớm hơn lần cập nhật mới nhất của lớp (không ra thời gian chờ âm).
- Lớp đông (30–40 đội): danh sách «Đội cần giúp» chỉ hiện 8 đội đầu, có «xem thêm».
- Giảm chuyển động: dấu hiệu không nhấp nháy, chỉ đổi màu viền.
- Chế độ minh họa và `DEMO-2026`: không gọi máy chủ.

## Yêu cầu *(bắt buộc)*

### Yêu cầu chức năng

- **FR-001**: Màn hình lớp học PHẢI tính cho mỗi đội: vòng hiện tại, thời gian từ lần cập nhật gần nhất, đã xong hay chưa (từ
  `live_progress` với ba game có dữ liệu, từ lượt nộp với Bật Nghiệp).
- **FR-002**: ⏳ khi đội chưa xong và thời gian chờ vượt ngưỡng: 2 × thời gian trung vị một vòng của lớp ở game đang xem, tối thiểu 6 phút. Khi chưa đủ dữ liệu nhịp, dùng thời gian mặc định của từng game (Bến Phù Sa 3 phút/tuần, Hộ Chiếu 6 phút/quý hay vụ, Bật Nghiệp 8 phút/vòng).
- **FR-003**: ⏬ khi đội tụt sau đội nhanh nhất từ 2 vòng trở lên; ✓ khi đã xong ván.
- **FR-004**: Danh sách «Đội cần giúp» xếp theo thời gian chờ giảm dần, mỗi dòng ghi tên đội, dấu hiệu, «chờ N phút ở vòng R».
- **FR-005**: Dấu hiệu và danh sách chỉ hiện khi giảng viên bật nút 👁 «Đội cần giúp» (mặc định tắt trên màn chiếu) hoặc mở bằng `?gv=1`; khi tắt, màn chiếu giữ nguyên như hiện nay. Lựa chọn bật/tắt nhớ trên máy.
- **FR-006**: Song ngữ VI/EN; chạm ≥ 44 px; không tràn ở 360 px; tương phản ≥ 4,5; dấu hiệu có chữ (không chỉ màu, không chỉ biểu tượng).
- **FR-007**: Hàm tính dấu hiệu là hàm thuần trong `js/man-hinh-lop-hoc-data.js`, test được trong Node.
- **FR-008** *(P2)*: `js/live-progress.js` gửi nhịp «còn thao tác» tối đa mỗi 2 phút khi có chạm, gõ phím, cuộn trong 2 phút đó và đã từng gửi tiến độ; máy chủ lưu `last_active`. 💤 khi `last_active` cũ hơn 5 phút và đội chưa xong. Không sửa trang game thuộc hồ sơ bản quyền.
- **FR-009** *(P2)*: ♻ N khi một đội Bật Nghiệp nộp cùng một vòng N ≥ 2 lần (hàm đọc mới, chỉ chủ lớp).

### Thực thể chính

- **Tình trạng đội**: tên đội, game, vòng, tổng vòng, giờ cập nhật, đã xong, thời gian chờ, các dấu hiệu.
- **Nhịp lớp**: thời gian trung vị một vòng của các đội trong lớp ở game đang xem.

## Tiêu chí thành công *(bắt buộc)*

- **SC-001**: Với dữ liệu giả lập 8 đội, 100 % đội vượt ngưỡng có ⏳, 0 đội đã xong có ⏳; danh sách đúng thứ tự.
- **SC-002**: Dấu hiệu cập nhật trong ≤ 20 giây sau khi dữ liệu đổi (bằng chu kỳ làm mới hiện có), không thêm lượt gọi máy chủ ở P1.
- **SC-003**: Buổi dạy thử đầu tiên: giảng viên trả lời được «đội nào cần giúp» trong ≤ 5 giây nhìn màn hình (ghi trong báo cáo chơi thử).

## Giả định

- Không làm ✗ «lỗi nộp»: máy chủ không ghi lỗi phía máy sinh viên theo đội; ghi thêm cần sửa game.
- Tên dấu hiệu và câu chữ trung tính («chờ 9 phút»), không chê đội.
- Phỏng theo ý tưởng của Agent Standup (MIT); nếu chép mã, ghi vào `THIRD-PARTY-NOTICES.md`.
- Không áp dụng cho Hành trình 3 bậc và các Lab (chưa có trên Màn hình lớp học).
