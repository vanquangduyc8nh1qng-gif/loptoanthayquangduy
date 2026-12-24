/** Đọc chữ trong tệp Word (.docx) ngay trên trình duyệt: chữ thường, đánh số tự động, phân số và số mũ gõ bằng Equation. */
interface Nut { ten: string; tt: Record<string, string>; con: Nut[]; chu: string }

const giaiMa = (s: string) => s.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (_, m: string) => m[0] === '#' ? String.fromCodePoint(m[1].toLowerCase() === 'x' ? parseInt(m.slice(2), 16) : Number(m.slice(1))) : ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" } as Record<string, string>)[m.toLowerCase()]);
function docXml(s: string): Nut {
  const goc: Nut = { ten: '', tt: {}, con: [], chu: '' }, ngan = [goc];
  for (const m of s.matchAll(/<(\/?)([\w:.-]+)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g)) {
    const cha = ngan[ngan.length - 1];
    if (m[5] !== undefined) { cha.chu += giaiMa(m[5]); continue; }
    if (m[1]) { if (ngan.length > 1) ngan.pop(); continue; }
    const n: Nut = { ten: m[2], tt: {}, con: [], chu: '' };
    for (const a of m[3].matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) n.tt[a[1]] = giaiMa(a[2] ?? a[3]);
    cha.con.push(n); if (!m[4]) ngan.push(n);
  }
  return goc;
}
const tim = (n: Nut | undefined, ...duong: string[]): Nut | undefined => duong.reduce<Nut | undefined>((x, t) => x?.con.find((c) => c.ten === t), n);
const moi = (n: Nut, ten: string): Nut[] => n.con.flatMap((c) => [...(c.ten === ten ? [c] : []), ...moi(c, ten)]);

const TOI_DA = 20_000_000;
async function giaiNen(buf: ArrayBuffer): Promise<Map<string, () => Promise<string>>> {
  const v = new DataView(buf), b = new Uint8Array(buf), ra = new Map<string, () => Promise<string>>();
  let e = buf.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('Tệp này không phải Word .docx.');
  for (let i = v.getUint16(e + 10, true), o = v.getUint32(e + 16, true); i > 0; i--) {
    const kieu = v.getUint16(o + 10, true), dai = v.getUint32(o + 20, true), that = v.getUint32(o + 24, true), nT = v.getUint16(o + 28, true), dau = v.getUint32(o + 42, true);
    const ten = new TextDecoder().decode(b.subarray(o + 46, o + 46 + nT));
    ra.set(ten, async () => {
      if (that > TOI_DA) throw new Error('Tệp Word quá lớn.');
      const d = dau + 30 + v.getUint16(dau + 26, true) + v.getUint16(dau + 28, true), phan = b.slice(d, d + dai);
      if (kieu === 0) return new TextDecoder().decode(phan);
      if (kieu !== 8) throw new Error('Tệp Word nén theo kiểu lạ, hãy lưu lại bằng Word rồi thử lại.');
      const doc = new Blob([phan]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), giai = new TextDecoder(); let chu = '', tong = 0;
      for (;;) { // đếm dung lượng thật khi giải nén, không tin con số ghi trong tệp
        const { done, value } = await doc.read(); if (done) return chu + giai.decode();
        if ((tong += value.length) > TOI_DA) { void doc.cancel(); throw new Error('Tệp Word quá lớn.'); }
        chu += giai.decode(value, { stream: true });
      }
    });
    o += 46 + nT + v.getUint16(o + 30, true) + v.getUint16(o + 32, true);
  }
  return ra;
}
const ngoac = (s: string) => (/^(\d+(,\d+)?|[a-zA-Z])$/.test(s) ? s : `(${s})`);
/** Công thức Equation -> chữ thường mà bộ đọc đề hiểu. */
function congThuc(n: Nut): string {
  const con = (t: string) => { const x = n.con.find((c) => c.ten === t); return x ? congThuc(x).trim() : ''; };
  switch (n.ten) {
    case 'm:t': return n.chu;
    case 'm:f': return ` {${con('m:num')}/${con('m:den')}} `;
    case 'm:sSup': return `${con('m:e')}^${ngoac(con('m:sup'))}`;
    case 'm:sSub': return con('m:e') + con('m:sub');
    case 'm:rad': { const bac = con('m:deg'); return (/^\d+$/.test(bac) && bac !== '2' ? ' ' + bac.replace(/\d/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]) : bac && bac !== '2' ? ` ^${ngoac(bac)}` : '') + `√${ngoac(con('m:e'))}`; }
    case 'm:d': { const p = tim(n, 'm:dPr'), k = (t: string, md: string) => tim(p, t)?.tt['m:val'] ?? md; return k('m:begChr', '(') + n.con.filter((c) => c.ten === 'm:e').map(congThuc).join('; ') + k('m:endChr', ')'); }
    default: return /Pr$/.test(n.ten) ? '' : n.con.map(congThuc).join('');
  }
}
const chuSo = (kieu: string, i: number) => kieu === 'upperLetter' ? String.fromCharCode(64 + ((i - 1) % 26) + 1) : kieu === 'lowerLetter' ? String.fromCharCode(97 + ((i - 1) % 26)) : String(i);

/** Trả về nội dung dạng chữ. Đáp án được gạch chân hoặc tô đỏ thì thêm dấu * ở trước. */
export async function docxToText(buf: ArrayBuffer): Promise<string> {
  const tep = await giaiNen(buf), than = tep.get('word/document.xml');
  if (!than) throw new Error('Tệp này không phải Word .docx.');
  const goc = docXml(await than()), so = tep.has('word/numbering.xml') ? docXml(await tep.get('word/numbering.xml')!()) : undefined;
  const mau = new Map((so ? moi(so, 'w:abstractNum') : []).map((a) => [a.tt['w:abstractNumId'], a])), ds = new Map((so ? moi(so, 'w:num') : []).map((n) => [n.tt['w:numId'], mau.get(tim(n, 'w:abstractNumId')?.tt['w:val'] ?? '')]));
  const dem = new Map<string, number[]>();
  const nhan = (p: Nut) => { // "Câu 1." hoặc "A." do Word tự đánh số, không có trong phần chữ
    const pr = tim(p, 'w:pPr', 'w:numPr'), id = tim(pr, 'w:numId')?.tt['w:val'], bac = Number(tim(pr, 'w:ilvl')?.tt['w:val'] ?? 0), m = id ? ds.get(id) : undefined; if (!id || !m) return '';
    const cap = m.con.filter((c) => c.ten === 'w:lvl'), L = dem.get(id) ?? []; dem.set(id, L);
    const dau = (i: number) => Number(tim(cap[i], 'w:start')?.tt['w:val'] ?? 1); L[bac] = L[bac] === undefined ? dau(bac) : L[bac] + 1; L.length = bac + 1;
    if (tim(cap[bac], 'w:numFmt')?.tt['w:val'] === 'bullet') return '';
    return (tim(cap[bac], 'w:lvlText')?.tt['w:val'] ?? '').replace(/%(\d)/g, (_, k: string) => chuSo(tim(cap[Number(k) - 1], 'w:numFmt')?.tt['w:val'] ?? 'decimal', L[Number(k) - 1] ?? dau(Number(k) - 1))) + ' ';
  };
  const kieuChu = new Map((tep.has('word/styles.xml') ? moi(docXml(await tep.get('word/styles.xml')!()), 'w:style') : []).map((k) => [k.tt['w:styleId'], k]));
  const theoKieu = (id: string | undefined, ten: string, sau = 0): Nut | undefined => { const k = id && sau < 12 ? kieuChu.get(id) : undefined; return k && (tim(k, 'w:rPr', ten) ?? theoKieu(tim(k, 'w:basedOn')?.tt['w:val'], ten, sau + 1)); };
  const danhDau = (r: Nut, p: Nut) => { // gạch chân hoặc màu đỏ, đặt thẳng vào chữ hoặc qua kiểu chữ (Style)
    const pr = tim(r, 'w:rPr'), lay = (ten: string) => tim(pr, ten) ?? theoKieu(tim(pr, 'w:rStyle')?.tt['w:val'], ten) ?? theoKieu(tim(p, 'w:pPr', 'w:pStyle')?.tt['w:val'], ten), u = lay('w:u'), mau_ = lay('w:color')?.tt['w:val'] ?? ''; return !!u && u.tt['w:val'] !== 'none' || /^(f|e|d|c)[\da-f][0-4][\da-f][0-4][\da-f]$/i.test(mau_); };
  const doan = (p: Nut) => {
    const tuSo = nhan(p); let ra = tuSo, dangDau = false; const muc: { tu: number; den: number }[] = [];
    const di = (n: Nut) => {
      for (const c of n.con) {
        if (c.ten === 'm:oMath') { ra += congThuc(c); continue; }
        if (c.ten === 'w:del' || c.ten === 'w:pPr' || c.ten === 'mc:Fallback') continue;
        if (c.ten !== 'w:r') { di(c); continue; }
        const tu = ra.length, vt = tim(c, 'w:rPr', 'w:vertAlign')?.tt['w:val'];
        const chu = c.con.map((x) => x.ten === 'w:t' ? x.chu : x.ten === 'w:tab' ? '   ' : x.ten === 'w:br' || x.ten === 'w:cr' ? '\n' : x.ten === 'w:noBreakHyphen' ? '-' : '').join('');
        ra += vt === 'superscript' && chu.trim() ? `^${ngoac(chu.trim())}` : chu;
        if (danhDau(c, p) && chu.trim()) { if (dangDau) muc[muc.length - 1].den = ra.length; else muc.push({ tu, den: ra.length }); dangDau = true; } else if (chu.trim()) dangDau = false;
      }
    };
    di(p);
    // chỉ thêm dấu * khi phần được đánh dấu bắt đầu đúng ở chữ A, B, C, D của một lựa chọn
    const cho = [...ra.matchAll(/(^|\s)([A-D])\s*[.)]/g)].map((m) => m.index + m[1].length);
    const dich = cho.filter((i) => muc.some((k) => k.tu <= i && k.den > i) || (tuSo && i < tuSo.length && muc.some((k) => k.tu <= tuSo.length + 1)));
    return dich.reverse().reduce((s, i) => `${s.slice(0, i)}*${s.slice(i)}`, ra);
  };
  const ra: string[] = [], duyet = (n: Nut) => { for (const c of n.con) { if (c.ten === 'w:p') ra.push(doan(c)); else if (c.ten !== 'w:sectPr') duyet(c); } };
  duyet(goc);
  return ra.join('\n').replace(/[^\S\n]+\n/g, '\n').replace(/ {2,}(?=[{⁰¹²³⁴⁵⁶⁷⁸⁹])|(?<=\}) {2,}/g, ' ').trim();
}
