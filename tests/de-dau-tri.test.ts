import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';
import { build } from 'esbuild';
import { DE_MAU, chuanDe, docDe } from '../src/chung/docDe.js';
import { docxToText } from '../src/chung/docx';
import { CHU_TOI_DA, DE_TOI_DA, congBo, congKhai, deChoEm, khoRong, luuDe, xoaDe, type KhoDe } from '../server/de-domain';

const ab = (b: Uint8Array) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
/** Gói zip không nén, đủ để thử bộ đọc Word. */
function zip(tep: Record<string, string>) {
  const E = new TextEncoder(), phan: Uint8Array[] = [], muc: Uint8Array[] = []; let o = 0;
  for (const [ten, nd] of Object.entries(tep)) {
    const t = E.encode(ten), d = E.encode(nd), h = new Uint8Array(30 + t.length), c = new Uint8Array(46 + t.length), hv = new DataView(h.buffer), cv = new DataView(c.buffer);
    hv.setUint32(0, 0x04034b50, true); hv.setUint16(26, t.length, true); h.set(t, 30);
    cv.setUint32(0, 0x02014b50, true); cv.setUint32(20, d.length, true); cv.setUint32(24, d.length, true); cv.setUint16(28, t.length, true); cv.setUint32(42, o, true); c.set(t, 46);
    phan.push(h, d); muc.push(c); o += h.length + d.length;
  }
  const cd = Buffer.concat(muc), e = new Uint8Array(22), ev = new DataView(e.buffer); ev.setUint32(0, 0x06054b50, true); ev.setUint16(10, muc.length, true); ev.setUint32(12, cd.length, true); ev.setUint32(16, o, true);
  return ab(Buffer.concat([...phan, cd, e]));
}
const than = (s: string) => `<w:document><w:body>${s}</w:body></w:document>`;
const chuyen = (k: KhoDe, x: unknown, id = 'aaaa1111') => { const r = luuDe(k, x, '2026-12-24T00:00:00Z', id); assert.equal(r.status, 200, 'error' in r ? r.error : ''); return (r as { kho: KhoDe }).kho; };

test('bộ đọc đề của trang giống hệt bộ đọc đề trong trò Đấu Trí', () => {
  const goc = readFileSync('public/dau-tri/bode.js', 'utf8').replace(/\r\n/g, '\n').split('\nif (typeof module')[0].trim();
  assert.ok(readFileSync('src/chung/docDe.js', 'utf8').includes(goc), 'chạy npm run build để chép lại');
  assert.equal(docDe(DE_MAU).cau.length, 3);
});

test('bộ đọc Word trong trò được dịch từ đúng src/chung/docx.ts', async () => {
  const { outputFiles } = await build({ entryPoints: ['src/chung/docx.ts'], bundle: true, minify: true, format: 'iife', globalName: 'DOCX', target: 'es2020', charset: 'utf8', write: false });
  assert.equal(readFileSync('public/dau-tri/docx.js', 'utf8').replace(/\r\n/g, '\n').replace(/^\/\/.*\n/, ''), outputFiles[0].text, 'chạy node cong-cu/dong-goi-web.cjs rồi chép lại gói');
});

test('tệp Word mẫu đọc ra đủ 4 câu, đúng đáp án', async () => {
  const r = docDe(await docxToText(ab(readFileSync('public/mau/de-mau.docx'))));
  assert.deepEqual([r.ten, r.loi, r.nhac], ['Đề mẫu ôn tập', [], []]);
  assert.deepEqual(r.cau.map((c) => [c.type, c.a, c.unit, c.kho]), [['pick', '729', '', 0], ['pick', '{3/4}', '', 0], ['fill', '25', 'cm²', 0], ['fill', '48', '', 1]]);
  assert.equal(r.cau[1].q, 'Tính {1/4} + {2/4}'); assert.match(r.cau[3].q, /x\^\{2\} − 1/);
});

test('Word tự đánh số, gạch chân đáp án, công thức, bảng, chữ đã xóa', async () => {
  const so = (id: number, bac: number) => `<w:pPr><w:numPr><w:ilvl w:val="${bac}"/><w:numId w:val="${id}"/></w:numPr></w:pPr>`;
  const r_ = (s: string, pr = '') => `<w:r><w:rPr>${pr}</w:rPr><w:t xml:space="preserve">${s}</w:t></w:r>`, U = '<w:u w:val="single"/>';
  const buf = zip({
    'word/numbering.xml': '<w:numbering><w:abstractNum w:abstractNumId="7"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="decimal"/><w:lvlText w:val="Câu %1."/></w:lvl><w:lvl w:ilvl="1"><w:start w:val="1"/><w:numFmt w:val="upperLetter"/><w:lvlText w:val="%2."/></w:lvl></w:abstractNum><w:num w:numId="3"><w:abstractNumId w:val="7"/></w:num></w:numbering>',
    'word/document.xml': than(`<w:p>${so(3, 0)}${r_('Tính ')}<m:oMath><m:rad><m:e><m:r><m:t>16</m:t></m:r></m:e></m:rad></m:oMath>${r_(' &amp; cộng 1')}</w:p><w:p>${so(3, 1)}${r_('4')}</w:p><w:p>${so(3, 1)}${r_('5', U)}</w:p><w:p>${so(3, 1)}${r_('17')}</w:p>`
      + `<w:p>${so(3, 0)}${r_('Số nào lớn nhất?')}</w:p><w:p>${r_('A. 1   ')}${r_('B', U)}${r_('. 9   C. 3   D. 4')}</w:p><w:tbl><w:tr><w:tc><w:p>${r_('Giải: 9 lớn nhất')}<w:del><w:r><w:t>bỏ</w:t></w:r></w:del></w:p></w:tc></w:tr></w:tbl>`),
  });
  const txt = await docxToText(buf), r = docDe(txt);
  assert.deepEqual(r.loi, [], txt); assert.equal(r.cau.length, 2);
  assert.deepEqual([r.cau[0].q, r.cau[0].a, r.cau[0].opts], ['Tính √[16] & cộng 1', '5', ['4', '5', '17']]);
  assert.deepEqual([r.cau[1].a, r.cau[1].opts, r.cau[1].sol], ['9', ['1', '9', '3', '4'], '9 lớn nhất']);
  await assert.rejects(docxToText(ab(new TextEncoder().encode('không phải word, chỉ là chữ thôi nhé'))), /không phải Word/);
});

test('Word: căn bậc ba, số mũ ở đơn vị, đáp án tô bằng kiểu chữ, tệp khai sai dung lượng', async () => {
  const r_ = (s: string, pr = '') => `<w:r><w:rPr>${pr}</w:rPr><w:t xml:space="preserve">${s}</w:t></w:r>`, p = (...x: string[]) => `<w:p>${x.join('')}</w:p>`;
  const can = (deg: string, e: string, pr = '') => `<m:oMath><m:rad><m:radPr>${pr}</m:radPr><m:deg>${deg && `<m:r><m:t>${deg}</m:t></m:r>`}</m:deg><m:e><m:r><m:t>${e}</m:t></m:r></m:e></m:rad></m:oMath>`;
  const tep = {
    'word/styles.xml': '<w:styles><w:style w:type="character" w:styleId="Do"><w:rPr><w:color w:val="FF0000"/></w:rPr></w:style><w:style w:type="character" w:styleId="DapAn"><w:basedOn w:val="Do"/></w:style></w:styles>',
    'word/document.xml': than(p(r_('Câu 1: Tính '), can('3', '64')) + p(r_('Đáp án: 4')) + p(r_('Câu 2: Tính '), can('', '9')) + p(r_('Đáp án: 3')) + p(r_('Câu 3: Diện tích?')) + p(r_('Đáp án: 25 cm'), r_('2', '<w:vertAlign w:val="superscript"/>'))
      + p(r_('Câu 4: Chọn')) + p(r_('A. 1')) + p(r_('B', '<w:rStyle w:val="DapAn"/>'), r_('. 2')) + p(r_('C. 3'))),
  };
  const r = docDe(await docxToText(zip(tep))); assert.deepEqual(r.loi, []);
  assert.deepEqual(r.cau.map((c) => [c.q, c.a, c.unit]), [['Tính ³√[64]', '4', ''], ['Tính √[9]', '3', ''], ['Diện tích?', '25', 'cm²'], ['Chọn', '2', '']]);
  // tệp nén ghi dung lượng 0 nhưng bung ra 30 MB
  const nen = deflateRawSync(Buffer.alloc(30_000_000, 32));
  const ten = Buffer.from('word/document.xml'), h = Buffer.alloc(30), c = Buffer.alloc(46), e = Buffer.alloc(22);
  h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(ten.length, 26); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(8, 10); c.writeUInt32LE(nen.length, 20); c.writeUInt16LE(ten.length, 28);
  e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(1, 10); e.writeUInt32LE(46 + ten.length, 12); e.writeUInt32LE(30 + ten.length + nen.length, 16);
  await assert.rejects(docxToText(ab(Buffer.concat([h, ten, nen, c, ten, e]))), /quá lớn/);
});

test('kho đề: đăng, sửa, xóa, chặn dữ liệu sai', () => {
  let k = chuyen(khoRong(), { lop: 8, tron: 1, giay: 40, txt: DE_MAU });
  assert.equal(k.ds.length, 1); assert.deepEqual([k.ds[0].lop, k.ds[0].de.cau.length, k.ds[0].de.giay, k.ds[0].de.tron], [8, 3, 40, 1]);
  const cong = congKhai(k); assert.ok(!JSON.stringify(cong).includes('"txt"')); assert.ok(chuanDe(cong.ds[0].de), 'trò đọc lại được đề');
  k = chuyen(k, { lop: 9, tron: 0, giay: 5, txt: DE_MAU.replace('Ôn tập phân số', 'Tên mới') }, 'bbbb2222'); assert.deepEqual(k.ds.map((d) => d.id), ['bbbb2222', 'aaaa1111']);
  k = chuyen(k, { id: 'aaaa1111', goc: '2026-12-24T00:00:00Z', lop: 6, tron: 0, giay: 30, txt: DE_MAU }, 'cccc3333'); assert.deepEqual(k.ds.map((d) => [d.id, d.lop]), [['bbbb2222', 9], ['aaaa1111', 6]]);
  const sai = (x: unknown) => luuDe(k, x, '', 'x').status;
  assert.deepEqual([sai(null), sai({ lop: 2, txt: DE_MAU }), sai({ lop: 5, txt: ' ' }), sai({ lop: 5, txt: 'chữ linh tinh' }), sai({ lop: 5, txt: 'a'.repeat(CHU_TOI_DA + 1) }), sai({ id: 'khong-co', lop: 5, txt: DE_MAU })], [400, 400, 400, 400, 413, 404]);
  assert.equal(luuDe(k, { id: 'aaaa1111', goc: '2026-12-23T00:00:00Z', lop: 5, txt: DE_MAU }, '', 'x').status, 409, 'máy khác vừa sửa thì không đè'); assert.equal(sai({ id: 'aaaa1111', lop: 5, txt: DE_MAU }), 409);
  const day: KhoDe = { schema: 1, ds: Array.from({ length: DE_TOI_DA }, (_, i) => ({ ...k.ds[0], id: `d${i}` })) }; assert.equal(luuDe(day, { lop: 5, txt: DE_MAU }, '', 'x').status, 400); assert.equal(luuDe(day, { id: 'd3', goc: k.ds[0].luc, lop: 5, txt: DE_MAU }, '', 'x').status, 200);
  // đề kiểm tra: đáp án và lời giải không có trong dữ liệu gửi học sinh, trò Đấu Trí cũng không nhận đề đó
  const txt = 'Tên: Kín\nCâu 1: Chọn\nA. 111\n*B. 222\nGiải: vì 777\n\nCâu 2: Điền\nĐáp án: 333 cm\nGiải: 888', kin = chuyen(khoRong(), { lop: 5, tron: 0, giay: 30, txt, mo: false }, 'kin1'), gui = JSON.stringify(deChoEm(kin)); assert.ok(!/333|777|888/.test(gui), gui); assert.deepEqual(deChoEm(kin).ds[0].de.cau, [{ type: 'pick', q: 'Chọn', a: '', opts: ['111', '222'], unit: '', sol: '' }, { type: 'fill', q: 'Điền', a: '', opts: [], unit: 'cm', sol: '' }]); assert.equal(congKhai(kin).ds.length, 0);
  const mo = (congBo(kin, 'kin1', kin.ds[0].luc) as { kho: KhoDe }).kho; assert.deepEqual([mo.ds[0].mo, mo.ds[0].ban, congKhai(mo).ds.length, deChoEm(mo).ds[0].de.cau[1].a], [true, 'kin1', 1, '333']); assert.equal(congBo(kin, 'x', '').status, 404); assert.equal(congBo(kin, 'kin1', 'giờ cũ').status, 409, 'không công bố nhầm bản thầy chưa thấy');
  const lai = { id: 'kin1', goc: mo.ds[0].luc, lop: 5, tron: 0, giay: 30, txt, mo: false }; assert.equal(luuDe(mo, lai, '', 'x').status, 409, 'tab cũ không lặng lẽ khóa lại đề đã công bố'); assert.equal(chuyen(mo, { ...lai, moLai: true }).ds[0].mo, false);
  const { mo: _m, ...cuKy } = kin.ds[0]; assert.equal(congKhai({ schema: 1, ds: [cuKy as (typeof kin.ds)[0]] }).ds.length, 0, 'đề không rõ cờ thì coi như chưa công bố');
  // mã bản đề là số ngẫu nhiên, chỉ đổi khi câu hỏi hay đáp án đổi; sửa đề mà không nói gì thì giữ nguyên cờ
  const luc = kin.ds[0].luc, s1 = chuyen(kin, { id: 'kin1', goc: luc, lop: 5, tron: 0, giay: 30, txt: txt.replace('Kín', 'Tên khác').replace('888', '999') }, 'ma2'); assert.deepEqual([s1.ds[0].ban, s1.ds[0].mo], ['kin1', false]); const s2 = chuyen(kin, { id: 'kin1', goc: luc, lop: 5, tron: 0, giay: 30, txt: txt.replace('333', '334') }, 'ma2'); assert.deepEqual([s2.ds[0].ban, s2.ds[0].id], ['ma2', 'kin1']);
  assert.equal(xoaDe(k, 'khong-co').status, 404); const x = xoaDe(k, 'aaaa1111'); assert.equal(x.status, 200); assert.deepEqual((x as { kho: KhoDe }).kho.ds.map((d) => d.id), ['bbbb2222']);
});
