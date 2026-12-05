# Hồ sơ đăng ký trước trên OSF: nghiên cứu hai nhánh và nghiên cứu 2×2 về BizOn

**Soạn ngày**: 05/12/2026, theo đặc tả 022 (làm rõ 2). Chị tự nộp hồ sơ này.

**Nguồn**: mọi nội dung lấy từ `thiet-ke-nghien-cuu.html` (giao thức bản 24/10/2026, cập nhật 07/11/2026). Em không thêm giả thuyết hay con số nào mới. Chỗ nào trang chưa nói thì ghi «[chị điền]».

## Cách nộp

1. Vào OSF Registries, chọn mẫu **OSF Preregistration**. Tạo hai bản đăng ký riêng: A là nghiên cứu hai nhánh, B là nghiên cứu 2×2 «hộp đen». Hai nghiên cứu có giả thuyết và cỡ mẫu khác nhau.
2. Chép từng mục dưới đây vào ô cùng tên của mẫu. Trên OSF nên dùng bản tiếng Anh; phần tiếng Việt ở đây để chị soát.
3. Đính kèm các tệp sau:
   - phiếu khảo sát T0/T2 (Phần A, B, C);
   - bài tình huống A/B;
   - rubric rb-v1 và bảng mã dc-v1;
   - mã phân tích dự kiến.
4. Đăng ký xong, gửi em đường dẫn và ngày. Em gắn vào `thiet-ke-nghien-cuu.html`, thay dòng «chưa đăng ký», trong một PR nhỏ.
5. Nên đăng ký **trước T0 của lớp đầu tiên**. Nếu đăng ký sau khi đã có dữ liệu T0, phải ghi rõ điều đó ở mục «Existing data».

---

## A. Nghiên cứu hai nhánh

### Study information

- **Title:** Effect of a deterministic business simulation (BizOn) on business knowledge and entrepreneurial self-efficacy: a two-arm, class-clustered pre–post quasi-experiment.
- **Authors:** Đỗ Thùy Hương; Phan Anh Tú. Thêm ORCID của hai người.
- **Description:**
  - Nhánh A chơi BizOn Bật Nghiệp sáu vòng.
  - Nhánh B học cùng đề cương bằng thảo luận tình huống và viết kế hoạch kinh doanh, với số tiết như nhau.
  - Phân nhánh theo lớp.
  - Đo ở T0 (tuần 1), T1 (sau vòng 3), T2 (sau vòng 6 và buổi tổng kết), T3 (3–6 tháng sau).
- **Hypotheses:**
  - RQ1: điểm kiến thức (Phần A) và tự tin khởi nghiệp (Phần B) ở T2 của nhánh A cao hơn nhánh B, sau khi hiệu chỉnh theo T0.
  - Chênh lệch kỳ vọng d = 0,40.
  - Đây là giả thuyết có hướng.

### Design plan

- **Study type:** bán thực nghiệm (quasi-experiment), không phân ngẫu nhiên từng sinh viên.
- **Blinding:** người chấm rubric không biết bài thuộc nhánh nào. Sinh viên biết mình chơi game hay học tình huống.
- **Study design:** hai nhánh × bốn mốc đo. Đơn vị phân nhánh là lớp; tốt nhất mỗi cặp lớp cùng giảng viên và cùng đề cương.
- **Randomization:** [chị điền: lớp được gán vào nhánh bằng cách nào; nếu bốc thăm theo cặp lớp thì ghi rõ].

### Sampling plan

- **Existing data:** chưa có dữ liệu của nghiên cứu này. Đợt thử tháng 10/2026 (hai lớp, 49 cặp ghép) dùng để chỉnh phiếu, **không** đưa vào phân tích chính.
- **Data collection:**
  - phiếu T0/T1/T2/T3 trên BizOn, ghép bằng mã nghiên cứu;
  - dấu vết quyết định do game ghi;
  - sản phẩm học tập.
- **Sample size:**
  - khoảng 100 sinh viên mỗi nhánh khi chưa tính cụm;
  - với lớp khoảng 40 người và ICC giả định 0,05, hệ số thiết kế ≈ 2,95, tức 6–8 lớp mỗi nhánh.
- **Sample size rationale:** d = 0,40, α = 0,05 hai phía, lực kiểm định 0,80. ICC sẽ được thay bằng số ước lượng từ đợt thí điểm.
- **Stopping rule:** [chị điền: dừng khi đủ 6–8 lớp mỗi nhánh, hoặc hết học kỳ nào].

### Variables

- **Manipulated:** nhánh (A: BizOn; B: thảo luận tình huống).
- **Measured, kết quả chính:**
  - Phần A, kiến thức: 15 câu.
  - Phần B, tự tin khởi nghiệp: 8 câu.
  - Cả hai đo ở T0 và T2.
- **Measured, kết quả phụ:**
  - ý định khởi nghiệp: 6 câu, Liñán & Chen (2009);
  - chất lượng quyết định: sai lệch dự báo và chỉ số thích nghi (RQ3–RQ4);
  - mức gắn kết: phiếu T1 và Phần C;
  - kết quả T3.
- **Indices:**
  - sai lệch dự báo = |lợi nhuận dự báo − lợi nhuận thực tế| / |lợi nhuận thực tế| mỗi vòng;
  - chỉ số thích nghi = mức thay đổi của từng biến quyết định so với vòng trước.

### Analysis plan

- **Statistical models:**
  - ANCOVA: điểm T2 theo nhánh và điểm T0, sai số chuẩn gộp theo lớp. Hoặc mô hình hỗn hợp có hệ số chặn ngẫu nhiên theo lớp.
  - Báo cáo chênh lệch đã hiệu chỉnh, Hedges' g và khoảng tin cậy 95 %.
- **Transformations:** không.
- **Inference criteria:**
  - α = 0,05 hai phía.
  - Không thấy khác biệt thì báo cáo kèm hiệu ứng nhỏ nhất phát hiện được, không ghi là «không có hiệu ứng».
- **Data exclusion:** [chị điền nếu có quy tắc riêng cho nghiên cứu hai nhánh; quy tắc loại bài của nghiên cứu 2×2 ở mục B].
- **Missing data:**
  - Báo cáo tỷ lệ ghép được T0–T2 và lý do mất phiếu.
  - Mất trên 10 % và có thể coi là mất ngẫu nhiên thì dùng điền khuyết đa bội.
- **Kiểm tra trước khi chạy mô hình:**
  - Độ tin cậy: Cronbach's α và McDonald's ω cho Phần B, Phần C và thang ý định; với Phần A, tương quan từng câu với tổng điểm.
  - Trần điểm: nếu hơn 15 % sinh viên đạt từ 14/15 trở lên ở T0 thì dùng bộ câu khó hơn.
  - Phân phối thay đổi không chuẩn thì chạy thêm Wilcoxon dấu-hạng.
- **Exploratory analysis:**
  - RQ2: khác biệt theo chuyên ngành, giới, kinh nghiệm, vai.
  - RQ5–RQ8.
  - T3 chỉ báo cáo ở mức liên hệ, theo phân tích đóng góp của Mayne.

---

## B. Nghiên cứu 2×2 «hộp đen» (thí điểm)

### Study information

- **Title:** Does explaining the mechanism matter? A 2×2 pilot on advisor explanations and internationalisation reasoning in a business simulation.
- **Hypotheses:**
  - **H1:** lớp được thấy lời giải thích của cố vấn có điểm WHY (0–10) và EXPLAIN (0–8) ở bài SAU cao hơn lớp bị ẩn, sau khi hiệu chỉnh theo bài TRƯỚC. Kỳ vọng Hedges' g ≥ 0,4 ở WHY. ALIGNED (0–5) kỳ vọng chênh ít hoặc không chênh. Mô hình: Post = β₀ + β₁·Shown + β₂·Pre + u_class + ε.
  - **H2:** ALIGNED tăng từ TRƯỚC sang SAU ở cả hai nhánh. EXPLAIN chỉ tăng ở nhánh thấy lời giải thích (tương tác pha × điều kiện).
  - **H3:** đội có tỷ lệ quyết định «thích ứng» sau biến cố cao hơn thì có WHY ở bài SAU cao hơn; đội có nhiều quyết định «nhảy cóc» (`uppsala_ok = false`) thì thấp hơn. Đây là quan hệ liên hệ, không phải nhân quả.

### Design plan

- **Study type:** thí điểm bán thực nghiệm. Điều kiện gán theo lớp bằng cờ `class_controls.explain_hidden`.
- **Blinding:**
  - Hai người chấm độc lập, không biết bài là TRƯỚC hay SAU, của nhánh nào.
  - Lớp bị ẩn vẫn thấy mọi con số; phần chữ giải thích được mở lại cho lớp đó sau khi làm bài SAU.
- **Boundary conditions:**
  - cùng giảng viên, cùng kịch bản buổi tổng kết;
  - đối tượng: sinh viên đại học khối kinh tế và kinh doanh ở Việt Nam, lần đầu chơi;
  - người có kinh nghiệm xuất khẩu hoặc từng học mô phỏng nằm ngoài tuyên bố.

### Sampling plan

- **Sample size:** 60–100 sinh viên trong 2–3 lớp mỗi điều kiện.
  - Với tương quan TRƯỚC–SAU khoảng 0,50, ANCOVA cần khoảng 48 sinh viên mỗi điều kiện để phát hiện d = 0,50 (lực 0,80, α = 0,05 hai phía).
  - Vì chỉ có 2–3 lớp mỗi điều kiện, đây là nghiên cứu thí điểm để ước lượng cỡ hiệu ứng và ICC.

### Variables

- **Manipulated:** hiện hay ẩn lời giải thích (Shown); pha (TRƯỚC/SAU).
- **Measured:**
  - WHY, EXPLAIN, ALIGNED theo rubric rb-v1, chấm trên bài tình huống A/B tương đương;
  - kiểu quyết định theo bảng mã dc-v1.

### Analysis plan

- **Models:** như công thức H1, có hiệu ứng ngẫu nhiên theo lớp. H2 dùng tương tác pha × điều kiện. H3 dùng mô hình có tính cụm lớp, hiệu chỉnh theo bài TRƯỚC và Shown.
- **Inter-rater agreement:**
  - Điểm chỉ vào mô hình khi κ của Cohen ≥ 0,60 cho WHY và ICC(2,k) ≥ 0,75 cho EXPLAIN.
  - Chỗ lệch được thảo luận và chốt trước khi mở thông tin nhóm.
- **Data exclusion (định trước):**
  1. bài làm ở chế độ chơi thử, chưa đăng nhập;
  2. bài nộp lại quá hạn 24 giờ;
  3. bài có điều kiện ghi trên bài nộp khác với cài đặt của lớp lúc đó (nhiễm chéo qua đường dẫn `?explain=`);
  4. bài TRƯỚC làm sau vụ 1.
- **Timing:** bài SAU làm trong vòng hai tuần sau buổi tổng kết bậc 3. H1–H3 chỉ nói về tác động ngắn hạn.
- **Reporting:**
  - Mọi cỡ hiệu ứng kèm khoảng tin cậy 95 %.
  - H2 thêm Cohen's h cho tỷ lệ lựa chọn khớp lý thuyết.
  - Không thấy khác biệt thì báo cáo hiệu ứng nhỏ nhất phát hiện được.

---

## Đạo đức, tài trợ, xung đột lợi ích (điền vào mục «Other» của cả hai bản)

- **Đạo đức:** giao thức, công cụ và văn bản đồng thuận gửi hội đồng trường trước T0. [chị điền số và ngày quyết định khi có]
- **Đồng thuận:** hai ô riêng, một cho học phần và một cho nghiên cứu; từ chối nghiên cứu không ảnh hưởng điểm. Ô thứ hai phải có trên phiếu trước T0; hiện phiếu mới có một ô.
- **Rút lui:** gửi mã nghiên cứu cho giảng viên; các dòng mang mã ấy bị xoá khỏi tệp nghiên cứu trong 180 ngày, kèm biên nhận xoá.
- **Tài trợ:** không nhận tài trợ bên ngoài.
- **Xung đột lợi ích:** tác giả đồng thời là giảng viên đứng lớp và người phát triển BizOn. Để hạn chế, việc chấm rubric được làm mù.
