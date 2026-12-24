// ĐẤU TRÍ - các vùng đất, quái và tướng thêm. Ảnh nằm trong thư mục /dau-tri/anh/, kích thước quái ở /dau-tri/anh/kichthuoc.js
'use strict';
/* ---------- Tướng thêm: dùng 4 tư thế vẽ sẵn thay vì cắt khớp ---------- */
Object.assign(SKILL, {
  trieu: { ten: 'Thủy triều', gia: 2, mo: 'Cuốn 100 máu của đối thủ về cho mình' },
  loc: { ten: 'Lốc cuốn', gia: 2, mo: 'Đánh 70 máu và cướp 2 năng lượng' }
});
Object.assign(IC, {
  trieu: '<path d="M2 30q6-22 22-22 12 1 14 11-6-5-11-1-4 5 2 12zM2 37q9-6 18-1 9 4 18-1v-4H2z"/>',
  loc: '<path d="M5 6h30M9 14h25M12 22h17M15 30h9M18 37h3" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>'
});
NV.push(
  { ten: 'Maren', he: 'Nước', tinh: 'Hoa tiêu biển cầm đinh ba san hô, đánh tới đâu hồi máu tới đó', mau: '#1597a5', sk: ['bang', 'khien', 'trieu'], anh: 1 },
  { ten: 'Kairo', he: 'Gió', tinh: 'Lữ khách cầm quạt lông, nhanh tay cướp năng lượng', mau: '#5f9f6a', sk: ['chuoi', 'loc', 'toc'], anh: 1 }
);
const TU_THE = ['dung', 'chay1', 'chay2', 'danh'];
for (const c of [4, 5]) { TR['p' + c] = `/dau-tri/anh/p${c}.webp`; for (const a of [0, 1, 2]) { TR[`h${c}_${a}`] = `/dau-tri/anh/h${c}_${a}_dung.webp`; TR[`m${c}_${a}`] = `/dau-tri/anh/m${c}_${a}.webp`; } }

/* ---------- Quái thêm. co: bề ngang khi vẽ, chieu: kiểu đòn đánh, gam: độ trầm tiếng gầm, trum: boss cuối ---------- */
for (const [k, ten, he, mau, co, chieu, gam, hat, trum] of [
  ['bocap', 'Bọ Cạp Gốm', 'Đất', '#d99a35', 200, 'b_nam', 210, '255,200,110'], ['ran', 'Hổ Mang Cát', 'Đất', '#c9a03c', 176, 'b_ech', 340, '240,215,140'], ['nhansu', 'Chúa Nhân Sư', 'Đất', '#e0b040', 262, 'b_rong', 75, '255,215,110', 1],
  ['gau', 'Gấu Gai Băng', 'Băng', '#6fb8e8', 206, 'b_nam', 110, '190,230,255'], ['cutuyet', 'Cú Tuyết', 'Băng', '#9ccdf0', 170, 'b_ech', 480, '225,245,255'], ['mamut', 'Chúa Ma Mút', 'Băng', '#4f9fe0', 270, 'b_rong2', 62, '170,225,255', 1],
  ['kydalua', 'Kỳ Đà Dung Nham', 'Lửa', '#e8582a', 212, 'b_da', 130, 'L'], ['doi', 'Dơi Than Hồng', 'Lửa', '#ee7a30', 196, 'b_da', 520, 'L'], ['ronglua', 'Chúa Rồng Núi', 'Lửa', '#e03818', 276, 'b_rong', 58, 'L', 1],
  ['cuaan', 'Cua Vỏ San Hô', 'Nước', '#f0806a', 206, 'b_nam', 190, '255,170,150'], ['sua', 'Nữ Hoàng Sứa', 'Nước', '#a07af0', 172, 'b_cu', 600, '200,160,255'], ['bachtuoc', 'Chúa Bạch Tuộc', 'Nước', '#3a8ae0', 268, 'b_rong2', 70, '120,200,255', 1]
]) { BOSS[k] = { ten, he, mau, co, chieu, gam, hat, trum, v: `<img class="bq" src="/dau-tri/anh/b_${k}.webp" alt="" draggable="false">` }; TR['q' + k] = `/dau-tri/anh/q_${k}.webp`; KT[k] = KT_ANH[k] || [342, 330]; }
Object.assign(BOSS.rong, { trum: 1 }); Object.assign(BOSS.rong2, { trum: 1 });

/* ---------- Vùng đất ---------- */
// song: năm lớp màu sông từ bờ vào giữa, gon: gợn nước, da: màu gạch lát, le: màu lề đường, canh: các kiểu thời tiết, b: quái từng đoạn [đường trên, đường dưới]
const THE = [
  { id: 'rung', ten: 'Rừng cổ', mau: '#2f6a4a', canh: [0, 1, 2, 3], song: ['#0b3a52', '#125f7c', '#1c8aa4', '#5fd0d8'], gon: 'rgba(255,255,255,.6)', b: Object.fromEntries(Object.entries(KHUNG).map(([k, o]) => [k, o.b])) },
  { id: 'samac', ten: 'Sa mạc cổ vật', mau: '#d9a45a', canh: [0, 2, 6], song: ['#1d5a5c', '#1f8583', '#35aba0', '#9fe6cf'], gon: 'rgba(255,255,255,.55)', da: ['#d8bd8a', '#c9a974', '#e3cc9d', '#b89561', '#cdb98f'], le: ['#6e5230', '#a07b4a', '#c09a62'], b: { s0: ['bocap', 'ran'], a1: ['ran', 'da'], b1: ['nam', 'bocap'], s2: ['bocap', 'nam'], a2: ['da', 'ran'], b2: ['ran', 'bocap'], s3: ['nhansu', 'nhansu'] } },
  { id: 'bang', ten: 'Băng nguyên', mau: '#c4dcec', canh: [3, 7], song: ['#235a8c', '#3f8fc4', '#7cc3e8', '#e2f7ff'], gon: 'rgba(255,255,255,.85)', da: ['#a9bccb', '#94a9bb', '#bfd0dc', '#8598aa', '#b3c3cf'], le: ['#41566a', '#63798d', '#7f96a8'], b: { s0: ['gau', 'cutuyet'], a1: ['ech', 'gau'], b1: ['cutuyet', 'ech'], s2: ['gau', 'cutuyet'], a2: ['cutuyet', 'ech'], b2: ['ech', 'gau'], s3: ['mamut', 'mamut'] } },
  { id: 'nuilua', ten: 'Núi lửa', mau: '#3a2a3a', canh: [5], song: ['#7a1408', '#c8340a', '#ff7a1a', '#ffe06a'], gon: 'rgba(255,250,190,.75)', da: ['#8a7d80', '#786b70', '#988a8c', '#6a5e64', '#84757c'], le: ['#2a1d26', '#4a3b44', '#625259'], b: { s0: ['kydalua', 'doi'], a1: ['da', 'oc'], b1: ['doi', 'kydalua'], s2: ['oc', 'da'], a2: ['kydalua', 'doi'], b2: ['doi', 'kydalua'], s3: ['ronglua', 'ronglua'] } },
  { id: 'bien', ten: 'Đáy biển', mau: '#1f7f8c', canh: [4], song: ['#062a52', '#0a4680', '#1668b0', '#5ab8f0'], gon: 'rgba(190,240,255,.6)', da: ['#c4bfa8', '#aeb0a0', '#d2cbb2', '#98a297', '#bdb9a4'], le: ['#1d4a52', '#4b7274', '#7d9890'], b: { s0: ['cuaan', 'sua'], a1: ['cua', 'cuaan'], b1: ['sua', 'cua'], s2: ['cuaan', 'cu'], a2: ['cu', 'sua'], b2: ['sua', 'cuaan'], s3: ['bachtuoc', 'bachtuoc'] } }
];
let the = 0; // vùng đất của trận
function datThe(k) { the = k; for (const ln of [0, 1]) for (const s in KHUNG) DUONG[ln][s].b = THE[k].b[s][ln]; }
const VAT = ['t', 'p', 'b', 'l'], VAT_TO = { t: 1.12, p: 0.84, b: 0.62, l: 0.66 }; // cỡ vật cảnh theo ảnh
