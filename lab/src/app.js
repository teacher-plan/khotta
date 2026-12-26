// مدخل التجارب. البناء: npm i three esbuild ثم npx esbuild src/app.js --bundle --minify --format=iife --target=es2020 --legal-comments=eof --outfile=lab.js
import { stage, $ } from './stage.js';
import * as bench from './e-bench.js';
import * as space from './e-space.js';
import * as forces from './e-forces.js';
import * as circuits from './e-circuits.js';
import * as acids from './e-acids.js';
import * as matter7 from './e-matter7.js';
import * as life7 from './e-life7.js';
import * as body8 from './e-body8.js';
import * as sound8 from './e-sound.js';
import * as mag8 from './e-mag8.js';
import * as amps8 from './e-amps8.js';
import * as optics9 from './e-optics9.js';
import * as ohms9 from './e-ohm9.js';
import * as chem9 from './e-chem9.js';
import * as chem9b from './e-chem9b.js';
import * as bio9 from './e-bio9.js';
import * as bio9b from './e-bio9b.js';
import * as waves10 from './e-waves10.js';
import * as magnet10 from './e-magnet10.js';
import * as chem10 from './e-chem10.js';
import * as chem10b from './e-chem10b.js';
import * as bio10 from './e-bio10.js';
import * as bio10b from './e-bio10b.js';
import * as momentum11 from './e-momentum11.js';
import * as motion11 from './e-motion11.js';
import * as osc11 from './e-osc11.js';
import * as gas11 from './e-gas11.js';
import * as per11 from './e-per11.js';
import * as heat11 from './e-heat11.js';
import * as org11 from './e-org11.js';
import * as hydro11 from './e-hydro11.js';
const ALL = { ...momentum11, ...motion11, ...osc11, ...gas11, ...per11, ...heat11, ...org11, ...hydro11, ...bio10, ...bio10b, ...chem10, ...chem10b, ...waves10, ...magnet10, ...bio9, ...bio9b, ...chem9, ...chem9b, ...optics9, ...ohms9, ...bench, ...space, ...forces, ...circuits, ...acids, ...matter7, ...life7, ...body8, ...sound8, ...mag8, ...amps8 }, id = new URLSearchParams(location.search).get('e'), E = ALL[id];
// ترتيب التجارب داخل كل صف
const PACKS = [['dark', 'light', 'surfaces', 'straight', 'shade', 'theatre', 'sundial', 'lux', 'orbits', 'earth', 'seasons', 'solar', 'universe'], ['weight', 'tug', 'kick', 'friction', 'chute', 'conduct', 'water', 'circuit', 'ohm', 'volta'], ['web7', 'decay', 'rain', 'quadrat', 'metals', 'pull', 'seed', 'petals', 'key', 'cabbage', 'ph', 'titrate', 'powder'], ['pulse', 'lung', 'alveoli', 'peas', 'salt', 'ruler', 'race', 'scope', 'mags', 'field8', 'emag', 'static8', 'amps', 'rheo'], ['mirror9', 'image9', 'refract9', 'tir9', 'lens9', 'ohm9', 'wire9', 'ph9', 'dilute9', 'titrate9', 'tablet9', 'salt9', 'precip9', 'gases9', 'flame9', 'cations9', 'anions9', 'lime9', 'starch9', 'photo9', 'dialysis9', 'celery9', 'potometer9', 'tropism9', 'auxin9'], ['rope10', 'ripple10', 'beyond10', 'em10', 'echo10', 'scope10', 'fork10', 'magnet10', 'field10', 'emag10', 'wire10', 'swing10', 'motor10', 'induct10', 'gener10', 'trans10', 'halogen10', 'conduct10', 'electro10', 'plate10', 'ferment10', 'fuel10', 'poly10', 'heat10', 'hydrate10', 'fert10', 'karyo10', 'mitosis10', 'beads10', 'leaf10', 'select10', 'energy10', 'carbon10', 'eutro10'], ['collide11', 'pend11', 'puck11', 'whirl11', 'conic11', 'shm11', 'ruler11', 'damp11', 'barton11', 'kinetic11', 'boyle11', 'charles11', 'burn11', 'water11', 'oxide11', 'neut11', 'alc11', 'hess11', 'model11', 'twist11', 'mirror11', 'gas11', 'radical11', 'markov11', 'silver11']], HOME = ['./#g5', './#g6', './#g7', './#g8', './#g9', './#g10', './#g11'];
if (!E) location.replace('./'); else { const k = PACKS.findIndex(p => p.includes(id)), n = PACKS[k][PACKS[k].indexOf(id) + 1]; document.querySelector('.tools a').href = HOME[k]; $('nextx').href = n ? (n === 'light' ? 'light.html' : 'lab.html?e=' + n) : HOME[k]; $('nextx').textContent = n ? 'التجربة التالية' : 'كل التجارب'; (document.fonts?.load('700 20px "Readex Pro"', 'ض') || Promise.resolve()).catch(() => { }).then(() => stage(E)); }
