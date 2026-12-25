// Bộ hình của lớp: gia đình hạt đậu và cảnh bảng. Mỗi hàm trả về chuỗi SVG để dùng được cả trong trang React lẫn trang đăng nhập không chạy mã.
// Màu hạt lấy từ biến --hat (thân) và --hat-dam (tay, bóng) của lớp CSS .lop-3 đến .lop-9; không có thì là xanh đậu.
const H = 'var(--hat,#8ccb3f)', HD = 'var(--hat-dam,#5f9d26)', M = '#23361f', XANH = '#6fb52c', LA = '#4f9a2b';
const net = (d, c, w, them = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${them}/>`;
const THAN = 'M104 44C146 44 170 80 168 124C166 170 138 198 100 198C62 198 38 176 40 148C41 130 54 124 54 108C54 96 46 92 48 78C52 56 76 44 104 44Z';

/** Mỗi lớp một loại đậu, mỗi loại một món đồ riêng. */
export const DAU_LOP = { 3: 'Đậu Hà Lan', 4: 'Đậu Nành', 5: 'Đậu Phộng', 6: 'Đậu Đỏ', 7: 'Đậu Tím', 8: 'Đậu Biếc', 9: 'Đậu Đen' };
const mam = `<g class="mam">${net('M104 48C104 38 103 32 104 24', LA, 6)}<path d="M104 28C88 29 74 20 71 4C91 2 104 12 104 28Z" fill="${XANH}"/><path d="M104 28C104 11 117 0 137 3C135 20 121 30 104 28Z" fill="#8fd14a"/></g>`;
const DO = {
  4: '<path d="M62 62L104 18L148 62Z" fill="#fff"/><path d="M50 60Q104 76 160 60L152 80Q104 92 58 80Z" fill="#eaf0f8"/><path d="M104 18V66" stroke="#c9d5e6" stroke-width="3"/>',
  5: `${net('M54 104C48 28 160 22 166 100', '#355f8a', 9)}<rect x="40" y="88" width="22" height="38" rx="11" fill="#e2554b"/><rect x="156" y="88" width="22" height="38" rx="11" fill="#e2554b"/>`,
  6: '<path d="M52 72Q106 92 162 82L158 66Q108 74 58 56Z" fill="#fff"/><path d="m108 66 3.200 6 6.800 1-5 4.700 1.200 6.700-6.200-3.200-6 3.200 1.100-6.700-4.900-4.700 6.800-1Z" fill="#f2b400"/>',
  8: '<g transform="translate(142 58)"><path d="M0 14C-26 10-24-18-6-14C-4-26 16-26 16-12C34-12 28 14 0 14Z" fill="#3c55c9"/><path d="M0 12C-10 4-6-8 3-8C12-8 12 4 0 12Z" fill="#fff3b8"/></g>',
  9: '<path d="M64 60V38H146V60Q105 74 64 60Z" fill="#23361f"/><path d="M36 34 105 8 174 34 105 60Z" fill="#33502c"/><path d="M160 38V66" stroke="#ffcf33" stroke-width="5" stroke-linecap="round"/><circle cx="160" cy="70" r="6" fill="#ffcf33"/>',
};
const KINH = net('M94 108H116', M, 5) + '<g fill="#fff" fill-opacity=".25" stroke="#23361f" stroke-width="5"><circle cx="78" cy="108" r="19"/><circle cx="133" cy="108" r="19"/></g>';
const mat = (x, y, nx, ny) => `<ellipse cx="${x}" cy="${y}" rx="13" ry="15" fill="#fff"/><g class="nguoi"><ellipse cx="${x + nx}" cy="${y + ny}" rx="8" ry="10" fill="${M}"/><circle cx="${x + nx + 3}" cy="${y + ny - 4}" r="3" fill="#fff"/></g>`;
const nhin = (x, y) => `<g class="mat">${mat(80, 108, x, y)}${mat(131, 108, x, y)}</g>`, cuoi = net('M93 130Q106 144 119 130', M, 5), ha = `<path d="M90 128H122Q121 150 106 150T90 128Z" fill="#7c2430"/><path d="M97 144Q106 136 115 144Q111 150 106 150T97 144Z" fill="#ff8d83"/>`;
const tay = (d) => net(d, HD, 11), but = (x, y, g) => `<g transform="translate(${x} ${y}) rotate(${g})"><path d="M-7-44H7V20L0 36-7 20Z" fill="#ffcf33"/><path d="M-7 20H7L0 36Z" fill="#f7dfbd"/><path d="M-3 29H3L0 36Z" fill="${M}"/><path d="M-7-44H7V-34H-7Z" fill="#d3dae0"/><path d="M-7-44Q-7-56 0-56T7-44Z" fill="#f38b8b"/></g>`;

/** Các tư thế. sau: vẽ sau thân; truoc: vẽ trước thân. */
const TU_THE = {
  chao: { mat: nhin(1, 1) + ha, sau: tay('M50 148Q28 156 24 178') + `<g class="vay">${tay('M160 128Q190 116 194 84')}<circle cx="194" cy="80" r="9" fill="${HD}"/></g>` },
  vui: { mat: nhin(0, -1) + ha, sau: tay('M50 140Q18 124 16 88') + tay('M160 130Q192 118 196 84'), truoc: '<g class="tung"><path d="m10 50 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z" fill="#ffcf33"/><path d="m198 40 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z" fill="#ffcf33"/><circle cx="176" cy="24" r="5" fill="#ff8d83"/><circle cx="36" cy="28" r="5" fill="#77a8f2"/></g>' },
  doc: { mat: nhin(0, 5) + cuoi, truoc: `<path d="M104 174Q76 156 40 164V206Q76 200 104 214Q132 200 170 206V164Q132 156 104 174Z" fill="#fff"/><path d="M104 174Q76 156 40 164V206Q76 200 104 214Q132 200 170 206V164Q132 156 104 174ZM104 174V214" fill="none" stroke="#e2554b" stroke-width="6" stroke-linejoin="round"/>${net('M54 176Q74 174 90 182M54 188Q74 186 90 194M156 176Q136 174 120 182M156 188Q136 186 120 194', '#b9cbb0', 3)}${tay('M44 150Q28 166 40 184')}${tay('M164 150Q182 166 170 184')}` },
  viet: { mat: nhin(3, 3) + cuoi, sau: tay('M50 146Q26 150 30 176') + but(188, 120, 24), truoc: tay('M158 142Q176 152 184 134') },
  thay: { mat: nhin(2, 0) + KINH + cuoi, sau: tay('M50 146Q22 152 36 174') + net('M184 128L226 52', '#a8652a', 6) + tay('M160 136Q178 146 186 126') },
  dongvien: { mat: nhin(0, 2) + net('M66 84Q76 78 86 84M126 84Q136 78 146 84', M, 4) + cuoi, sau: tay('M50 142Q24 134 22 108') + `<circle cx="22" cy="104" r="10" fill="${HD}"/>` + net('M22 98V84', HD, 9) + but(190, 122, 18), truoc: tay('M158 146Q176 154 186 138') },
  ngu: { mat: net('M68 110Q80 120 92 110M119 110Q131 120 143 110', M, 5) + '<ellipse cx="106" cy="134" rx="6" ry="7" fill="#7c2430"/>', sau: net('M180 66H196L180 84H196M202 28H222L202 50H222', '#8aa47c', 6), truoc: tay('M52 150Q70 168 90 164') + tay('M160 150Q142 168 122 164') },
};
/** Đồ đổi bằng hạt đậu, vẽ theo tư thế 'chao'. sau: vẽ sau thân. Tên và giá ở vuon.js. */
const SAO = (x, y, r, c, them = '') => `<path transform="translate(${x} ${y}) scale(${r})" d="M0-1 .29-.4.95-.31.48.16.59.81 0 .5-.59.81-.48.16-.95-.31-.29-.4Z" fill="${c}"${them}/>`;
const MAC = {
  no: '<g transform="translate(110 46)"><path d="M0 0C-12-24-42-22-40 0C-42 22-12 24 0 0Z" fill="#ff8fb3"/><path d="M0 0C12-24 42-22 40 0C42 22 12 24 0 0Z" fill="#ff8fb3"/><path d="M-32-6-14-2M32-6 14-2" stroke="#e0567f" stroke-width="4" stroke-linecap="round"/><circle r="10" fill="#e0567f"/></g>',
  nonla: '<path d="M22 72Q106 100 190 72L112 4Q106 0 100 4Z" fill="#f3dfa6"/><path d="M61 40Q106 56 151 40M42 56Q106 78 170 56" fill="none" stroke="#c9a65a" stroke-width="3.500"/><path d="M106 2V88M100 4 58 82M112 4 154 82" stroke="#dcc07c" stroke-width="2.500"/><path d="M22 72Q106 100 190 72" fill="none" stroke="#b98d3e" stroke-width="5" stroke-linecap="round"/>',
  kinhden: '<path d="M54 98H158" stroke="#23361f" stroke-width="7" stroke-linecap="round"/><path d="M56 96H102V110Q100 128 80 128Q58 128 56 110ZM109 96H155V110Q153 128 131 128Q111 128 109 110Z" fill="#23361f"/><path d="m64 102 10 0-8 12ZM117 102h10l-8 12Z" fill="#fff" opacity=".55"/>',
  bongbay: '<path d="M24 176C10 150 34 120 22 74" fill="none" stroke="#8aa47c" stroke-width="3" stroke-linecap="round"/><path d="m22 66-7 12h14Z" fill="#c2453a"/><ellipse cx="22" cy="40" rx="24" ry="29" fill="#ec6f61"/><path d="M10 32Q12 20 22 18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>',
  mulen: '<circle cx="108" cy="14" r="15" fill="#fff"/><path d="M52 76Q46 20 108 20T160 76Z" fill="#4a7dd2"/><path d="M58 50Q106 62 157 50" fill="none" stroke="#ffd84d" stroke-width="8"/><rect x="44" y="64" width="124" height="22" rx="11" fill="#77a8f2"/><path d="M66 67V83M86 67V83M106 67V83M126 67V83M146 67V83" stroke="#4a7dd2" stroke-width="3" stroke-linecap="round"/>',
  khanlen: '<path d="M43 150Q100 186 165 148L164 168Q104 204 42 170Z" fill="#e0567f"/><path d="M128 176 150 168 160 214 136 218Z" fill="#c63f69"/><path d="M62 164V180M84 172V190M106 174V192M142 166V184" stroke="#ffc2d4" stroke-width="5" stroke-linecap="round"/><path d="M140 206 158 202" stroke="#ffc2d4" stroke-width="5" stroke-linecap="round"/>',
  kinhsao: `<path d="M98 104H113" stroke="#d0921a" stroke-width="6"/>${SAO(80, 106, 28, '#ffd84d', ' fill-opacity=".45" stroke="#d0921a" stroke-width=".17" stroke-linejoin="round"')}${SAO(131, 106, 28, '#ffd84d', ' fill-opacity=".45" stroke="#d0921a" stroke-width=".17" stroke-linejoin="round"')}`,
  taitho: '<path d="M74 60C48 28 54-6 70-6C88-6 94 26 92 56ZM126 56C122 24 132-6 150-6C166-4 166 30 142 62Z" fill="#fff"/><path d="M78 50C64 28 64 6 71 5C80 6 84 28 85 49ZM132 50C132 28 140 6 149 6C156 8 152 32 139 52Z" fill="#ff9fb8"/><path d="M58 66Q104 38 156 68" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>',
  gayphep: `<path d="M34 196 14 118" stroke="#8259bd" stroke-width="7" stroke-linecap="round"/>${SAO(13, 104, 19, '#ffcf33')}<circle cx="38" cy="92" r="4" fill="#ff8d83"/><circle cx="2" cy="76" r="3.500" fill="#77a8f2"/>`,
  phuthuy: `<path d="M62 66 116-6Q128 2 146 0Q136 14 150 66Z" fill="#8259bd"/><ellipse cx="106" cy="68" rx="76" ry="15" fill="#5f35a0"/><path d="M64 60Q106 74 149 58L146 46Q106 60 74 48Z" fill="#ffcf33"/>${SAO(114, 32, 11, '#ffcf33')}`,
  vuongmien: '<path d="M58 70 48 18 80 42 106 4 132 42 164 18 154 70Q106 84 58 70Z" fill="#ffcf33"/><path d="M58 70Q106 84 154 70L156 58Q106 72 56 58Z" fill="#d0921a"/><circle cx="106" cy="46" r="7" fill="#ec6f61"/><circle cx="76" cy="50" r="5" fill="#77a8f2"/><circle cx="136" cy="50" r="5" fill="#77a8f2"/><circle cx="48" cy="16" r="6" fill="#fff3b8"/><circle cx="106" cy="3" r="6" fill="#fff3b8"/><circle cx="164" cy="16" r="6" fill="#fff3b8"/>',
  aochoang: net('M46 150Q102 184 164 148', '#a02a28', 10) + SAO(106, 168, 15, '#ffcf33'),
}, MAC_SAU = { aochoang: '<path d="M54 112C28 140 14 180 6 216Q104 236 212 214C200 176 184 138 164 108Z" fill="#e2554b"/><path d="M34 158 22 216M186 158 200 214" stroke="#c2453a" stroke-width="5" stroke-linecap="round"/>' };
/** Chỉ phần nhân vật, không có thẻ svg, để ghép vào cảnh lớn. mac: đồ đang mặc, { dau, mat, vai, tay }. */
export function hatDau(the = 'chao', lop = 0, mac = {}) {
  const t = TU_THE[the], kinhLop = lop === 7 && the !== 'thay' && !mac.mat ? KINH : '';
  return `<g class="hat">${MAC_SAU[mac.vai] ?? ''}${net('M84 192V212M124 192V212', HD, 11)}<path d="M70 216H92M116 216H138" stroke="${M}" stroke-width="11" stroke-linecap="round"/>${t.sau ?? ''}<path d="${THAN}" fill="${H}"/><path d="M160 86C166 150 140 184 78 191C86 196 92 198 100 198C138 198 166 170 168 124C169 110 166 97 160 86Z" fill="${HD}" opacity=".55"/><path d="M66 74Q72 62 86 58" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/>${mac.dau ? '' : DO[lop] ?? mam}<g fill="#ff7d73" opacity=".5"><ellipse cx="64" cy="131" rx="10" ry="7"/><ellipse cx="148" cy="131" rx="10" ry="7"/></g>${t.mat}${kinhLop}${['vai', 'mat', 'dau', 'tay'].map((c) => MAC[mac[c]] ?? '').join('')}${t.truoc ?? ''}</g>`;
}
export const dau = (the = 'chao', lop = 0, mac = {}) => `<svg class="dau-hinh" viewBox="-6 -8 238 234" aria-hidden="true">${hatDau(the, lop, mac)}</svg>`;

/** Câu của lớp, đặt dưới logo và ở chân trang. Logo nằm riêng ở logo.svg. */
export const CAU_LOP = 'Trồng đậu được đậu';

/** Phép tính trên bảng ở trang chủ, đúng chương trình từng lớp. */
const BANG = { 3: ['7 × 8 = 56', '56 : 8 = 7'], 4: ['36 × 25 = 900', '900 : 25 = 36'], 5: ['12,5% = 0,125', '3,6 × 10 = 36'], 6: ['(−3) + 5 = 2', '2^3 = 8'], 7: ['|−5| = 5', '(−2)^3 = −8'], 8: ['(a + b)^2', '= a^2 + 2ab + b^2'], 9: ['ax^2 + bx + c = 0', 'Δ = b^2 − 4ac'] };
const mu = (s) => s.replace(/\^(\d)/g, '<tspan dy="-11" font-size="17">$1</tspan><tspan dy="11">\u200b</tspan>');
/** Cảnh trang chủ: Thầy Đậu chỉ bảng, hạt đậu của lớp đứng nghe, dây đậu leo quanh bảng. */
export const canhLop = (lop, mac = {}) => {
  const la = (x, y, g, c = XANH) => `<path transform="translate(${x} ${y}) rotate(${g})" d="M0 0C-4-16 6-28 22-28C24-12 14 0 0 0Z" fill="${c}"/>`, qua = (x, y, g) => `<g transform="translate(${x} ${y}) rotate(${g})"><path d="M0 0C14-4 20 18 14 46C2 40-8 16 0 0Z" fill="${LA}"/><circle cx="6" cy="13" r="4.500" fill="#b9e676"/><circle cx="9" cy="24" r="4.500" fill="#b9e676"/><circle cx="11" cy="34" r="3.500" fill="#b9e676"/></g>`;
  return `<svg class="canh" viewBox="0 0 560 380" aria-hidden="true">
<g class="bay" font-family="'Baloo 2',sans-serif" font-weight="700" text-anchor="middle"><g><circle cx="44" cy="74" r="25" fill="#ffcf33"/><text x="44" y="87" font-size="38" fill="#1d4327">+</text></g><g><circle cx="520" cy="52" r="22" fill="#ff9d8f"/><text x="520" y="64" font-size="34" fill="#1d4327">×</text></g><g><circle cx="536" cy="168" r="17" fill="#9cc4ff"/><text x="536" y="178" font-size="27" fill="#1d4327">÷</text></g></g>
<path d="M150 210L122 356M414 210L442 356" stroke="#a8652a" stroke-width="12" stroke-linecap="round"/><rect x="96" y="34" width="372" height="204" rx="16" fill="#c58242"/><rect x="110" y="48" width="344" height="176" rx="8" fill="#24523a"/>
<g fill="#fff" font-family="'Playwrite VN',cursive" font-weight="300" font-size="27" text-anchor="middle"><text x="282" y="112">${mu(BANG[lop][0])}</text><text x="282" y="172">${mu(BANG[lop][1])}</text></g>
<rect x="236" y="216" width="38" height="9" rx="3" fill="#fff"/><rect x="282" y="217" width="22" height="8" rx="3" fill="#ffd84d"/>
${net('M470 356C500 300 442 268 474 214C494 176 458 140 474 98C482 66 452 44 420 34C390 24 356 40 322 30', LA, 6)}${la(480, 292, 20)}${la(464, 256, -90, '#8fd14a')}${la(478, 190, 24, '#8fd14a')}${la(468, 130, -80)}${la(472, 82, 30)}${la(424, 34, -10, '#8fd14a')}${la(372, 32, -60)}${qua(478, 206, -14)}${qua(400, 32, 8)}${net('M322 30q-16-6-12-16t12 0', LA, 4)}
<g transform="translate(2 130)" style="--hat:#6fb52c;--hat-dam:#4b8a22">${hatDau('thay')}</g><g transform="translate(300 176) scale(.84)">${hatDau('chao', lop, mac)}</g></svg>`;
};
/** Vườn đậu: cây leo cọc lớn dần theo bậc 0 đến 6, bạn Đậu của lớp đứng cạnh. */
export const canhVuon = (bac, lop, mac = {}) => {
  const la = (x, y, g, k = 1, c = XANH) => `<path transform="translate(${x} ${y}) rotate(${g}) scale(${k})" d="M0 0C-7-22 10-40 32-40C35-18 20-1 0 0Z" fill="${c}"/>`, hoa = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 4C-15 2-15-13-4-11C-3-19 9-19 9-10C20-10 15 6 0 4Z" fill="#fff"/><circle cx="2" cy="-4" r="4" fill="#ffcf33"/></g>`;
  const qua = (x, y, g, vang) => `<g transform="translate(${x} ${y}) rotate(${g})"><path d="M0 0C22-6 32 26 22 68C2 58-13 24 0 0Z" fill="${vang ? '#f7c544' : LA}"/><g fill="${vang ? '#fff3b8' : '#b9e676'}"><circle cx="9" cy="19" r="6"/><circle cx="13" cy="35" r="6"/><circle cx="16" cy="50" r="5"/></g></g>`;
  const than = ['', 'M170 300C170 290 168 284 170 272', 'M170 300C166 276 176 262 170 236', 'M170 300C150 270 192 250 172 214S150 176 172 150', 'M170 300C150 270 192 250 172 214S150 170 172 134S190 96 172 72', 'M170 300C150 270 192 250 172 214S150 170 172 134S190 90 172 66C162 48 140 44 118 52M172 134C196 118 220 120 236 104', 'M170 300C150 270 192 250 172 214S150 170 172 134S190 90 172 60S180 24 170-10M172 134C200 118 226 124 246 104M170 176C140 166 112 172 92 152M172 76C146 64 118 72 96 56'][bac];
  const LA_CAY = [[170, 274, -58, .9], [170, 274, 14, .9, 1], [171, 246, -68, 1], [171, 244, 8, 1, 1], [174, 212, 12, 1.05], [160, 190, -84, 1, 1], [168, 154, 10, 1, 1], [160, 160, -72, 1], [178, 118, 14, 1, 1], [170, 130, -84, 1.05], [178, 88, -80, .95, 1], [172, 74, 4, .95], [206, 122, -12, .9], [236, 104, 20, .9, 1], [120, 52, -80, .95, 1], [94, 152, -80, .95], [172, 28, 12, 1], [170, 36, -84, 1, 1]];
  const so = [0, 2, 4, 8, 12, 15, 18][bac], HOA = [[204, 168], [138, 206], [196, 84], [140, 116], [148, 158]].slice(0, bac < 4 ? 0 : bac === 4 ? 5 : 3), QUA = [[226, 122, -6], [128, 58, 10], [190, 196, -10], [142, 134, 14], [106, 160, 10], [246, 108, -8], [184, 30, -10], [150, 226, 12]].slice(0, bac < 5 ? 0 : bac === 5 ? 4 : 8);
  return `<svg class="canh" viewBox="0 0 560 360" aria-hidden="true"><circle cx="488" cy="58" r="34" fill="#ffd84d"/><g fill="#fff"><path d="M300 74a22 22 0 0 1 42-10a18 18 0 0 1 30 10a14 14 0 0 1 0 28h-70a14 14 0 0 1-2-28Z"/><path d="M24 118a16 16 0 0 1 30-8a14 14 0 0 1 22 8a10 10 0 0 1 0 20H26a10 10 0 0 1-2-20Z"/></g>
<path d="M0 268Q140 206 300 250T560 236V360H0Z" fill="#a6dc5a"/><g fill="#fff" stroke="#d9e6c8" stroke-width="2"><path d="M306 226h238v11H306zM306 256h238v11H306z"/>${[318, 354, 390, 426, 462, 498, 534].map((x) => `<path d="M${x - 9} 282V214L${x} 204L${x + 9} 214V282Z"/>`).join('')}</g>
<path d="M0 300Q180 270 560 292V360H0Z" fill="${XANH}"/><path d="M84 316Q92 288 170 288T258 316Q250 334 170 334T84 316Z" fill="#a8652a"/><path d="M104 312Q120 298 170 298T238 312" fill="none" stroke="#c58242" stroke-width="5" stroke-linecap="round"/>
${bac >= 3 ? `<path d="M188 306V${bac === 3 ? 126 : 20}" stroke="#c58242" stroke-width="9" stroke-linecap="round"/>` : ''}${bac ? net(than, LA, bac < 3 ? 7 : 9) : `<ellipse cx="170" cy="294" rx="17" ry="12" fill="#8fd14a"/>${net('M160 291q4-6 11-6', '#fff', 3.5)}`}
<g class="cay">${LA_CAY.slice(0, so).map(([x, y, g, k, c]) => la(x, y, g, k * (bac === 1 ? .8 : 1), c ? '#8fd14a' : XANH)).join('')}${QUA.map(([x, y, g], i) => qua(x, y, g, bac === 6 && i % 2 === 0)).join('')}${HOA.map(([x, y]) => hoa(x, y)).join('')}</g>
<g transform="translate(322 132)">${hatDau('chao', lop, mac)}</g></svg>`;
};
/** Ba mức luyện tập: gieo hạt, nảy mầm, ra quả. */
export const CAY = [
  `<svg viewBox="0 0 72 64" aria-hidden="true"><path d="M6 46Q36 30 66 46V58H6Z" fill="#a8652a"/><ellipse cx="36" cy="38" rx="12" ry="9" fill="#a6dc5a"/>${net('M29 36q3-4 7-4', '#fff', 2.5)}</svg>`,
  `<svg viewBox="0 0 72 64" aria-hidden="true"><path d="M6 48Q36 36 66 48V58H6Z" fill="#a8652a"/>${net('M36 44V22', LA, 4)}<path d="M36 26C24 27 14 20 12 8C27 7 36 14 36 26Z" fill="${XANH}"/><path d="M36 26C36 13 45 6 60 8C58 20 48 27 36 26Z" fill="#8fd14a"/></svg>`,
  `<svg viewBox="0 0 72 64" aria-hidden="true"><path d="M6 50Q36 40 66 50V58H6Z" fill="#a8652a"/>${net('M36 46C36 30 30 22 38 6', LA, 4)}<path d="M35 34C24 36 14 30 12 20C24 18 34 24 35 34Z" fill="${XANH}"/><path d="M38 8C46 0 56 2 60 8C52 16 44 16 38 8Z" fill="#8fd14a"/><path d="M37 20C50 16 62 26 60 44C46 42 36 34 37 20Z" fill="${LA}"/><circle cx="44" cy="25" r="3.600" fill="#ffd84d"/><circle cx="49" cy="31" r="3.600" fill="#ffd84d"/><circle cx="54" cy="37" r="3.200" fill="#ffd84d"/></svg>`,
];
