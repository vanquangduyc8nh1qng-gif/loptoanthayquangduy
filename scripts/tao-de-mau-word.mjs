// Tạo public/mau/de-mau.docx: tệp Word mẫu để giáo viên gõ đề theo. Chạy: node scripts/tao-de-mau-word.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { crc32, deflateRawSync } from 'node:zlib';

const x = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const r = (s, pr = '') => `<w:r>${pr ? `<w:rPr>${pr}</w:rPr>` : ''}<w:t xml:space="preserve">${x(s)}</w:t></w:r>`;
const p = (...con) => `<w:p>${con.join('')}</w:p>`, dam = '<w:b/>', dung = '<w:b/><w:color w:val="FF0000"/><w:u w:val="single"/>', xam = '<w:i/><w:color w:val="666666"/>';
const ps = (a, b) => `<m:oMath><m:f><m:num><m:r><m:t>${a}</m:t></m:r></m:num><m:den><m:r><m:t>${b}</m:t></m:r></m:den></m:f></m:oMath>`;
const cau = (n, ...de) => p(r(`Câu ${n}: `, dam), ...de), chon = (k, dapAn, ...nd) => p(r(`${k}. `, dapAn ? dung : ''), ...nd);
const than = [
  p(r('Tên: Đề mẫu ôn tập', '<w:b/><w:sz w:val="32"/>')),
  cau(1, r('Số nào chia hết cho 9?')), chon('A', 0, r('123')), chon('B', 0, r('235')), chon('C', 1, r('729')), chon('D', 0, r('401')), p(r('Giải: 7 + 2 + 9 = 18, chia hết cho 9.')),
  cau(2, r('Tính '), ps(1, 4), r(' + '), ps(2, 4)), chon('A', 0, ps(3, 8)), chon('B', 1, ps(3, 4)), chon('C', 0, ps(2, 4)), chon('D', 0, ps(1, 4)), p(r('Giải: Cùng mẫu số thì cộng hai tử số.')),
  cau(3, r('Một hình vuông có cạnh 5 cm. Diện tích là bao nhiêu?')), p(r('Đáp án: 25 cm²')), p(r('Giải: 5 × 5 = 25')),
  cau('4 (khó)', r('Giá trị của x'), r('2', '<w:vertAlign w:val="superscript"/>'), r(' − 1 khi x = 7 là bao nhiêu?')), p(r('Đáp án: 48')), p(r('Giải: 7 × 7 − 1 = 48')),
];
const M = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'http://schemas.openxmlformats.org';
const tep = {
  '[Content_Types].xml': `${M}<Types xmlns="${NS}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`,
  '_rels/.rels': `${M}<Relationships xmlns="${NS}/package/2006/relationships"><Relationship Id="rId1" Type="${NS}/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`,
  'word/document.xml': `${M}<w:document xmlns:w="${NS}/wordprocessingml/2006/main" xmlns:m="${NS}/officeDocument/2006/math"><w:body>${than.join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`,
};
const phan = [], muc = []; let o = 0;
for (const [ten, nd] of Object.entries(tep)) {
  const t = Buffer.from(ten), d = Buffer.from(nd), z = deflateRawSync(d), h = Buffer.alloc(30), c = Buffer.alloc(46);
  h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(8, 8); h.writeUInt16LE(0x21, 12); h.writeUInt32LE(crc32(d), 14); h.writeUInt32LE(z.length, 18); h.writeUInt32LE(d.length, 22); h.writeUInt16LE(t.length, 26);
  c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); h.copy(c, 6, 4, 30); c.writeUInt32LE(o, 42); phan.push(h, t, z); muc.push(c, t); o += 30 + t.length + z.length;
}
const cd = Buffer.concat(muc), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(3, 8); e.writeUInt16LE(3, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(o, 16);
mkdirSync('public/mau', { recursive: true }); writeFileSync('public/mau/de-mau.docx', Buffer.concat([...phan, cd, e])); console.log('Đã tạo public/mau/de-mau.docx');
