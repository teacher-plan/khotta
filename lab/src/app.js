// مدخل التجارب. البناء: npm i three esbuild ثم npx esbuild src/app.js --bundle --minify --format=iife --target=es2020 --legal-comments=eof --outfile=lab.js
import { stage, $ } from './stage.js';
import * as bench from './e-bench.js';
import * as space from './e-space.js';
import * as forces from './e-forces.js';
import * as circuits from './e-circuits.js';
const ALL = { ...bench, ...space, ...forces, ...circuits }, id = new URLSearchParams(location.search).get('e'), E = ALL[id];
// ترتيب التجارب داخل كل صف
const PACKS = [['dark', 'light', 'surfaces', 'straight', 'shade', 'theatre', 'sundial', 'lux', 'orbits', 'earth', 'seasons', 'solar', 'universe'], ['weight', 'tug', 'kick', 'friction', 'chute', 'conduct', 'water', 'circuit', 'ohm', 'volta']], HOME = ['./#g5', './#g6'];
if (!E) location.replace('./'); else { const k = PACKS.findIndex(p => p.includes(id)), n = PACKS[k][PACKS[k].indexOf(id) + 1]; document.querySelector('.tools a').href = HOME[k]; $('nextx').href = n ? (n === 'light' ? 'light.html' : 'lab.html?e=' + n) : HOME[k]; $('nextx').textContent = n ? 'التجربة التالية' : 'كل التجارب'; (document.fonts?.load('700 20px "Readex Pro"', 'ض') || Promise.resolve()).catch(() => { }).then(() => stage(E)); }
