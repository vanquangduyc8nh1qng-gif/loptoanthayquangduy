import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup as ve } from 'react-dom/server';
import { Toan } from '../src/chung/toan';
import { Hinh } from '../src/chung/hinh';
import { cham, dungCau, giongDe, khoaCau, laSo } from '../src/chung/cham';
import { CHU_DE, HK } from '../src/chung/mayRaDe.js';
import { BAI, CAU_THI, kyCua, luotLuyen, luotSua, luotThay, luotThi, thuTu } from '../src/hoc-sinh/du-lieu';
import { chuanSo, ghiDapAn, catBai, ghiKetQua, ghiSo, laySo, luotDo, luotHien, moLuot, moSo, nopBai } from '../src/hoc-sinh/so';

const LOP = [3, 4, 5, 6, 7, 8, 9], g = (a: number, b: number): number => (b ? g(b, a % b) : Math.abs(a));
/** Phân số tối giản viết theo ký hiệu của trang. */
const ps = (t: number, m: number) => { const u = g(t, m); t /= u; m /= u; return `${t < 0 ? '−' : ''}{${Math.abs(t)}/${m}}`; };
const dem = (n: number, f: (i: number) => boolean) => Array.from({ length: n }, (_, i) => i + 1).filter(f).length;
/** Số nhỏ nhất hoặc duy nhất thỏa điều kiện, thử lần lượt: tính lại ví dụ mẫu mà không theo cách giải viết trong bài. */
const tim = (f: (x: number) => boolean, tu = 0, den = 5000) => { for (let x = tu; x <= den; x++) if (f(x)) return x; return NaN; };

// Đáp số của 64 ví dụ mẫu, tính lại từ số liệu trong đề. Đổi đề thì phải đổi cả ở đây.
const DAP: Record<number, (string | number)[]> = {
  3: [tim((x) => x * 8 >= 50), 456 + 124 - 245, 4 * tim((d) => 2 * (d + 4) === 24), 7 * tim((x) => 5 * x === 40), 6300 - 2000, 50000 - 3 * 4000, tim((x) => 12 + 9 + x === 32), 8 * 24 + 8 * 29, Math.round(92573 / 1000) * 1000],
  4: [13 * 42 + 13 * 58, ps(4 * 12 + 2 * 6, 72), (() => { const r = tim((x) => 2 * (x + x + 6) === 60); return r * (r + 6); })(), `con ${tim((c) => c + c + 22 === 36)} tuổi, mẹ ${tim((m) => m + m - 22 === 36)} tuổi`, tim((t) => t * 100 === 16 * 25), tim((x) => 19 + 12 + 16 + 19 + x === 100), ps(15 - 3 - 5, 15), 1547 + 6981 + 1453, 2 * 49 + 2 * 43],
  5: [tim((x) => x * 2 === 64), 300 * 0.75, 6 * 12 / 2 + 4 * 12 / 2, tim((t) => 50 * t + 15 * t === 260), tim((x) => x * 6 === (40 - x) * 4), tim((c) => 6 * c * c === 150) ** 3, 60 - 6 - 30, ps(16 * 7 + 16 * 1, 88), 900 * 100 / 10000],
  6: [9 + 35 - 10, tim((x) => x % 12 === 0 && x % 18 === 0, 1), tim((x) => x * 5 === 15 * 7), `x = −${tim((x) => 29 + 7 * x === 64)}`, [0, 1, 2, 3, 4, 5].reduce((n, i) => n + i, 0), tim((x) => x * 0.8 === 320000, 300000, 500000), ps(30 - 7, 30), 8 * 37 - 8 * 12 - 8 * 10, (900 / 50) * (400 / 50)],
  7: [`x = ${ps(5 - 14, 35)}`, tim((d) => 7 * d === 6 * 14), tim((b) => 45 + b === 80), '4x + 10', 'x = 15 hoặc x = 5', 'x^{2} + 3x − 4', ps(dem(6, (i) => i > 4), 6), tim((c) => 80 + 30 + c === 180), [7, 20].filter((b) => b + b > 7 + 20 - b).map((b) => 27 + b)[0]],
  8: [(() => { const x = tim((a) => a * (11 - a) === 18); return x * x + (11 - x) ** 2; })(), tim((s) => s / 30 + s / 45 === 10), tim((x) => x * x + 12 * 12 === 400), `x = −${tim((x) => -5 * x + 2 === -2 * x - 7)}`, '{6/x(x + 6)}', tim((x) => x * 5 === 20 * 4), tim((x) => 10 * 3 === 2 * (10 + x)), 23 ** 2 - 9 ** 2, tim((x) => 12 * x === 15 * 16), `${tim((p) => 100 * (100 + p) === 120 * 100)}%`],
  9: ['7√[5]', 1 + 25, tim((x) => tim((y) => 2 * x + 3 * y === 33 && 3 * x + 2 * y === 27, 0, 40) >= 0, 0, 40), 2 * tim((x) => x * x + 36 === 100), Math.max(...Array.from({ length: 10 }, (_, x) => x).filter((x) => 20 + 25 * x <= 105)), `${15 * tim((l) => l * l === 225 + 400)}π`, ps(dem(36, (i) => Math.ceil(i / 6) + ((i - 1) % 6) + 1 === 8), 36), `a = −${tim((a) => a * 16 === 80)}`, `${4 * 6 ** 3 / 3}π`],
};
const gon = (s: string) => s.replace(/(\d) (?=\d{3}(\D|$))/g, '$1');

test('64 bài, mỗi lớp 9 bài, lớp 8 có 10 bài, đúng thứ tự máy ra đề; ví dụ mẫu tính lại đều khớp', () => {
  for (const l of LOP) {
    const so = l === 8 ? 10 : 9; assert.deepEqual([BAI[l].length, CHU_DE[l].length, HK[l].length, DAP[l].length], [so, so, so, so]);
    BAI[l].forEach((b, t) => {
      const cuoi = gon(b.vd.giai.at(-1)!.replace(/\*\*/g, '').replace(/^[^:]+: /, '')), d = gon(String(DAP[l][t]));
      assert.ok(cuoi === `${d}.` || cuoi === `${d}°.` || cuoi.startsWith(`${d} `), `Lớp ${l}, ${b.ten}: bài viết "${cuoi}", tính lại được "${d}"`);
      assert.ok(b.nho.length >= 3 && b.vd.de && b.vd.giai.length >= 2, b.ten);
    });
    assert.deepEqual([...thuTu(l)].sort((a, b) => a - b), Array.from({ length: so }, (_, i) => i)); assert.ok([1, 2].every((k) => BAI[l].some((_, t) => kyCua(l, t) === k)), `lớp ${l} có bài cho cả hai học kỳ`);
  }
});

test('mọi phép tính chỉ có số trong bài học đều đúng', () => {
  let n = 0; const tinh = (s: string): number | null => {
    const x = gon(s).trim().replace(/\((?:quyển|bút|bạn|đồng|nghìn đồng|kg|g|cm|cm²|cm³|m|m²|km|giờ|tuổi|tạ|ha|phần)\)$/, '').replace(/\{(-?[\d.,]+)\/(-?[\d.,]+)\}/g, '($1/$2)').replace(/√\[(\d+)\]/g, 'Math.sqrt($1)').replace(/\^\{(\d+)\}/g, '**$1').replace(/−/g, '-').replace(/[×·]/g, '*').replace(/:/g, '/').replace(/,/g, '.').trim();
    if (!/\d/.test(x) || !/^(?:Math\.sqrt|[\d.\s+*/()-])+$/.test(x) || /\d\s+\d/.test(x)) return null; try { return Number(Function(`return (${x})`)()); } catch { return null; }
  };
  for (const l of LOP) for (const b of BAI[l]) for (const c of [...b.nho, ...b.vd.giai, b.meo ?? '']) {
    for (const cau of c.replace(/\*\*/g, '').split(/;|\.(?:\s|$)| nên | và |, tức là |(?<=\S): /)) {
      const ve2 = cau.split(' = '); for (let i = 1; i < ve2.length; i++) { const a = tinh(ve2[i - 1]), z = tinh(ve2[i]); if (a === null || z === null) continue; n++; assert.ok(Math.abs(a - z) < 1e-9, `Lớp ${l}, ${b.ten}: ${ve2[i - 1]} = ${ve2[i]}`); }
    }
  }
  assert.ok(n > 90, `chỉ kiểm được ${n} phép tính`);
});

test('ký hiệu toán hiện ra đủ, không sót dấu ngoặc nhọn hay dấu sao; hình có đủ', () => {
  const xem = (s: string, o: string) => { const r = ve(h(Toan, { s })).replace(/<[^>]+>/g, ''); assert.ok(!/[{}[\]]|\*\*|\^/.test(r.replace(/\[ \]|\{ \}|\[[^\]]*\([^\]]*\]/g, '')), `${o}: ${r}`); };
  for (const l of LOP) for (const b of BAI[l]) { for (const s of [...b.nho, b.vd.de, ...b.vd.giai, b.meo ?? '']) xem(s, `lớp ${l}, ${b.ten}`); if (b.hinh) assert.match(ve(h(Hinh, { id: b.hinh })), /<svg/, b.hinh); }
});

test('bài luyện và đề học kỳ: đủ câu, có đáp án đúng, không lẫn học kỳ', () => {
  for (const l of LOP) {
    for (let t = 0; t < BAI[l].length; t++) for (let k = 0; k < 3; k++) {
      const x = luotLuyen(l, t, k); assert.equal(x.cau.length, 10); assert.equal(x.tl.length, 10);
      for (const c of x.cau) { assert.ok(c.type === 'fill' ? c.a !== '' && dungCau(c, c.a) : c.opts!.includes(c.a) && new Set(c.opts).size === c.opts!.length, c.q); assert.ok(!dungCau(c, null) && !dungCau(c, '')); }
      assert.ok(new Set(x.cau.map(khoaCau)).size >= 5, `lớp ${l} bài ${t} mức ${k} lặp quá nhiều`);
    }
    for (const hk of [1, 2] as const) { const x = luotThi(l, hk); assert.equal(x.cau.length, CAU_THI); assert.ok(x.cau.every((c) => c.type === 'pick' && c.opts!.length === 4)); assert.ok(new Set(x.cau.map(khoaCau)).size >= 18, `đề lớp ${l} kỳ ${hk}`); }
  }
});

test('chấm điểm: thang 10, câu bỏ trống là sai, số gõ kiểu Việt Nam', () => {
  const c = (a: string) => ({ type: 'fill' as const, q: '', a });
  for (const [a, v, d] of [['1000', '1 000', true], ['1000', '1.000', true], ['1.125', '1,125', true], ['1.125', '1.125', true], ['0.125', '0.125', true], ['-5', '−5', true], ['-5', '5', false], ['12', 'abc', false], ['0', ' ', false], ['1000', '1.00', false], ['0.75', '0,750', true], ['0.75', '0,75000000000000001', false], ['0.75', '3/4', false], ['−7', '-7', true], ['0', '-0', true], ['3,5', '3.5', true], ['5', '+05', true], ['5', '.', false]] as const) assert.equal(dungCau(c(a), v), d, `${a} | ${v}`);
  assert.deepEqual(cham([c('1'), c('2'), c('3')], ['1', null, '4']), { tong: 3, dung: 1, sai: [2, 3], diem: 3.3 });
  assert.deepEqual(['12', ' 0,5', '-3', '1.000', '3/4', 'x', '', ',', '1,2,3'].map(laSo), [true, true, true, true, false, false, false, false, false]);
  const d = [c('1'), { type: 'pick' as const, q: 'a', a: 'x', opts: ['x', 'y'], sol: 's' }]; assert.ok(giongDe(d, [d[0], { ...d[1], sol: 'khác' }])); assert.ok(!giongDe(d, [d[0], { ...d[1], a: 'y' }])); assert.ok(!giongDe(d, [d[0]]));
});

test('sổ điểm: sổ hỏng vẫn mở được, hai tab không đè nhau, câu trùng đề khác lựa chọn không lẫn', () => {
  for (const x of [null, 1, [], {}, { ls: [], sai: [], cao: null }, { ls: 'a', sai: [{ c: {} }], do: { cau: [] }, cho: [1], gan: 5, lop: '5' }, { lop: 10 }, { do: [{ ...luotSua([{ type: 'fill', q: 'a', a: '1' }], 5), tl: [1] }, { ...luotSua([{ type: 'fill', q: 'a', a: '1' }], 5), lop: 12 }, null] }]) assert.deepEqual(chuanSo(x), { lop: 0, cao: {}, ls: [], sai: [], do: [], gan: '', cho: [], nop: [] });
  const may = new Map<string, string>(); (globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => may.get(k) ?? null, setItem: (k: string, v: string) => { may.set(k, v); } }; const K = 'lop-toan:so:an'; moSo('an');
  const c = (o: string[], a: string) => ({ type: 'pick' as const, q: 'Số nào lớn nhất?', a, opts: o }), c1 = c(['1', '2'], '2'), c2 = c(['3', '4'], '4');
  const l1 = luotSua([c1], 5); moLuot(l1); ghiDapAn(l1, 0, '1'); assert.deepEqual(laySo().do[0].tl, ['1']); ghiKetQua({ ...l1, tl: ['1'] }); assert.equal(laySo().sai.length, 1); assert.equal(laySo().do.length, 0);
  ghiKetQua({ ...l1, tl: ['2'] }); assert.equal(laySo().ls.length, 1, 'tab khác chấm lại cùng lượt thì không ghi điểm hai lần');
  const l2 = { ...luotSua([c2], 5), bat: l1.bat + 1 }; moLuot(l2); ghiKetQua({ ...l2, tl: ['4'] }); assert.equal(laySo().sai.length, 1, 'làm đúng câu khác cùng đề thì câu sai vẫn còn');
  const kia = JSON.parse(may.get(K)!); kia.cao['5.0.0'] = 9; may.set(K, JSON.stringify(kia)); ghiSo({ lop: 7 }); assert.equal(laySo().cao['5.0.0'], 9, 'giữ điểm tab kia vừa ghi');
  const l3 = { ...luotSua([c1], 5), bat: l1.bat + 2 }, l4 = { ...luotThi(5, 1), bat: l1.bat + 3 }; moLuot(l3); may.set(K, JSON.stringify({ ...laySo(), do: [l4, ...laySo().do] })); ghiDapAn(l3, 0, '2'); assert.deepEqual(laySo().do.map((x) => [x.bat, x.tl[0]]), [[l4.bat, null], [l3.bat, '2']], 'hai tab làm hai bài thì còn cả hai'); assert.equal(luotHien(null)!.bat, l3.bat, 'tải lại trang về đúng bài của tab này'); assert.equal(luotDo({ ...luotSua([c2], 5) })!.bat, l3.bat); ghiKetQua({ ...l3, tl: ['2'] }); assert.equal(laySo().do[0].bat, l4.bat); assert.equal(luotHien(l3)!.bat, l3.bat); const l5 = { ...l4, bat: l1.bat + 4 }; moLuot(l5); ghiDapAn(l4, 0, 'x'); assert.equal(laySo().do.find((x) => x.bat === l4.bat)!.tl[0], 'x', 'mở lại cùng bài ở tab khác không làm mất tab này'); for (let i = 5; i < 12; i++) moLuot({ ...l5, bat: l1.bat + i }); assert.ok(laySo().do.some((x) => x.bat === l4.bat), 'lượt đang làm không bị lượt trống đẩy ra'); assert.ok(laySo().do.length <= 6); moLuot(l5, laySo().do.find((x) => x.bat === l4.bat)); assert.ok(!laySo().do.some((x) => x.bat === l4.bat)); for (const x of [...laySo().do]) ghiKetQua(x);
  const d = { ...luotThay({ id: 'de1', lop: 5, luc: '', mo: false, ban: 'b1', de: { ten: 'T', cau: [{ ...c1, a: '', unit: '', sol: '', kho: 0 }] } }), bat: l1.bat + 15 }; const truoc = [laySo().ls.length, laySo().sai.length]; moLuot(d); catBai({ ...d, tl: ['2'] }, true); catBai({ ...d, tl: ['2'] }, true); assert.deepEqual(laySo().cho.map((x) => [x.de, x.ban, x.lop, x.tl]), [['de1', 'b1', 5, ['2']]], 'bài chưa nộp được phải còn trên máy'); assert.deepEqual([laySo().ls.length, laySo().sai.length], truoc, 'máy không biết đáp án nên không tự ghi điểm hay câu sai'); moSo('binh'); assert.equal(laySo().cho.length, 0); moSo('an'); assert.equal(laySo().cho.length, 1);
  const h = { ...luotSua([c1, c2], 5), bat: l1.bat + 20 }; moLuot(h); const dia = JSON.parse(may.get(K)!); dia.do[0].tl[0] = '1'; may.set(K, JSON.stringify(dia)); ghiDapAn(h, 1, '4'); assert.deepEqual(laySo().do[0].tl, ['1', '4'], 'đáp án hai tab gộp lại');
  for (let i = 0; i < 25; i++) catBai({ ...d, bat: l1.bat + 100 + i, tl: ['1'] }, true); assert.equal(laySo().cho.length, 26, 'không bỏ rơi bài chờ nộp nào');
  const ghi = localStorage.setItem; localStorage.setItem = () => { throw Error('đầy'); }; catBai({ ...d, bat: l1.bat + 200, tl: ['2'] }, true); ghiSo({ lop: 6 }); assert.equal(laySo().cho.length, 27, 'bộ nhớ đầy thì bài chờ vẫn còn trong trang'); localStorage.setItem = ghi; ghiSo({ lop: 7 }); assert.equal(JSON.parse(may.get(K)!).cho.length, 27, 'có chỗ lại thì ghi xuống máy');
});

test('nộp bài: máy chủ nhận thì ghi điểm một lần, mất mạng thì giữ bài, bị từ chối thì bỏ', async () => {
  const may = new Map<string, string>(), g = globalThis as { localStorage?: unknown; fetch: unknown }, that = g.fetch; g.localStorage = { getItem: (k: string) => may.get(k) ?? null, setItem: (k: string, v: string) => { may.set(k, v); } }; moSo('nop');
  const cau = [{ type: 'fill' as const, q: '1+1', a: '', opts: [], unit: '', sol: '', kho: 0 }], l = luotThay({ id: 'de1', lop: 5, luc: '', mo: false, ban: 'b1', de: { ten: 'T', cau } }, 2); catBai({ ...l, tl: ['3'] }, true); const c = laySo().cho[0]; let tra: unknown, ma = 200, goi: Record<string, unknown> = {};
  g.fetch = async (_: string, x: { body: string }) => { goi = JSON.parse(x.body); if (!ma) throw Error('mất mạng'); return { ok: ma === 200, status: ma, json: async () => tra }; };
  ma = 0; assert.deepEqual([(await nopBai(c, 'nop')).con, laySo().cho.length], [true, 1]); ma = 503; tra = { error: 'bận' }; assert.deepEqual([(await nopBai(c, 'nop')).con, laySo().cho.length], [true, 1]);
  ma = 200; tra = { moi: true, bai: { de: 'de1', hs: 'nop', ten: 'An', lop: 5, dung: 0, tong: 1, diem: 0, sai: [1], luc: '2026-12-24T00:00:00Z', ban: 'b1', bat: l.bat } }; const r = await nopBai(c, 'nop'); assert.deepEqual([r.ok, r.moi, r.bai?.sai, goi.lan, goi.hs], [true, true, [1], 2, 'nop']); await nopBai(c, 'nop'); assert.deepEqual([laySo().cho.length, laySo().ls.map((x) => [x.bat, x.diem]), laySo().nop.map((x) => [x.de, x.lan])], [0, [[l.bat, 0]], [['de1', 2]]]); assert.equal(chuanSo(JSON.parse(may.get('lop-toan:so:nop')!)).nop.length, 1);
  catBai({ ...l, bat: l.bat + 1, tl: ['2'] }, true); ma = 410; tra = { error: 'đã công bố' }; assert.deepEqual([(await nopBai(laySo().cho[0], 'nop')).con, laySo().cho.length], [false, 0]); g.fetch = that;
});
