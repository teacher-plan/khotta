import { T, mesh } from './stage.js';
export { board, axes, inv, plate, arrow, wire, glass, clear, liquid, text } from './kit.js';
// سطح يُرسم عليه مباشرة: [الشبكة، دالة الرسم]
export const canvas2 = (w, h, W, H) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: false, color: 0xe6e6e6 })); return [m, f => { f(c.getContext('2d'), W, H); t.needsUpdate = true; }]; };
