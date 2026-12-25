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
/** Chỉ phần nhân vật, không có thẻ svg, để ghép vào cảnh lớn. */
export function hatDau(the = 'chao', lop = 0) {
  const t = TU_THE[the];
  return `<g class="hat">${net('M84 192V212M124 192V212', HD, 11)}<path d="M70 216H92M116 216H138" stroke="${M}" stroke-width="11" stroke-linecap="round"/>${t.sau ?? ''}<path d="${THAN}" fill="${H}"/><path d="M160 86C166 150 140 184 78 191C86 196 92 198 100 198C138 198 166 170 168 124C169 110 166 97 160 86Z" fill="${HD}" opacity=".55"/><path d="M66 74Q72 62 86 58" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/>${DO[lop] ?? mam}<g fill="#ff7d73" opacity=".5"><ellipse cx="64" cy="131" rx="10" ry="7"/><ellipse cx="148" cy="131" rx="10" ry="7"/></g>${t.mat}${lop === 7 && the !== 'thay' ? KINH : ''}${t.truoc ?? ''}</g>`;
}
export const dau = (the = 'chao', lop = 0) => `<svg class="dau-hinh" viewBox="-6 -8 238 234" aria-hidden="true">${hatDau(the, lop)}</svg>`;

/** Câu của lớp, đặt dưới logo và ở chân trang. Logo nằm riêng ở logo.svg. */
export const CAU_LOP = 'Trồng đậu được đậu';

/** Phép tính trên bảng ở trang chủ, đúng chương trình từng lớp. */
const BANG = { 3: ['7 × 8 = 56', '56 : 8 = 7'], 4: ['36 × 25 = 900', '900 : 25 = 36'], 5: ['12,5% = 0,125', '3,6 × 10 = 36'], 6: ['(−3) + 5 = 2', '2^3 = 8'], 7: ['|−5| = 5', '(−2)^3 = −8'], 8: ['(a + b)^2', '= a^2 + 2ab + b^2'], 9: ['ax^2 + bx + c = 0', 'Δ = b^2 − 4ac'] };
const mu = (s) => s.replace(/\^(\d)/g, '<tspan dy="-11" font-size="17">$1</tspan><tspan dy="11">\u200b</tspan>');
/** Cảnh trang chủ: Thầy Đậu chỉ bảng, hạt đậu của lớp đứng nghe, dây đậu leo quanh bảng. */
export const canhLop = (lop) => {
  const la = (x, y, g, c = XANH) => `<path transform="translate(${x} ${y}) rotate(${g})" d="M0 0C-4-16 6-28 22-28C24-12 14 0 0 0Z" fill="${c}"/>`, qua = (x, y, g) => `<g transform="translate(${x} ${y}) rotate(${g})"><path d="M0 0C14-4 20 18 14 46C2 40-8 16 0 0Z" fill="${LA}"/><circle cx="6" cy="13" r="4.500" fill="#b9e676"/><circle cx="9" cy="24" r="4.500" fill="#b9e676"/><circle cx="11" cy="34" r="3.500" fill="#b9e676"/></g>`;
  return `<svg class="canh" viewBox="0 0 560 380" aria-hidden="true">
<g class="bay" font-family="'Baloo 2',sans-serif" font-weight="700" text-anchor="middle"><g><circle cx="44" cy="74" r="25" fill="#ffcf33"/><text x="44" y="87" font-size="38" fill="#1d4327">+</text></g><g><circle cx="520" cy="52" r="22" fill="#ff9d8f"/><text x="520" y="64" font-size="34" fill="#1d4327">×</text></g><g><circle cx="536" cy="168" r="17" fill="#9cc4ff"/><text x="536" y="178" font-size="27" fill="#1d4327">÷</text></g></g>
<path d="M150 210L122 356M414 210L442 356" stroke="#a8652a" stroke-width="12" stroke-linecap="round"/><rect x="96" y="34" width="372" height="204" rx="16" fill="#c58242"/><rect x="110" y="48" width="344" height="176" rx="8" fill="#24523a"/>
<g fill="#fff" font-family="'Playwrite VN',cursive" font-weight="300" font-size="27" text-anchor="middle"><text x="282" y="112">${mu(BANG[lop][0])}</text><text x="282" y="172">${mu(BANG[lop][1])}</text></g>
<rect x="236" y="216" width="38" height="9" rx="3" fill="#fff"/><rect x="282" y="217" width="22" height="8" rx="3" fill="#ffd84d"/>
${net('M470 356C500 300 442 268 474 214C494 176 458 140 474 98C482 66 452 44 420 34C390 24 356 40 322 30', LA, 6)}${la(480, 292, 20)}${la(464, 256, -90, '#8fd14a')}${la(478, 190, 24, '#8fd14a')}${la(468, 130, -80)}${la(472, 82, 30)}${la(424, 34, -10, '#8fd14a')}${la(372, 32, -60)}${qua(478, 206, -14)}${qua(400, 32, 8)}${net('M322 30q-16-6-12-16t12 0', LA, 4)}
<g transform="translate(2 130)" style="--hat:#6fb52c;--hat-dam:#4b8a22">${hatDau('thay')}</g><g transform="translate(300 176) scale(.84)">${hatDau('chao', lop)}</g></svg>`;
};
/** Ba mức luyện tập: gieo hạt, nảy mầm, ra quả. */
export const CAY = [
  `<svg viewBox="0 0 72 64" aria-hidden="true"><path d="M6 46Q36 30 66 46V58H6Z" fill="#a8652a"/><ellipse cx="36" cy="38" rx="12" ry="9" fill="#a6dc5a"/>${net('M29 36q3-4 7-4', '#fff', 2.5)}</svg>`,
  `<svg viewBox="0 0 72 64" aria-hidden="true"><path d="M6 48Q36 36 66 48V58H6Z" fill="#a8652a"/>${net('M36 44V22', LA, 4)}<path d="M36 26C24 27 14 20 12 8C27 7 36 14 36 26Z" fill="${XANH}"/><path d="M36 26C36 13 45 6 60 8C58 20 48 27 36 26Z" fill="#8fd14a"/></svg>`,
  `<svg viewBox="0 0 72 64" aria-hidden="true"><path d="M6 50Q36 40 66 50V58H6Z" fill="#a8652a"/>${net('M36 46C36 30 30 22 38 6', LA, 4)}<path d="M35 34C24 36 14 30 12 20C24 18 34 24 35 34Z" fill="${XANH}"/><path d="M38 8C46 0 56 2 60 8C52 16 44 16 38 8Z" fill="#8fd14a"/><path d="M37 20C50 16 62 26 60 44C46 42 36 34 37 20Z" fill="${LA}"/><circle cx="44" cy="25" r="3.600" fill="#ffd84d"/><circle cx="49" cy="31" r="3.600" fill="#ffd84d"/><circle cx="54" cy="37" r="3.200" fill="#ffd84d"/></svg>`,
];
