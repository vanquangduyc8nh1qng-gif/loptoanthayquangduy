import * as esbuild from 'esbuild';
import { CAU_LOP, canhLop, dau } from '../src/chung/hat-dau.js';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const doc = (f) => readFileSync(f, 'utf8').replace(/\r\n/g, '\n'), SINH = (n) => `// Tệp tự sinh bởi scripts/build.mjs từ ${n}, đừng sửa tay.\n`;
// Dùng chung với trò Đấu Trí: bộ đọc đề và máy ra đề chép từ bản trong trò, để hai nơi luôn giống nhau.
writeFileSync('src/chung/docDe.js', SINH('public/dau-tri/bode.js') + doc('public/dau-tri/bode.js').replace(/\nif \(typeof module[^\n]*\n?/, '\n') + 'export { docDe, chuanDe, DE_MAU, DE_MAX };\n');
const may = ['kho-them', 'kho-hk', 'cauhoi'].map((f) => doc(`public/dau-tri/${f}.js`).replace(/^'use strict';$/m, '').replace(/\nif \(typeof module[^\n]*\n?/, '\n')).join('\n').replace(/\(typeof (KHO_\w+) !== 'undefined' \? \1 : require\([^)]*\)\)/g, '$1');
if (/require\(|module\.exports/.test(may)) throw new Error('Máy ra đề của Đấu Trí đã đổi cách viết, hãy sửa lại chỗ chép trong scripts/build.mjs.');
writeFileSync('src/chung/mayRaDe.js', SINH('public/dau-tri/{kho-them,kho-hk,cauhoi}.js') + may + '\nexport { CHU_DE, CHUONG, HK, MAU, hocKy, raCau, taoDe };\n');
if (process.argv.includes('--chi-sinh')) process.exit();

const DAU = (ten, css) => `<!doctype html>\n<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="apple-touch-icon" href="/bieu-tuong.png">
<meta name="theme-color" content="#ffffff"><title>${ten} · Lớp Toán Thầy Quang Duy</title><style>${css}</style></head>`;
const dung = async (vao) => {
  const r = await esbuild.build({ entryPoints: [vao], bundle: true, minify: true, write: false, outdir: 'dist', format: 'iife', jsx: 'automatic', charset: 'utf8', external: ['/dau-tri/*'], loader: { '.woff2': 'dataurl', '.svg': 'text' }, define: { 'process.env.NODE_ENV': '"production"' } });
  const get = (ext) => r.outputFiles.find((f) => f.path.endsWith(ext)).text; return { css: get('.css'), js: get('.js').replace(/<\/script/gi, '<\\/script') };
};
const hs = await dung('src/hoc-sinh/main.tsx'), gv = await dung('src/giao-vien/main.tsx');
rmSync('dist', { recursive: true, force: true }); mkdirSync('dist', { recursive: true }); mkdirSync('.teacher-build', { recursive: true });
const trang = (ten, x) => `${DAU(ten, x.css)}\n<body><div id="root"><div class="cho">${dau('doc')}<p>Đang mở vở…</p></div></div><script>${x.js}</script></body></html>`;
writeFileSync('dist/index.html', trang('Toán lớp 3 đến lớp 9', hs)); writeFileSync('.teacher-build/index.html', trang('Góc giáo viên', gv));

// Trang báo sai địa chỉ: Vercel tự dùng tệp 404.html.
writeFileSync('dist/404.html', `${DAU('Không có trang này', hs.css)}\n<body class="cua"><div class="cho">${dau('dongvien')}<h1>Không có trang này</h1><p>Địa chỉ bị gõ nhầm, hoặc trang đã được đổi chỗ.</p><a class="button" href="/">Về trang chính</a></div></body></html>`);
// Ảnh và lời giới thiệu hiện ra khi gửi liên kết qua Zalo, Facebook.
const TRANG = 'https://loptoanthayquangduy.vercel.app', CHIA_SE = `<meta property="og:type" content="website"><meta property="og:url" content="${TRANG}/"><meta property="og:title" content="Lớp Toán Thầy Quang Duy"><meta property="og:description" content="Bài học, luyện tập và đề ôn Toán lớp 3 đến lớp 9."><meta property="og:image" content="${TRANG}/chia-se.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">`;
// Trang đăng nhập không chạy mã nào. Khung dang-nhap.html dùng chung cho đăng nhập, đăng ký, quên mật khẩu, nhập mã; nội dung ở server/hoc-sinh.js.
const cua = (lop, the, ve) => `<body class="cua lop-${lop}"><main class="login-shell"><div class="login-canh"><p class="login-brand">${doc('src/chung/logo.svg')}</p><p class="cau-lop">${CAU_LOP}</p>${canhLop(lop)}<div class="hang-dau">${[3, 4, 6, 8, 7].map((g) => `<span class="lop-${g}">${dau('chao', g)}</span>`).join('')}</div></div><div class="login-the"><div class="nhan-vo">${the}</div>${ve}</div></main></body></html>`;
writeFileSync('.teacher-build/dang-nhap.html', DAU('{{TIEUDE}}', hs.css).replace('</head>', `<meta name="robots" content="noindex">${CHIA_SE}</head>`) + cua(5, '{{THAN}}', '<a class="back" href="/giao-vien#/giao-vien">Góc giáo viên</a>'));
writeFileSync('.teacher-build/login.html', DAU('Đăng nhập giáo viên', hs.css) + cua(9, `<h1>Góc giáo viên</h1><p class="login-subtitle">Đăng nhập để giao đề, xem điểm và quản lý học sinh</p>
<section class="panel"><p class="note bad" role="alert">{{ERROR}}</p><form method="post" action="/api/teacher">
<label class="field" for="username">Tài khoản<input id="username" name="username" autocomplete="username" required maxlength="100" autocapitalize="none" spellcheck="false"></label>
<label class="field" for="password">Mật khẩu<input id="password" name="password" type="password" autocomplete="current-password" required maxlength="256"></label>
<button class="button" type="submit">Đăng nhập</button></form></section>`, '<a class="back" href="/">Về trang học sinh</a>'));
cpSync('public', 'dist', { recursive: true });
await esbuild.build({ entryPoints: ['server/de-domain.ts'], bundle: true, platform: 'node', format: 'esm', target: 'node22', outfile: '.teacher-build/de-domain.mjs', minify: true });
console.log(`Đã dựng: trang học sinh ${Math.round(trang('', hs).length / 1024)} KB, góc giáo viên ${Math.round(trang('', gv).length / 1024)} KB.`);
