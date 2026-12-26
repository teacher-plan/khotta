// هوية المختبر: ألوان الغرفة والسبورات والإضاءة في مكان واحد. ?t=a أو ?t=b للمعاينة، وبدونهما الهوية الحالية
const q = new URLSearchParams(location.search).get('t');
const T0 = { bg: 0x0a1118, wall: '#3f5560', grain: .012, floor: 0x141a1f, table: [122, 78, 42], wood: [112, 66, 36], trim: 0x4a2c1a, board: '#10262b', sky: 'night' };
const ALL = {
  a: { bg: 0xcfdfda, wall: '#b9d3cb', grain: .0035, floor: 0xa9bcb6, table: [186, 142, 94], wood: [170, 122, 76], trim: 0xf2f6f4, board: '#0b3b3c', sky: 'day', on: [1.0, .55, .42, 1.55], off: [.5, .3, .22, .5], exp: 1, glass: [0x3f8088, 1.15] },
  b: { bg: 0xe2c096, wall: '#dcb585', grain: .0035, floor: 0x8a5f42, table: [98, 54, 36], wood: [84, 44, 28], trim: 0x4a2a1e, board: '#331d17', sky: 'dusk', on: [1.1, .9, .4, 1.5], off: [.4, .4, .18, .6], exp: 1, glass: [0x6f9896, 1.05], mosaic: true } };
export const ID = ALL[q] ? q : '', TH = { ...T0, ...(ALL[q] || {}) };
if (ID) document.documentElement.dataset.t = ID;
// أثناء المعاينة تبقى الهوية نفسها عند الانتقال إلى تجربة أخرى
if (ID) addEventListener('click', e => { const a = e.target.closest?.('a[href*="lab.html"]'); if (a && !/[?&]t=/.test(a.href)) a.href += '&t=' + ID; }, true);
