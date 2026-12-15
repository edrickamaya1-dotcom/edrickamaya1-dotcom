// Dibuja assets/banner.svg: el volcán de Izalco, "el Faro del Pacífico", en pixel art.
// Uso: node assets/generar-banner.mjs
import { writeFileSync } from 'node:fs';

const ANCHO = 200, ALTO = 64, P = 5; // rejilla y tamaño de cada píxel
let semilla = 503; // código telefónico de El Salvador: la escena sale siempre igual
const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
const entre = (a, b) => Math.floor(a + azar() * (b - a + 1));
const px = (x, y, w, h, c, extra = '') => `<rect x="${x * P}" y="${y * P}" width="${w * P}" height="${h * P}" fill="${c}"${extra}/>`;
const out = [];

// Cielo por franjas, con tramado entre una y otra
const cielo = ['#120d26', '#1a1233', '#251741', '#371d4f', '#4f2459', '#70305f', '#983f5c', '#c25a50'];
const MAR = 50;
const franja = y => Math.min(cielo.length - 1, Math.floor((y / MAR) ** 1.35 * cielo.length));
for (let y = 0; y < MAR; y++) {
  out.push(px(0, y, ANCHO, 1, cielo[franja(y)]));
  if (y + 1 < MAR && franja(y + 1) !== franja(y)) for (let x = 0; x < ANCHO; x += 2) out.push(px(x, y, 1, 1, cielo[franja(y + 1)]));
}
// Estrellas
for (let i = 0; i < 60; i++) {
  const x = entre(1, ANCHO - 2), y = entre(1, 27), brilla = i % 3 === 0;
  if (x > 7 && x < 79 && y > 5) continue; // deja limpio el nombre
  out.push(px(x, y, 1, 1, i % 7 ? '#b9aee0' : '#fff3d6', brilla ? ` class="e" style="animation-delay:-${(azar() * 4).toFixed(1)}s"` : ' opacity=".55"'));
}
// Cordillera lejana
for (let x = 0; x < ANCHO; x++) {
  const h = Math.round(5 + 2.5 * Math.sin(x / 13) + 1.5 * Math.sin(x / 5 + 2));
  out.push(px(x, MAR - h, 1, h, '#3a2046'));
}
// Izalco: cono casi perfecto
const CX = 160, CIMA = 18;
const medio = y => Math.round(5 + (y - CIMA) * 0.62 + ((y - CIMA) / 32) ** 2 * 11);
for (let y = CIMA; y < MAR; y++) {
  const m = medio(y);
  out.push(px(CX - m, y, m * 2, 1, '#1b1226'));
  out.push(px(CX - m, y, Math.max(1, Math.round(m * 0.35)), 1, '#4a2740')); // ladera con luz del ocaso
  if (y % 3 === 0) out.push(px(CX - m + Math.round(m * 0.35), y, 1, 1, '#4a2740'));
}
out.push(px(CX - 4, CIMA, 8, 1, '#ff9d3c', ' class="b"'), px(CX - 3, CIMA - 1, 6, 1, '#ffd166', ' class="b"'));
// Ríos de lava
for (const [dx, largo, deriva, t] of [[-2, 20, -0.35, 0], [1, 26, 0.28, 1.1], [3, 13, 0.6, 2]])
  for (let i = 0; i < largo; i++)
    out.push(px(Math.round(CX + dx + i * deriva + Math.sin(i / 2) * 0.8), CIMA + 1 + i, 1, 1, i < 5 ? '#ffd166' : i < 13 ? '#ff7b2e' : '#d1382c', ` class="l" style="animation-delay:${(t + i * 0.12 - 4).toFixed(2)}s"`));
// Chispas y humo
for (let i = 0; i < 16; i++)
  out.push(px(CX + entre(-2, 1), CIMA - 2, 1, 1, i % 2 ? '#ffd166' : '#ff7b2e', ` class="c" style="--x:${entre(-14, 14) * P}px;--y:${-entre(6, 14) * P}px;animation-delay:-${(i * 0.19).toFixed(2)}s"`));
for (let i = 0; i < 6; i++)
  out.push(`<g class="h" style="animation-delay:-${i * 1.5}s">${px(CX - 2, CIMA - 4, 4, 2, '#8d7391')}${px(CX - 1, CIMA - 5, 3, 1, '#a58ba6')}</g>`);
// Mar y reflejo
for (let y = MAR; y < ALTO; y++) out.push(px(0, y, ANCHO, 1, y < MAR + 2 ? '#5d2b57' : y < MAR + 6 ? '#2f1b47' : '#1a1233'));
for (let i = 0; i < 46; i++) out.push(px(entre(106, ANCHO - 8), entre(MAR + 1, ALTO - 2), entre(3, 8), 1, '#7d4470', ` class="o" style="animation-delay:-${(azar() * 5).toFixed(1)}s"`));
for (let y = MAR + 1; y < ALTO - 1; y += 2) { const w = entre(3, 10); out.push(px(CX - (w >> 1), y, w, 1, y < MAR + 6 ? '#ff9d3c' : '#d1382c', ` class="o" style="animation-delay:-${(azar() * 5).toFixed(1)}s"`)); }

// Nombre en una fuente de 5×7 hecha a mano
const F = {
  A: '01110 10001 10001 11111 10001 10001 10001', C: '01111 10000 10000 10000 10000 10000 01111', D: '11110 10001 10001 10001 10001 10001 11110',
  E: '11111 10000 10000 11110 10000 10000 11111', I: '111 010 010 010 010 010 111', K: '10001 10010 10100 11000 10100 10010 10001',
  M: '10001 11011 10101 10101 10001 10001 10001', R: '11110 10001 10001 11110 10100 10010 10001', Y: '10001 10001 01010 00100 00100 00100 00100'
};
function nombre(texto, x0, y0, s, color) {
  let x = x0, r = '';
  for (const l of texto) {
    const filas = F[l].split(' ');
    filas.forEach((f, j) => [...f].forEach((b, i) => { if (b === '1') r += px(x + i * s, y0 + j * s, s, s, typeof color === 'string' ? color : color[j]); }));
    x += (filas[0].length + 1) * s;
  }
  return r;
}
const brillo = ['#fff8e7', '#fff8e7', '#ffe9bd', '#ffe9bd', '#ffd58a', '#ffd58a', '#ffbe5c'];
out.push(nombre('EDRICK', 11, 9, 2, '#120d26'), nombre('EDRICK', 10, 8, 2, brillo));
out.push(nombre('AMAYA', 11, 26, 2, '#120d26'), nombre('AMAYA', 10, 25, 2, brillo));
const texto = (y, t, c, n) => `<text x="50" y="${y}" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="${n}" font-weight="600" fill="${c}">${t}</text>`;
out.push(texto(285, 'Desarrollador de software junior · El Salvador', '#fff3d6', 18), texto(310, 'JavaScript · React · Node.js · Express<tspan class="k" fill="#ffd166"> ▌</tspan>', '#ffc9a3', 16));

writeFileSync(new URL('banner.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ANCHO * P} ${ALTO * P}" role="img" aria-labelledby="t"><title id="t">Edrick Amaya, desarrollador de software junior en El Salvador. Volcán de Izalco en pixel art.</title><style>
.e{animation:e 4s steps(3) infinite}.b{animation:b 1.2s steps(2) infinite}.l{animation:l 2.4s steps(3) infinite}.c{animation:c 3s steps(12) infinite}.h{animation:h 9s steps(22) infinite}.o{animation:o 5s steps(4) infinite}.k{animation:k 1.1s steps(1) infinite}
@keyframes e{50%{opacity:.15}}@keyframes b{50%{opacity:.6}}@keyframes l{50%{opacity:.35}}
@keyframes c{0%{transform:translate(0,0);opacity:1}45%{transform:translate(calc(var(--x)*.6),var(--y));opacity:1}100%{transform:translate(var(--x),15px);opacity:0}}
@keyframes h{0%{transform:translate(0,0);opacity:0}15%{opacity:.5}100%{transform:translate(110px,-70px);opacity:0}}
@keyframes o{50%{transform:translateX(10px);opacity:.3}}@keyframes k{50%{opacity:0}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}.c,.h{opacity:0}}
</style><g shape-rendering="crispEdges">${out.join('')}</g></svg>\n`);
