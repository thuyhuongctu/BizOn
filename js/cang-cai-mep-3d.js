// Bật Nghiệp 3D · Khu Cảng Cái Mép – Thị Vải (specs/005-cang-cai-mep, câu chuyện 1).
// Dựng bằng khối đất sét của bizon-hq-kit.js, đặt ngoài nền trụ sở (x > 8). Chạm từng chỗ mở thẻ kiến thức VI/EN.
// Mô-đun này KHÔNG chạm luật chơi: không ghi ván, không gọi engine. Câu chuyện 2 chỉ đọc qua window.BizonPort (js/cang-cai-mep.js).
// Nguồn số liệu (tra 16/11/2026, xem specs/005-cang-cai-mep/plan.md):
//  - Tàu 24.188 TEU cập cụm cảng Cái Mép – Thị Vải ngày 30/3/2023, «tàu container nước ngoài lớn nhất từng cập cảng Việt Nam» tính tới lúc đó (SGGP).
//    Rà lại 21/11/2026: liên kết VOV ghi trước đây là bài khác (2021, tàu 15.000 TEU) nên đã bỏ khỏi dòng nguồn.
//  - Hơn 20 tuyến tàu mẹ đi thẳng sang châu Âu, bờ Đông và bờ Tây Hoa Kỳ: 22 tuyến đầu tháng 10/2024 (Cảng vụ Hàng hải Vũng Tàu, Vietnamnet).
//  - Phí lưu container/lưu bãi khoảng 75–300 USD/container/ngày sau thời gian miễn phí (biểu phí hãng tàu 2025, nhà giao nhận).
//  - Incoterms 2020: FOB và CIF đều chuyển rủi ro khi hàng đã xếp lên tàu ở cảng đi.
//  - Rà lại 03/12/2026: tháng 3/2026 cụm cảng có 48 tuyến container quốc tế mỗi tuần, trong đó hơn 20 tuyến tàu mẹ đi thẳng châu Âu
//    và hai bờ nước Mỹ; luồng sâu −14 m đến −15,5 m, đã đón tàu tới 234.000 DWT (SGGP, đăng lại trên vimc.co ngày 09/3/2026).
//  - Thẻ «Từ miền Tây ra Cái Mép» (chị chọn đề xuất A, 03/12/2026):
//    · khoảng 80% hàng hóa ĐBSCL đi đường bộ, chủ yếu tới các cảng TP.HCM và Bà Rịa – Vũng Tàu để xuất khẩu (Bộ GTVT, dẫn trong
//      Doanh Nhân Sài Gòn 28/3/2022, đăng lại trên vietfood.org.vn);
//    · khoảng 70% hàng xuất khẩu của vùng phải chuyển về các cảng lớn ở TP.HCM và Cái Mép, chi phí vận tải cao hơn 10–40% tùy tuyến
//      (VLA, hội thảo logistics ĐBSCL ở Cần Thơ, dẫn trên vasep.com.vn);
//    · cầu Phước An dài khoảng 4,4 km, 6 làn, nối cao tốc Bến Lức – Long Thành với cụm cảng; đã hợp long hai nhịp chính, dự kiến
//      xong năm 2027 (Dân trí 09/11/2026); xe từ ĐBSCL tới cảng không phải vòng qua quốc lộ 51 (SGGP, vimc.co 09/3/2026).

const CARDS = [
  { key: 'crane', icon: '🏗️', t: ['Cầu cảng nước sâu', 'Deep-water berth'],
    b: ['Cái Mép – Thị Vải là cụm cảng nước sâu ở cửa sông Thị Vải, phía đông nam TP. Hồ Chí Minh. Tàu mẹ cỡ lớn cập thẳng: đầu năm 2026 cụm cảng có 48 tuyến container quốc tế mỗi tuần, trong đó hơn 20 tuyến tàu mẹ đi thẳng sang châu Âu và hai bờ nước Mỹ. Hàng không phải chuyển tải qua một cảng trung chuyển khác, nên bớt một chặng: ít ngày hơn, ít phí hơn, ít rủi ro hư hỏng hơn.',
        'Cái Mép – Thị Vải is a deep-water port cluster at the mouth of the Thị Vải river, south-east of Ho Chi Minh City. Large mother vessels call directly: in early 2026 the cluster had 48 international container services a week, more than 20 of them direct mother-vessel services to Europe and both US coasts. Cargo skips a transhipment hub, so there is one leg less: fewer days, lower fees and less risk of damage.'],
    q: ['Câu hỏi cho COO: nếu bán hàng sang châu Âu, đi thẳng từ Cái Mép hay chuyển tải sẽ hợp với đơn hàng của đội hơn?', 'Question for the COO: for an order to Europe, would a direct call from Cái Mép or a transhipment route suit our team better?'] },
  { key: 'ship', icon: '🚢', t: ['Tàu container và TEU', 'Container ships and TEU'],
    b: ['Tháng 3/2023, cụm cảng Cái Mép đón một tàu 24.188 TEU – tàu container nước ngoài lớn nhất từng cập cảng Việt Nam tính tới lúc đó. 1 TEU là một container 20 feet; container 40 feet (FEU) bằng 2 TEU. Tàu càng lớn thì chi phí chở mỗi container càng thấp (lợi thế quy mô), nhưng chỉ cảng nước sâu mới đón được.',
        'In March 2023 the Cái Mép cluster received a 24,188 TEU ship – the largest foreign container ship to call at a Vietnamese port up to then. One TEU is one 20-foot container; a 40-foot container (FEU) counts as 2 TEU. The bigger the ship, the lower the cost per container (economies of scale), but only deep-water ports can take them.'],
    q: ['Câu hỏi cho CFO: chi phí vận chuyển mỗi sản phẩm của ta thay đổi thế nào nếu đi chung container với hàng của doanh nghiệp khác (LCL)?', 'Question for the CFO: how would our shipping cost per unit change if we shared a container with other firms (LCL)?'] },
  { key: 'yard', icon: '📦', t: ['Bãi container và Incoterms', 'Container yard and Incoterms'],
    b: ['Hợp đồng ghi điều kiện giao hàng (Incoterms) để biết ai trả gì và rủi ro chuyển lúc nào. FOB – giao lên tàu: người bán lo hàng tới khi xếp lên tàu ở cảng đi; cước biển và bảo hiểm do người mua trả. CIF: người bán trả thêm cước biển và bảo hiểm tới cảng đến, nhưng rủi ro vẫn chuyển sang người mua ngay khi hàng đã lên tàu.',
        'The contract states the delivery term (Incoterms): who pays what and when the risk passes. FOB – free on board: the seller is responsible until the goods are loaded at the port of shipment; the buyer pays ocean freight and insurance. CIF: the seller also pays freight and insurance to the destination port, yet the risk still passes to the buyer once the goods are on board.'],
    q: ['Câu hỏi cho CMO: báo giá FOB hay CIF giúp khách nước ngoài so sánh giá của ta dễ hơn?', 'Question for the CMO: does an FOB or a CIF quote make our price easier for an overseas buyer to compare?'] },
  { key: 'customs', icon: '🛃', t: ['Hải quan cửa khẩu', 'Customs checkpoint'],
    b: ['Bộ hồ sơ xuất khẩu thường gồm: hợp đồng và hóa đơn thương mại, phiếu đóng gói, vận đơn, mã HS đúng, giấy chứng nhận xuất xứ (C/O) để hưởng thuế ưu đãi theo FTA, và giấy kiểm dịch với nông sản, gỗ. Khai sai mã HS hay thiếu C/O, lô hàng có thể bị giữ lại kiểm tra và lỡ chuyến tàu.',
        'An export file usually includes: the contract and commercial invoice, packing list, bill of lading, the correct HS code, a certificate of origin (C/O) to claim FTA preferential tariffs, and phytosanitary certificates for farm or wood products. A wrong HS code or a missing C/O can hold the shipment for inspection and miss the vessel.'],
    q: ['Câu hỏi cho Thư ký: đội đã ghi đủ hồ sơ nào trong nhật ký trước khi chốt đơn xuất khẩu?', 'Question for the Secretary: which documents has the team logged before confirming an export order?'] },
  { key: 'jam', icon: '⏳', t: ['Khi cảng tắc', 'When the port is congested'],
    b: ['Tàu phải chờ cầu; container nằm bãi quá thời gian miễn phí thì bị tính phí lưu container và lưu bãi, theo biểu phí các hãng tàu thường khoảng 75–300 USD mỗi container mỗi ngày. Hàng giao trễ, khách mất lòng tin. Trong Bật Nghiệp, ở vụ 5 hàng của đội kẹt ở cảng và đội chọn một trong ba cách: trả phí ưu tiên để giao đủ, chờ hoặc đổi cảng (giá thành tăng 25%, giao 85% đơn), hay xin khách lùi ngày giao.',
        'Ships wait for a berth; containers left in the yard beyond the free time incur demurrage and detention, which carrier tariffs typically set at about USD 75–300 per container per day. Deliveries run late and customers lose trust. In Bật Nghiệp, your cargo gets stuck at the port in round 5 and the team picks one of three ways out: pay a priority fee to deliver in full, wait or switch ports (unit cost +25%, 85% of orders delivered), or ask the customer for a later delivery date.'],
    q: ['Câu hỏi cho CEO: nếu vụ 5 cảng tắc, đội chấp nhận tốn thêm chi phí, giao thiếu hàng hay mất một chút uy tín?', 'Question for the CEO: if the port jams in round 5, would the team rather pay more, deliver less or lose a little trust?'] },
  { key: 'mekong', icon: '🛶', t: ['Từ miền Tây ra Cái Mép', 'From the Mekong Delta to Cái Mép'],
    b: ['Đồng bằng sông Cửu Long làm ra phần lớn gạo, thủy sản và trái cây xuất khẩu, nhưng chưa có cảng cho tàu mẹ. Khoảng 70% hàng xuất khẩu của vùng phải chuyển về các cảng lớn ở TP.HCM và Cái Mép, nên chi phí vận tải cao hơn 10–40% tùy tuyến. Khoảng 80% hàng đi đường bộ, qua những đoạn hay kẹt như quốc lộ 51. Sà lan trên sông rẻ hơn nhưng chậm và ít chuyến. Cầu Phước An (dài khoảng 4,4 km, dự kiến xong năm 2027) sẽ nối cao tốc Bến Lức – Long Thành thẳng vào cụm cảng, để xe từ miền Tây khỏi vòng qua quốc lộ 51.',
        'The Mekong Delta grows most of Viet Nam\'s exported rice, seafood and fruit, yet it has no port for mother vessels. About 70% of the region\'s exports must travel to the big ports in Ho Chi Minh City and Cái Mép, which raises transport costs by 10–40% depending on the route. About 80% of the cargo goes by road, through bottlenecks such as National Road 51. River barges are cheaper but slower and less frequent. The Phước An bridge (about 4.4 km long, due in 2027) will link the Bến Lức – Long Thành expressway straight to the port cluster, so trucks from the Delta no longer detour via National Road 51.'],
    q: ['Câu hỏi cho COO: nếu đội ở Cần Thơ, đi sà lan rẻ mà chậm hay xe tải nhanh mà dễ kẹt thì hợp với đơn hàng vụ này hơn? CFO tính thử phần chênh lệch.', 'Question for the COO: if our team is based in Cần Thơ, does a cheap but slow barge or a fast but jam-prone truck suit this round\'s order better? Ask the CFO to price the difference.'] },
];
// 23/11/2026 (chị chọn A): ảnh sa bàn «Cảng Cái Mép – Thị Vải» chị tạo (dùng chung với Hộ Chiếu Sầu Riêng) đặt thành
// tấm sa bàn lớn trong khu cảng và làm ảnh đầu mọi thẻ kiến thức. Khối đất sét giữ nguyên để chạm từng phần.
const SA_BAN = 'assets/hc/sa-ban/cang-cai-mep-thi-vai.webp';
const SA_BAN_CARD = { icon: '🗺️', t: ['Sa bàn Cảng Cái Mép – Thị Vải', 'Cái Mép – Thị Vải port diorama'],
  b: ['Sa bàn thu nhỏ một cụm cảng nước sâu: tàu mẹ cập cầu cảng, cần cẩu giàn bốc container từ tàu lên bờ, bãi container xếp tầng, xe đầu kéo chở hàng ra vào qua cổng hải quan. Hàng xuất khẩu đi theo đúng thứ tự ấy, chỉ ngược chiều: từ cổng vào bãi, lên tàu, rồi ra biển.',
      'A miniature deep-water port: a mother vessel at the berth, gantry cranes lifting containers between ship and quay, stacked container yards, and trucks moving cargo in and out through the customs gate. Export cargo follows the same steps in reverse: through the gate, into the yard, onto the ship and out to sea.'],
  q: ['Chạm từng phần của khu cảng đất sét (cần cẩu, tàu, bãi, hải quan, biển «Cảng tắc?») để đọc thẻ kiến thức.', 'Tap each part of the clay port (crane, ship, yard, customs, the «Port jam?» sign) to read its knowledge card.'] };
const SRC = ['Nguồn: SGGP (2023), Cảng vụ Hàng hải Vũng Tàu (2024), Vietnamnet, VIMC/SGGP (3/2026); biểu phí lưu container của hãng tàu (2025); Incoterms 2020.', 'Sources: SGGP (2023), Vũng Tàu Maritime Administration (2024), Vietnamnet, VIMC/SGGP (3/2026); carrier demurrage & detention tariffs (2025); Incoterms 2020.'];
const SRC_MEKONG = ['Nguồn: Bộ GTVT (dẫn trong Doanh Nhân Sài Gòn, 3/2022); VLA (hội thảo logistics ĐBSCL ở Cần Thơ, dẫn trên VASEP); Dân trí (11/2026); VIMC/SGGP (3/2026).', 'Sources: Ministry of Transport (quoted by Doanh Nhân Sài Gòn, 3/2022); VLA (Mekong Delta logistics workshop in Cần Thơ, via VASEP); Dân trí (11/2026); VIMC/SGGP (3/2026).'];
// 03/12/2026 (phương án B ngày 22/11/2026, chị cho làm phần còn trong kế hoạch cũ): mọi thẻ có nút xem video «Cảng Cái Mép».
// Bấm mới tải: ảnh đầu thẻ đổi thành video. VI: bản giọng tác giả (-v2); EN: bản tiếng Anh. Phụ đề bật sẵn đúng ngôn ngữ.
const VID = {
  vi: { src: 'assets/video/cang-cai-mep-vi-v2-720p.mp4', sub: 'assets/video/subs/cang-cai-mep-vi-v2.vi.vtt', poster: 'assets/video/cang-cai-mep-poster-v2.webp', lang: 'vi', nhan: 'Tiếng Việt', s: 91 },
  en: { src: 'assets/video/cang-cai-mep-en-720p.mp4', sub: 'assets/video/subs/cang-cai-mep-en.en.vtt', poster: 'assets/video/cang-cai-mep-en-poster.webp', lang: 'en', nhan: 'English', s: 86 },
};

export function buildPort(ctx) {
  const { THREE, scene, hq, camera, canvas, T } = ctx;
  const { B, Cy, G, mat, panel, TX } = hq;
  const port = G('cai_mep_port', scene, 12.6, 0, 0.4);
  const decor = [];
  // Nền cảng (bê tông) và mặt nước phía ngoài
  B(port, 'cm_quay', 4.6, 0.45, 11.6, mat(0x8f9aa0, 0.95), -0.9, -0.5, 0, 0.05);
  B(port, 'cm_quay_edge', 0.18, 0.12, 11.6, mat(0xf2c14e, 0.8), 1.33, -0.05, 0, 0.02);
  B(port, 'cm_water', 3.4, 0.3, 12.6, mat(0x3f8fb0, 0.3), 3.15, -0.62, 0, 0.05);
  // Tàu container dọc cầu cảng
  const ship = G('cm_ship', port, 3.05, -0.36, -0.4);
  B(ship, 'cm_hull_low', 1.9, 0.38, 8.2, mat(0xb4462f, 0.8), 0, 0, 0, 0.12);
  B(ship, 'cm_hull', 1.9, 0.5, 8.2, mat(0x24384f, 0.8), 0, 0.38, 0, 0.12);
  B(ship, 'cm_bridge', 1.5, 1.0, 0.9, mat(0xf3eee4, 0.9), 0, 0.88, -3.45, 0.05);
  B(ship, 'cm_funnel', 0.45, 0.5, 0.4, mat(0xe0623a, 0.8), 0, 1.88, -3.55, 0.04);
  const cCols = [0xc8643a, 0x2f8a8c, 0xe2b04a, 0x3f78c0, 0x8a5aa0, 0x6f8a60];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < (i % 3 === 1 ? 2 : 3); k++) {
    const m = B(ship, 'cm_box', 0.78, 0.36, 1.0, mat(cCols[(i + j * 2 + k) % cCols.length], 0.85), j ? 0.4 : -0.4, 0.89 + k * 0.37, -2.4 + i * 1.08, 0.03);
    if (k > 0) decor.push(m);
  }
  // Cần cẩu bờ (hai chân, xà ngang vươn ra tàu)
  const crane = G('cm_crane', port, 0.6, 0, -1.6);
  const cm = mat(0x2c6fb0, 0.6), cy = mat(0xf2c14e, 0.7);
  for (const z of [-0.55, 0.55]) { B(crane, 'cm_leg', 0.16, 3.2, 0.16, cm, -0.5, 0, z, 0.02); B(crane, 'cm_leg', 0.16, 3.2, 0.16, cm, 0.6, 0, z, 0.02); }
  B(crane, 'cm_beam', 4.4, 0.22, 0.3, cy, 1.4, 3.2, 0, 0.03);
  B(crane, 'cm_cab', 0.5, 0.35, 0.5, mat(0xf3eee4, 0.9), 2.6, 2.85, 0, 0.04);
  Cy(crane, 'cm_cable', 0.015, 0.015, 1.4, mat(0x333333, 0.6), 2.6, 1.45, 0, 6);
  B(crane, 'cm_spreader', 0.8, 0.12, 0.4, cy, 2.6, 1.33, 0, 0.02);
  // Bãi container
  const yard = G('cm_yard', port, -1.6, 0, 1.9);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) for (let k = 0; k < 3 - ((r + c) % 2); k++) {
    const m = B(yard, 'cm_yard_box', 0.8, 0.38, 1.1, mat(cCols[(r * 2 + c + k) % cCols.length], 0.85), c * 0.95 - 0.45, k * 0.39, r * 1.25 - 1.25, 0.03);
    if (k > 0) decor.push(m);
  }
  // Trạm hải quan và rào chắn
  const customs = G('cm_customs', port, -1.8, 0, -4.4);
  B(customs, 'cm_house', 1.5, 0.95, 1.1, mat(0xf2d98c, 0.9), 0, 0, 0, 0.05);
  B(customs, 'cm_roof', 1.7, 0.16, 1.3, mat(0xc0392b, 0.8), 0, 0.95, 0, 0.04);
  B(customs, 'cm_door', 0.36, 0.6, 0.04, mat(0x2c6fb0, 0.7), 0, 0, 0.56, 0.01);
  const gate = G('cm_gate', customs, 1.2, 0, 0.9);
  Cy(gate, 'cm_gate_post', 0.06, 0.07, 0.75, mat(0x555555, 0.6), 0, 0, 0, 10);
  B(gate, 'cm_gate_arm', 1.5, 0.08, 0.08, mat(0xe74c3c, 0.6), 0.75, 0.66, 0, 0.02);
  // Biển tên cảng và bảng «Khi cảng tắc»
  const name = G('cm_sign', port, -1.2, 0, 4.9, -0.25);
  Cy(name, 'cm_sign_post', 0.04, 0.04, 1.3, mat(0x6e4428, 0.9), -0.9, 0, 0, 6); Cy(name, 'cm_sign_post', 0.04, 0.04, 1.3, mat(0x6e4428, 0.9), 0.9, 0, 0, 6);
  panel(name, 'cm_sign_face', 2.2, 0.55, TX.sign('CẢNG CÁI MÉP – THỊ VẢI', '#1f6f8a', '#fff3e0', 'CAI MEP – THI VAI PORT'), 0, 1.25, 0.05);
  const jam = G('cm_jam', port, -0.3, 0, -5.3, 0.3);
  Cy(jam, 'cm_jam_post', 0.04, 0.04, 1.1, mat(0x6e4428, 0.9), 0, 0, 0, 6);
  panel(jam, 'cm_jam_face', 1.1, 0.55, TX.sign('⏳ CẢNG TẮC?', '#e2b04a', '#2c3552', 'PORT JAM?'), 0, 1.2, 0.05);
  // Sà lan chở container từ miền Tây vào, đậu ở mặt nước phía nam bến (đầu kia của tàu mẹ)
  const barge = G('cm_barge', port, 3.15, -0.5, 5.15);
  B(barge, 'cm_barge_hull', 1.15, 0.26, 1.7, mat(0x5a6b4a, 0.85), 0, 0, 0, 0.08);
  B(barge, 'cm_barge_deck', 1.0, 0.05, 1.5, mat(0x3d4a34, 0.9), 0, 0.26, 0, 0.02);
  for (const [z, c] of [[-0.42, 0xc8643a], [0.42, 0x2f8a8c]]) B(barge, 'cm_barge_box', 0.7, 0.32, 0.72, mat(c, 0.85), 0, 0.31, z, 0.03);
  B(barge, 'cm_barge_cabin', 0.5, 0.36, 0.3, mat(0xf3eee4, 0.9), 0, 0.31, 0.95, 0.04);
  // Bàn sa bàn: khung gỗ đất sét, mặt là ảnh sa bàn, nghiêng như bàn sa bàn thật, đặt giữa bến (giữa cần cẩu và bãi
  // container) để màn hình hẹp của điện thoại cũng thấy khi bấm nút «🚢 Cảng Cái Mép»; quay về phía máy quay của nút ấy
  const saban = G('cm_saban', port, 0.1, 0, -0.1, Math.atan2(0.5, 0.8)); saban.scale.setScalar(1.1);
  const wood = mat(0x8a5a36, 0.9);
  for (const x of [-1.1, 1.1]) for (const z of [-0.35, 0.25]) Cy(saban, 'cm_saban_leg', 0.05, 0.06, z < 0 ? 1.05 : 0.6, wood, x, 0, z, 6);
  const board = G('cm_saban_board', saban, 0, 0.82, -0.05); board.rotation.x = -0.72;
  B(board, 'cm_saban_frame', 2.62, 1.52, 0.08, wood, 0, -0.76, -0.05, 0.03);
  const tex = new THREE.TextureLoader().load(SA_BAN, t => { t.needsUpdate = true; });
  if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.46, 1.37), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  face.name = 'cm_saban_face'; face.position.set(0, 0, 0.001); board.add(face);
  saban.userData.cmKey = 'saban';
  port.traverse(o => { if (o.isMesh && o !== face) { o.castShadow = true; o.receiveShadow = true; } });

  // Vùng chạm vô hình (đủ lớn trên điện thoại), mỗi vùng gắn một thẻ
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hits = {};
  const addHit = (key, parent, r, x, y, z) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), hitMat); s.position.set(x, y, z); s.userData.cmKey = key; s.name = 'cm_hit_' + key; parent.add(s); hits[key] = s; };
  addHit('crane', crane, 1.0, 1.0, 2.6, 0); addHit('ship', ship, 1.3, 0, 1.0, 1.2); addHit('yard', yard, 1.2, 0, 0.6, 0);
  addHit('customs', customs, 1.0, 0.2, 0.6, 0.2); addHit('jam', jam, 0.7, 0, 1.15, 0.1); addHit('mekong', barge, 0.9, 0, 0.4, 0.1);
  for (const [k, g] of [['crane', crane], ['ship', ship], ['yard', yard], ['customs', customs], ['jam', jam], ['jam', name], ['mekong', barge]]) g.userData.cmKey ??= k;

  // Thẻ kiến thức (DOM), ẩn khi ở phòng riêng, đấu trường hay màn đăng nhập
  if (!document.getElementById('cmStyle')) {
    const st = document.createElement('style'); st.id = 'cmStyle';
    st.textContent = '#cmCard{box-sizing:border-box;position:fixed;z-index:7;left:12px;bottom:64px;width:min(360px,calc(100vw - 24px));max-height:min(62vh,520px);overflow:auto;background:#fbf6ee;color:#2c3552;border:3px solid #e6d6bf;border-radius:18px;padding:12px 14px 12px;box-shadow:0 5px 0 #d9c5a8;font:14px/1.5 system-ui,sans-serif}'
      + '#cmCard[hidden]{display:none}#cmCard h4{margin:0 48px 6px 0;font-size:16px;color:#1f6f8a}#cmCard p{margin:0 0 8px}#cmCard .cm-q{background:#eef6f6;border-radius:12px;padding:6px 9px}#cmCard small{display:block;color:#6b5b47;font-size:12px}'
      + '#cmCard .cm-go{display:block;width:100%;min-height:44px;margin:4px 0 8px;border:0;border-radius:14px;background:#1f6f8a;color:#fff;font:inherit;font-weight:800;cursor:pointer}'
      + '#cmCard .cm-img{display:block;width:calc(100% + 28px);margin:-12px -14px 10px;height:118px;object-fit:cover;border-radius:15px 15px 0 0;background:#e6d6bf}'
      + '#cmCard video.cm-img{height:auto;aspect-ratio:16/9;object-fit:contain;background:#1b2433}'
      + '#cmCard .cm-vid{display:block;width:100%;min-height:44px;margin:0 0 8px;border:2px solid #1f6f8a;border-radius:14px;background:#fff;color:#1f6f8a;font:inherit;font-weight:800;cursor:pointer}'
      + '#cmCard .cm-x{position:absolute;top:6px;right:6px;width:44px;height:44px;border:0;border-radius:50%;background:#efe3cf;color:#2c3552;font-size:18px;cursor:pointer}'
      + 'body.room #cmCard,body.arena #cmCard,body.login3d #cmCard,body.evt #cmCard{display:none!important}';
    document.head.appendChild(st);
  }
  const card = document.createElement('section'); card.id = 'cmCard'; card.hidden = true; card.setAttribute('role', 'dialog'); card.setAttribute('aria-live', 'polite');
  document.body.appendChild(card);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const L = a => T(a[0], a[1]);
  // Câu chuyện 2: ở vụ 5 (biến cố hậu cần), thẻ hải quan có nút «Ra quyết định» mở thẳng ô lựa chọn ở cảng trong bảng
  // Quyết định của game.html (iframe #gf), qua cầu nối window.__openTab có sẵn. Mô-đun này chỉ ĐỌC trạng thái qua BizonPort.
  const portApi = () => { try { const f = document.getElementById('gf'), w = f && f.contentWindow; return (w && w.BizonPort) || null; } catch (e) { return null; } };
  const portOpen = () => { const P = portApi(); try { return !!(P && P.now && P.now()); } catch (e) { return false; } };
  function open(key) {
    const c = key === 'saban' ? SA_BAN_CARD : CARDS.find(x => x.key === key); if (!c) return false;
    dungVideo(); card.dataset.k = key;
    const go = key === 'customs' && portOpen();
    card.innerHTML = `<img class="cm-img" src="${SA_BAN}" alt="${esc(L(SA_BAN_CARD.t))}" width="1376" height="768"><button type="button" class="cm-x" aria-label="${esc(T('Đóng', 'Close'))}">✕</button><h4>${c.icon} ${esc(L(c.t))}</h4><p>${esc(L(c.b))}</p>`
      + `<button type="button" class="cm-vid">${esc(T('▶ Xem video «Cảng Cái Mép» (' + VID.vi.s + ' giây)', '▶ Watch the video «Cái Mép Port» (' + VID.en.s + ' s)'))}</button>`
      + (go ? `<button type="button" class="cm-go">${esc(T('🚢 Ra quyết định: xử lý hàng kẹt ở Cái Mép', '🚢 Make the decision: cargo stuck at Cái Mép'))}</button>` : '')
      + `<p class="cm-q">${esc(L(c.q))}</p><small>${esc(L(key === 'mekong' ? SRC_MEKONG : SRC))}</small>`;
    card.querySelector('.cm-x').onclick = close;
    card.querySelector('.cm-vid').onclick = xemVideo;
    const b = card.querySelector('.cm-go');
    if (b) b.onclick = () => { close(); if (typeof window.__openTab === 'function') window.__openTab('decisions'); setTimeout(() => { const P = portApi(); if (P && P.focus) P.focus(); }, 450); };
    card.hidden = false; return true;
  }
  function xemVideo() {
    const v = VID[T('vi', 'en')] || VID.vi, img = card.querySelector('img.cm-img'), nut = card.querySelector('.cm-vid');
    const el = document.createElement('video');
    el.className = 'cm-img'; el.controls = true; el.preload = 'auto'; el.setAttribute('playsinline', ''); el.poster = v.poster; el.src = v.src;
    el.setAttribute('aria-label', T('Video «Cảng Cái Mép»', 'Video «Cái Mép Port»'));
    const tr = document.createElement('track'); tr.kind = 'subtitles'; tr.srclang = v.lang; tr.label = v.nhan; tr.src = v.sub; tr.default = true; el.appendChild(tr);
    if (img) img.replaceWith(el); else card.prepend(el);
    if (nut) nut.remove();
    try { const pr = el.play(); if (pr && pr.catch) pr.catch(() => {}); } catch (e) {}
  }
  function dungVideo() { const v = card.querySelector('video'); if (v) try { v.pause(); } catch (e) {} }
  function close() { dungVideo(); card.hidden = true; delete card.dataset.k; }
  const relang = () => { if (!card.hidden && card.dataset.k) open(card.dataset.k); };

  // Chạm: chỉ khi vật gần nhất dưới ngón tay thuộc khu cảng
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let down = null;
  canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
    const b = document.body.classList; if (b.contains('room') || b.contains('arena') || b.contains('login3d')) return;
    ndc.set(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1); ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(scene.children, true)[0]; if (!hit) return;
    let o = hit.object; while (o && !o.userData.cmKey) o = o.parent;
    if (o) open(o.userData.cmKey);
  });
  const lb = document.getElementById('langBtn'); if (lb) lb.addEventListener('click', () => setTimeout(relang, 0));
  addEventListener('bizon:langchange', () => setTimeout(relang, 0));

  const api = { port, hits, camera, keys: CARDS.map(c => c.key), open, close, relang, saban, sabanFace: face };
  window.__caiMep = api; // hỗ trợ kiểm thử, không ảnh hưởng game
  return { port, decor, api };
}
