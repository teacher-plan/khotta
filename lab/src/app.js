// مدخل التجارب. البناء: npm i three esbuild ثم npx esbuild src/app.js --bundle --minify --format=iife --target=es2020 --legal-comments=eof --outfile=lab.js
import { stage, $ } from './stage.js';
import * as bench from './e-bench.js';
import * as space from './e-space.js';
const ALL = { ...bench, ...space }, ORDER = ['dark', 'light', 'surfaces', 'straight', 'shade', 'theatre', 'sundial', 'lux', 'orbits', 'earth', 'seasons', 'solar', 'universe'], id = new URLSearchParams(location.search).get('e'), E = ALL[id];
if (!E) location.replace('./'); else { const n = ORDER[ORDER.indexOf(id) + 1]; $('nextx').href = n ? (n === 'light' ? 'light.html' : 'lab.html?e=' + n) : './'; $('nextx').textContent = n ? 'التجربة التالية' : 'كل التجارب'; (document.fonts?.load('700 20px "Readex Pro"', 'ض') || Promise.resolve()).catch(() => { }).then(() => stage(E)); }
