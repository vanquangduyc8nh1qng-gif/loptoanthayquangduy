import * as esbuild from 'esbuild';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Bộ đọc đề dùng chung với trò Đấu Trí: chép từ bản trong trò để hai nơi luôn hiểu đề giống nhau.
writeFileSync('src/core/dauTriDe.js', '// Tệp tự sinh bởi scripts/build.mjs từ public/dau-tri/bode.js, đừng sửa tay.\n' + readFileSync('public/dau-tri/bode.js', 'utf8').replace(/\r\n/g, '\n').replace(/\nif \(typeof module[^\n]*\n?/, '\n') + 'export { docDe, chuanDe, DE_MAU, DE_MAX };\n');
for (const teacher of [false, true]) {
  const result = await esbuild.build({
    entryPoints: ['src/app/main.tsx'], bundle: true, minify: true, write: false, outdir: 'dist',
    format: 'iife', jsx: 'automatic', charset: 'utf8', loader: { '.woff2': 'dataurl' }, external: ['/dau-tri/*'],
    define: { 'process.env.NODE_ENV': '"production"', __TEACHER_APP__: String(teacher) },
    plugins: teacher ? [] : [{ name: 'exclude-teacher-pages', setup(build) {
      build.onResolve({ filter: /^\.\/teacher-router$/ }, () => ({ path: resolve('src/pages/teacher-redirect.tsx') }));
    } }],
    metafile: true,
  });
  if (!teacher && Object.keys(result.metafile.inputs).some((p) => /teacher-(?!redirect)/.test(p) || /\/teacher\.tsx$/.test(p))) {
    throw new Error('Teacher code must not be included in the public build.');
  }
  const get = (ext) => result.outputFiles.find((f) => f.path.endsWith(ext)).text;
  const js = get('.js').replace(/<\/script/gi, '<\\/script');
  const dir = teacher ? '.teacher-build' : 'dist';
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/index.html`, `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" type="image/svg+xml" href="/favicon.svg">
<title>Lớp Toán Thầy Quang Duy${teacher ? ' · Giáo viên' : ''}</title><meta name="description" content="Lớp Toán Thầy Quang Duy dành cho học sinh lớp 3 đến lớp 9: học theo bài, luyện tập và khám phá Toán qua trò chơi."><style>${get('.css')}</style></head>
<body><div id="root"></div><script>${js}</script></body></html>`);
  if (teacher) writeFileSync(`${dir}/login.html`, `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" type="image/svg+xml" href="/favicon.svg">
<title>Đăng nhập giáo viên · Lớp Toán Thầy Quang Duy</title><style>${get('.css')}
.login-shell{max-width:480px;min-height:calc(100vh - 64px);display:flex;flex-direction:column;justify-content:center;margin:auto;padding:32px 20px}
.login-shell h1{font-size:32px;margin:16px 0}.login-shell .button{width:100%;border:0;margin:12px 0 0;background:var(--blue);color:white;box-shadow:none;font-size:16px;padding:14px;font-weight:600}
.login-shell .panel{padding:28px}.login-shell input{min-height:48px}.login-shell .field{gap:8px;margin:20px 0}.login-brand{color:var(--ink);text-decoration:none;font-weight:600}
.login-subtitle{color:var(--muted);margin:0 0 24px}.login-shell .back{margin-top:20px}.login-shell .note:empty{display:none}
</style></head><body><main class="login-shell"><a class="login-brand" href="/">Lớp Toán Thầy Quang Duy</a>
<h1>Góc giáo viên</h1><p class="login-subtitle">Đăng nhập để quản lý bài học và ngân hàng câu hỏi</p>
<section class="panel"><p class="note bad" role="alert">{{ERROR}}</p><form method="post" action="/api/teacher">
<label class="field" for="username">Tài khoản<input id="username" name="username" autocomplete="username" required maxlength="100" autocapitalize="none" spellcheck="false"></label>
<label class="field" for="password">Mật khẩu<input id="password" name="password" type="password" autocomplete="current-password" required maxlength="256"></label>
<button class="button" type="submit">Đăng nhập</button></form></section><a class="back" href="/">← Về trang học sinh</a></main></body></html>`);
  if (teacher) writeFileSync(`${dir}/dang-nhap.html`, readFileSync(`${dir}/login.html`, 'utf8') // trang đăng nhập của học sinh, cùng kiểu với trang của giáo viên
    .replace(/<title>.*?<\/title>/, '<title>Đăng nhập · Lớp Toán Thầy Quang Duy</title><meta name="robots" content="noindex">')
    .replace(/<main[\s\S]*<\/main>/, `<main class="login-shell"><span class="login-brand">Lớp Toán Thầy Quang Duy</span>
<h1>Đăng nhập để vào học</h1><p class="login-subtitle">Dùng tài khoản thầy cô cấp cho em</p>
<section class="panel"><p class="note bad" role="alert">{{ERROR}}</p><form method="post" action="/api/hoc-sinh"><input type="hidden" name="tiep" value="{{TIEP}}">
<label class="field" for="tk">Tài khoản<input id="tk" name="tk" value="{{TK}}" autocomplete="username" required maxlength="40" autocapitalize="none" autocorrect="off" spellcheck="false"></label>
<label class="field" for="mk">Mật khẩu<input id="mk" name="mk" type="password" autocomplete="current-password" required maxlength="60"></label>
<button class="button" type="submit">Vào học</button></form><p class="meta">Chưa có tài khoản hoặc quên mật khẩu thì hỏi thầy cô.</p></section><a class="back" href="/giao-vien#/giao-vien">Góc giáo viên →</a></main>`));
  console.log(`Đã tạo ${dir}/index.html${teacher ? ' (chỉ máy chủ được phục vụ sau khi đăng nhập)' : ''}`);
}
if (existsSync('public')) cpSync('public', 'dist', { recursive: true }); // trang tĩnh kèm theo, hiện có trò Đấu Trí (/dau-tri)
for (const f of ['bank-domain', 'de-domain', 'hs-domain']) await esbuild.build({ entryPoints: [`server/${f}.ts`], bundle: true, platform: 'node', format: 'esm', target: 'node22', outfile: `.teacher-build/${f}.mjs`, minify: true });
