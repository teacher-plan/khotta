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
const ALL = { ...bench, ...space, ...forces, ...circuits, ...acids, ...matter7, ...life7, ...body8, ...sound8, ...mag8, ...amps8 }, id = new URLSearchParams(location.search).get('e'), E = ALL[id];
// ترتيب التجارب داخل كل صف
const PACKS = [['dark', 'light', 'surfaces', 'straight', 'shade', 'theatre', 'sundial', 'lux', 'orbits', 'earth', 'seasons', 'solar', 'universe'], ['weight', 'tug', 'kick', 'friction', 'chute', 'conduct', 'water', 'circuit', 'ohm', 'volta'], ['web7', 'decay', 'rain', 'quadrat', 'metals', 'pull', 'seed', 'petals', 'key', 'cabbage', 'ph', 'titrate', 'powder'], ['pulse', 'lung', 'alveoli', 'peas', 'salt', 'ruler', 'race', 'scope', 'mags', 'field8', 'emag', 'static8', 'amps', 'rheo']], HOME = ['./#g5', './#g6', './#g7', './#g8'];
if (!E) location.replace('./'); else { const k = PACKS.findIndex(p => p.includes(id)), n = PACKS[k][PACKS[k].indexOf(id) + 1]; document.querySelector('.tools a').href = HOME[k]; $('nextx').href = n ? (n === 'light' ? 'light.html' : 'lab.html?e=' + n) : HOME[k]; $('nextx').textContent = n ? 'التجربة التالية' : 'كل التجارب'; (document.fonts?.load('700 20px "Readex Pro"', 'ض') || Promise.resolve()).catch(() => { }).then(() => stage(E)); }
