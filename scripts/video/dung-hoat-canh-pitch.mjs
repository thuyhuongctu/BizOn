#!/usr/bin/env node
/* BizOn – dựng hoạt cảnh «Một vòng pitch mẫu» (03/12/2026, chị chọn: một vòng pitch mẫu ~90 giây, nhạc «The Symphony of Decisions»,
 * hai bản VI/EN gắn vào trang). Phong cách MV «The Symphony of Decisions»: chữ tựa lớn, máy quay lướt, pháo giấy ở cảnh kết.
 *
 * Hình: Phòng Hội đồng 3D thật của phòng luyện pitch (scripts/video/hoat-canh-pitch/canh.html → lab/pitch-goi-von-3d.js),
 *       đội C-suite bằng tranh động, vẽ tất định từng khung (đồng hồ ảo).
 * Tiếng: giọng thu thật của tác giả (assets/audio/pitch/<lang>/<mã>.mp3, đã có trong phòng pitch), nhạc nền
 *       assets/audio/symphony-of-decisions-v2.mp3 tự hạ khi có lời, tiếng chuông của Lumina tổng hợp bằng ffmpeg.
 * Lời đội trình bày: tên sáu đoạn trình bày của phòng pitch (D.DOAN); không thêm nội dung kinh doanh bịa.
 *
 * Dùng:  NODE_PATH=… node scripts/video/dung-hoat-canh-pitch.mjs --lang vi|en --out <thư mục> [--thu]
 *   --thu  chỉ chụp ảnh ở các mốc chính (xem bố cục), không dựng video
 * Kết quả: hoat-canh-pitch-<lang>.mp4 (1080p), -720p.mp4, -poster.jpg/.webp, phụ đề hoat-canh-pitch-<lang>.vi.vtt và .en.vtt.
 */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, rmSync } from 'node:fs';
import { join, extname, resolve, sep, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const D = require(join(ROOT, 'lab/pitch-goi-von-data.js'));
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const L = arg('--lang') === 'en' ? 'en' : 'vi', OUT = resolve(arg('--out') || join(ROOT, 'out-video')), THU = process.argv.includes('--thu');
const FPS = 30, NAME = `hoat-canh-pitch-${L}`;
mkdirSync(OUT, { recursive: true });
const tmp = join(OUT, NAME + '-tam'); rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
const ff = (...a) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...a], { stdio: 'inherit' }); if (r.status !== 0) throw new Error('ffmpeg lỗi: ' + a.join(' ').slice(0, 240)); };
const dur = f => parseFloat(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }).stdout);
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

// ---------- chữ ----------
const LL = L === 'en' ? 'en' : 'vi', KHAC = L === 'en' ? 'vi' : 'en';
const HD = id => D.HOI_DONG.find(h => h.id === id);
const VAI = (v, l = LL) => D.VAI[v].icon + ' ' + D.VAI[v][l];
const PU = (tinHieu, ai) => { const r = D.PHAN_UNG.find(x => x.tinHieu === tinHieu && (x.loi.vi ? x.ai === ai || x.ai === 'nguoi-hoi' : x.loi[ai])); return r.loi.vi ? r.loi : r.loi[ai]; };
const CAU = id => D.CAU_HOI.find(c => c.id === id);
const CHU = {
  vi: { huy: 'Hoạt cảnh 3D', tua: 'MỘT VÒNG <span class="vang">PITCH MẪU</span>', pill: 'BizOn · Phòng luyện pitch gọi vốn', doi: 'Đội trình bày', doiNho: '7 phút · 5 vai',
    hoi: 'Hỏi đáp', hoiNho: '3 câu · mỗi câu 1 phút', tra: 'Đội trả lời trong 1 phút', ket: 'Đến lượt đội bạn!', duong: 'bizonland.com → <b>Phòng luyện pitch gọi vốn</b>', giay: ' giây', lum: 'Lumina · giữ giờ' },
  en: { huy: '3D scene', tua: 'ONE SAMPLE <span class="vang">PITCH ROUND</span>', pill: 'BizOn · Pitch practice room', doi: 'Team pitch', doiNho: '7 minutes · 5 roles',
    hoi: 'Q&A', hoiNho: '3 questions · 1 minute each', tra: 'The team answers within one minute', ket: 'Your team is next!', duong: 'bizonland.com → <b>Pitch practice room</b>', giay: ' s', lum: 'Lumina · timekeeper' },
};
const C = CHU[L];

// ---------- dựng mốc thời gian ----------
const XD = { cmo: -6, cfo: -3, ceo: 0, coo: 3, sec: 6 }, XH = { 'tu-phan': -4.6, 'victor-lam': 0, 'minh-khang': 4.6 };
const may = [], su = [], phude = [], chuyen = [], giong = [], chuong = [];
const camRong = (a, chuyenS = 1.6) => may.push({ a, p: [0, 7.6, 21.5], l: [0, 3.2, -1], chuyen: chuyenS, troi: 0.12 });
const camDoi = (a, v) => may.push({ a, p: [XD[v] * 0.4, 7.0, 19.0], l: [XD[v] * 0.7, 3.9, 0.6], chuyen: 1.3, troi: 0.2 });
const camHD = (a, id) => may.push({ a, p: [XH[id] * 0.55, 5.9, 13.2], l: [XH[id], 4.3, -1.8], chuyen: 1.2, troi: 0.15 });
const noi = (t, ma, ai, loai, chu, chuKhac) => {   // phát một bản thu tại t, phụ đề theo câu; trả về lúc nói xong
  const f = join(ROOT, 'assets/audio/pitch', L, ma + '.mp3'); if (!existsSync(f)) throw new Error('Thiếu bản thu ' + f);
  const d = dur(f); giong.push({ t, f }); phude.push({ a: t - 0.1, b: t + d + 0.35, ai, loai, chu: esc(chu), khac: chuKhac, d }); return t + d;
};
let t = 0;
// 1. Chữ tựa, máy quay hạ từ trên cao xuống phòng
may.push({ a: 0, p: [0, 24, 44], l: [0, 1.5, 2], chuyen: 0.01, troi: 0 });   // toàn cảnh sa bàn từ trên cao
may.push({ a: 0.3, p: [5, 21, 41], l: [0, 1.5, 2], chuyen: 2.6, troi: 0 });   // lướt nhẹ quanh sa bàn
may.push({ a: 3.0, p: [0, 9.5, 25], l: [0, 2.6, -1], chuyen: 2.6, troi: 0 });   // hạ xuống phòng
const tua = { a: 0.5, b: 5.4 }; t = 5.6;
// 2. Đội trình bày: sáu đoạn của phòng pitch
chuyen.push({ a: t, b: t + 2.2, chu: esc(C.doi) + '<small>' + esc(C.doiNho) + '</small>' }); camRong(t, 1.0); t += 2.0;
D.DOAN.forEach((d, iD) => {
  su.push({ t, loai: 'luot', vai: d.vai }); su.push({ t, loai: 'chieu', i: iD }); camDoi(t, d.vai);
  phude.push({ a: t + 0.5, b: t + 3.9, ai: VAI(d.vai), loai: 'doi', chu: esc(d[L]) + ' <em>· ' + d.giay + C.giay + '</em>', khac: { ai: VAI(d.vai, KHAC), chu: d[KHAC] + ' · ' + d.giay + CHU[KHAC].giay } });
  t += 4.1;
});
su.push({ t, loai: 'luot', vai: null }); t += 0.4;
// 3. Hỏi đáp: ba câu, giọng thu thật
chuyen.push({ a: t, b: t + 2.4, chu: esc(C.hoi) + '<small>' + esc(C.hoiNho) + '</small>' }); su.push({ t, loai: 'chieu', i: 'hoi' }); camRong(t, 1.2); t += 2.4;
const CAC = [{ hoi: 'tu-phan', id: 'P-ceo-1' }, { hoi: 'victor-lam', id: 'A-cmo-1' }, { hoi: 'minh-khang', id: 'T-cfo-1' }];
CAC.forEach((x, i) => {
  const c = CAU(x.id), ng = HD(x.hoi), mo = PU('bat-dau-cau', x.hoi);
  su.push({ t, loai: 'hoi', id: x.hoi }); su.push({ t: t + 0.2, loai: 'pu', ds: [{ ai: x.hoi, dongTac: 'nghieng' }] }); camHD(t, x.hoi);
  t = noi(t + 0.5, 'R-bat-dau-cau-' + x.hoi, ng[L], '', mo[L], { ai: ng[KHAC], chu: mo[KHAC] }) + 0.35;
  su.push({ t, loai: 'luot', vai: c.vai });
  t = noi(t, x.id, ng[L], '', c[L], { ai: ng[KHAC], chu: c[KHAC] }) + 0.4;
  camDoi(t, c.vai);
  phude.push({ a: t, b: t + (i === 2 ? 2.0 : 2.6), ai: VAI(c.vai), loai: 'doi', chu: '<em>' + esc(C.tra) + '</em>', khac: { ai: VAI(c.vai, KHAC), chu: CHU[KHAC].tra } });
  t += i === 2 ? 2.2 : 2.8;
  if (i === 1) {   // Victor gật đầu: trả lời gọn
    const r = PU('tra-loi-som', x.hoi); camHD(t - 0.4, x.hoi); su.push({ t, loai: 'pu', ds: [{ ai: x.hoi, dongTac: 'gat' }] });
    t = noi(t + 0.3, 'R-tra-loi-som-nguoi-hoi', ng[L], '', r[L], { ai: ng[KHAC], chu: r[KHAC] }) + 0.5;
  }
  if (i === 2) {   // còn 10 giây, rồi Lumina gõ chuông hết giờ, người hỏi ghi lại
    const r10 = PU('con-10', x.hoi); camHD(t - 0.3, x.hoi); su.push({ t, loai: 'pu', ds: [{ ai: x.hoi, dongTac: 'nghieng' }] });
    t = noi(t + 0.2, 'R-con-10-nguoi-hoi', ng[L], '', r10[L], { ai: ng[KHAC], chu: r10[KHAC] }) + 0.9;
    const rl = D.PHAN_UNG.find(r => r.tinHieu === 'qua-gio' && r.ai === 'lumina').loi;
    may.push({ a: t - 0.2, p: [-5.2, 5.6, 13.5], l: [-8.2, 3.2, 0.2], chuyen: 1.0, troi: 0.1 });
    su.push({ t: t + 0.5, loai: 'pu', ds: [{ ai: 'lumina', dongTac: 'chuong' }] }); chuong.push(t + 0.5);
    t = noi(t + 1.1, 'R-qua-gio-lumina', C.lum, 'lum', rl[L], { ai: CHU[KHAC].lum, chu: rl[KHAC] }) + 0.4;
    const rg = D.PHAN_UNG.find(r => r.tinHieu === 'qua-gio' && r.ai === 'nguoi-hoi').loi;
    camHD(t - 0.2, x.hoi); su.push({ t, loai: 'pu', ds: [{ ai: x.hoi, dongTac: 'ghi-chep' }] });
    t = noi(t + 0.3, 'R-qua-gio-nguoi-hoi', ng[L], '', rg[L], { ai: ng[KHAC], chu: rg[KHAC] }) + 0.6;
  }
});
// 4. Kết: cả đội đứng hàng, Hội đồng gật đầu, máy quay lùi ra, pháo giấy
su.push({ t, loai: 'luot', vai: null }); su.push({ t, loai: 'hoi', id: null });
su.push({ t: t + 0.3, loai: 'pu', ds: D.HOI_DONG.map(h => ({ ai: h.id, dongTac: 'gat' })) }); su.push({ t: t + 0.9, loai: 'votay' });
may.push({ a: t, p: [0, 12.5, 31], l: [0, 1.6, -1], chuyen: 2.6, troi: 0.05 });
const ket = { a: t + 0.8, b: t + 7.6 }, phao = t + 1.0; t += 8.0;
const TONG = +t.toFixed(2);
console.log(`Hoạt cảnh ${L}: ${TONG.toFixed(1)} s, ${giong.length} câu thu, ${phude.length} phụ đề`);
const KB = { lang: L, tong: TONG, tua, ket, phao, may, su, phude: phude.map(({ khac, d, ...p }) => p), chuyen, chu: { huy: C.huy, tua: C.tua, pill: C.pill, ket: C.ket, duong: C.duong } };

// ---------- máy chủ tĩnh + trang cảnh ----------
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  const p = resolve(ROOT, '.' + decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT + sep) || !existsSync(p) || !statSync(p).isFile()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })).newPage();
const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(`http://127.0.0.1:${server.address().port}/scripts/video/hoat-canh-pitch/canh.html?lang=${L}`, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
const tt = await page.evaluate(kb => window.datKichBan(kb), KB);
if (!tt.sanSang || tt.doi.length !== 5 || !tt.doi.every(d => d.sprite)) throw new Error('Cảnh chưa sẵn sàng: ' + JSON.stringify(tt));

if (THU) {
  const MOC = [['tua', 3.2], ['doi', tua.b + 4.5], ['doi-cfo', tua.b + 13], ['hoi', phude.find(p => p.ai === HD('tu-phan')[L] && p.d > 3).a + 1.5],
    ['tra', phude.find(p => p.loai === 'doi' && /1|one/.test(p.chu)).a + 1], ['chuong', chuong[0] + 0.4], ['ket', ket.a + 2.2]];
  for (const [ten, x] of MOC) { for (let s = 0; s <= Math.round(x * 10); s++) await page.evaluate(v => window.veKhung(v), s / 10);   // xem nhanh: bước 0,1 s
    await page.screenshot({ path: join(OUT, `${NAME}-${ten}.jpg`), type: 'jpeg', quality: 85 }); await page.reload(); await page.evaluate(() => document.fonts.ready); await page.evaluate(kb => window.datKichBan(kb), KB); }
  await browser.close(); server.close(); rmSync(tmp, { recursive: true, force: true });
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  console.log('Đã chụp ' + MOC.length + ' mốc vào ' + OUT); process.exit(0);
}

// ---------- vẽ từng khung ----------
const N = Math.ceil(TONG * FPS), bd = Date.now();
for (let k = 0; k < N; k++) {
  await page.evaluate(x => window.veKhung(x), k / FPS);
  await page.screenshot({ path: join(tmp, `k${String(k).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 90 });
  if (k % 300 === 0) console.log(`  khung ${k}/${N} (${((Date.now() - bd) / 1000).toFixed(0)} s)`);
}
await browser.close(); server.close();
if (errors.length) { console.error('Lỗi JS trên trang cảnh:\n' + errors.join('\n')); process.exit(1); }

// ---------- âm thanh: giọng theo mốc + chuông + nhạc nền tự hạ khi có lời ----------
const parts = giong.map((g, i) => { const w = join(tmp, `g${i}.wav`); ff('-i', g.f, '-ar', '48000', '-ac', '1', w); return { t: g.t, w }; });
chuong.forEach((c, i) => { const w = join(tmp, `chuong${i}.wav`);
  ff('-f', 'lavfi', '-i', 'aevalsrc=0.45*(sin(2*PI*1318*t)+0.5*sin(2*PI*2637*t)+0.3*sin(2*PI*3951*t))*exp(-3.2*t):s=48000:d=1.6', '-ac', '1', w); parts.push({ t: c, w }); });
const voice = join(tmp, 'giong.wav');
ff(...parts.flatMap(p => ['-i', p.w]), '-filter_complex',
  parts.map((p, i) => `[${i}:a]adelay=${Math.round(p.t * 1000)}:all=1[d${i}]`).join(';') + ';' + parts.map((_, i) => `[d${i}]`).join('') + `amix=inputs=${parts.length}:normalize=0,apad,atrim=0:${TONG.toFixed(3)}[v]`,
  '-map', '[v]', '-ar', '48000', '-ac', '1', voice);
const mixed = join(tmp, 'tron.wav'), music = join(ROOT, 'assets/audio/symphony-of-decisions-v2.mp3');
// nhạc: to ở chữ tựa, nhỏ dưới lời (sidechain), lớn lại ở cảnh kết rồi tắt dần
ff('-i', voice, '-i', music, '-filter_complex',
  `[1:a]atrim=0:${TONG.toFixed(3)},asetpts=PTS-STARTPTS,aresample=48000,` +
  `volume='if(lt(t,${tua.b}),0.55,if(gt(t,${ket.a}),0.55,0.20))':eval=frame,afade=t=in:d=0.8,afade=t=out:st=${(TONG - 1.6).toFixed(3)}:d=1.5[m];` +
  `[0:a]asplit=2[v1][v2];[m][v1]sidechaincompress=threshold=0.03:ratio=5:attack=25:release=400[md];[v2][md]amix=inputs=2:normalize=0,aformat=channel_layouts=stereo[a]`,
  '-map', '[a]', '-ar', '48000', mixed);
const meas = spawnSync('ffmpeg', ['-hide_banner', '-i', mixed, '-af', 'loudnorm=I=-15:TP=-2.5:LRA=9:print_format=json', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
const m = JSON.parse(meas.slice(meas.lastIndexOf('{'), meas.lastIndexOf('}') + 1));
const audio = join(tmp, 'am.m4a');
ff('-i', mixed, '-af', `loudnorm=I=-15:TP=-2.5:LRA=9:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,aresample=48000`, '-c:a', 'aac', '-b:a', '160k', audio);

// ---------- ghép ----------
const final = join(OUT, NAME + '.mp4');
ff('-framerate', String(FPS), '-i', join(tmp, 'k%05d.jpg'), '-i', audio, '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-profile:v', 'high', '-level', '4.1', '-pix_fmt', 'yuv420p',
  '-c:a', 'copy', '-shortest', '-movflags', '+faststart', final);
ff('-i', final, '-vf', 'scale=1280:720:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-profile:v', 'high', '-level', '4.0', '-pix_fmt', 'yuv420p',
  '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', join(OUT, NAME + '-720p.mp4'));
ff('-ss', '3.4', '-i', final, '-frames:v', '1', '-q:v', '3', join(OUT, NAME + '-poster.jpg'));   // ảnh bìa: chữ tựa trên phòng Hội đồng
ff('-i', join(OUT, NAME + '-poster.jpg'), '-c:v', 'libwebp', '-quality', '80', join(OUT, NAME + '-poster.webp'));
// phụ đề VI + EN theo cùng mốc (tên người nói + lời)
const ts = x => { const h = Math.floor(x / 3600), mi = Math.floor(x / 60) % 60, s = x % 60; return `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}:${s.toFixed(3).padStart(6, '0')}`; };
const goc = s => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
for (const l of ['vi', 'en']) writeFileSync(join(OUT, `${NAME}.${l}.vtt`), 'WEBVTT\n\n' + phude.map((p, i) => {
  const ai = l === L ? p.ai : p.khac.ai, chu = l === L ? goc(p.chu) : p.khac.chu;
  return `${i + 1}\n${ts(Math.max(0, p.a))} --> ${ts(Math.min(p.b, TONG))}\n${ai}: ${chu}\n`; }).join('\n'));
rmSync(tmp, { recursive: true, force: true });
console.log(`Xong: ${final} (${TONG.toFixed(1)} s, ${N} khung)`);
