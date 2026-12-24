import { khoDe, khoHs, khoNop } from '../server/kho.js';
import { taoNopBai } from '../server/nop-bai.js';

export default taoNopBai(khoNop, khoDe, khoHs);
