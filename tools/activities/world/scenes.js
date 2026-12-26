import A from './scenes1.js';
import B from './scenes2.js';
import { withPlay } from './play.js';
export const SCENES = { ...A, ...B };
// الأنشطة التي تُلعب في عالمٍ خاص غير واجهتها
for (const k of ['a07', 'a09', 'a18', 'b07', 'b09', 'b08', 'b05', 'b04', 'b06', 'b02', 'b10', 'b11', 'a01', 'a02', 'a03', 'a04', 'a05', 'a10', 'a11', 'a12', 'a16', 'a17', 'a13', 'a14', 'a19', 'a20', 'a21']) SCENES[k] = withPlay(k, SCENES[k]);
