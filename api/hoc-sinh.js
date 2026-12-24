import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { taoHocSinh } from '../server/hoc-sinh.js';
import { khoHs } from '../server/kho-hs.js';

export default taoHocSinh(khoHs, () => readFileSync(join(process.cwd(), '.teacher-build', 'dang-nhap.html'), 'utf8'));
