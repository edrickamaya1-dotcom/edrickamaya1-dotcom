// Dibuja assets/serpiente.svg: una serpiente de lava que recorre mis contribuciones públicas.
// Uso: node assets/generar-serpiente.mjs   (no necesita token)
import { writeFileSync } from 'node:fs';

const USUARIO = 'edrickamaya1-dotcom';
const r = await fetch(`https://github.com/users/${USUARIO}/contributions`);
if (!r.ok) throw new Error(`GitHub respondió ${r.status}`);
const html = await r.text();
const dias = [...html.matchAll(/<td[^>]*data-date="[^"]+"[^>]*>/g)].map(([t]) => ({
  fecha: t.match(/data-date="([^"]+)"/)[1], nivel: +(t.match(/data-level="(\d)"/)?.[1] ?? 0)
})).sort((a, b) => a.fecha.localeCompare(b.fecha));
if (dias.length < 300) throw new Error('No se pudo leer el calendario de contribuciones');

const C = 14, M = 22, SEG = 48, inicio = new Date(dias[0].fecha + 'T00:00Z').getUTCDay();
const colores = ['#241a3a', '#70305f', '#c25a50', '#ff7b2e', '#ffd166'];
const semanas = Math.ceil((dias.length + inicio) / 7), total = semanas * 7;
const ancho = semanas * C + M * 2 - 3, alto = 7 * C + M * 2 - 3;
let celdas = '';
dias.forEach((d, n) => {
  const i = n + inicio, x = Math.floor(i / 7), y = i % 7, paso = x * 7 + (x % 2 ? 6 - y : y);
  const anim = d.nivel ? ` class="d" style="animation-delay:${(paso / total * SEG - SEG).toFixed(2)}s"` : '';
  celdas += `<rect x="${M + x * C}" y="${M + y * C}" width="11" height="11" rx="1" fill="${colores[0]}"/>` + (d.nivel ? `<rect x="${M + x * C}" y="${M + y * C}" width="11" height="11" rx="1" fill="${colores[d.nivel]}"${anim}/>` : '');
});
// La serpiente baja por una columna y sube por la siguiente
let camino = '';
for (let x = 0; x < semanas; x++) for (const k of [0, 6])
  camino += `${((x * 7 + k) / total * 100).toFixed(3)}%{transform:translate(${M + x * C}px,${M + (x % 2 ? 6 - k : k) * C}px)}`;
camino += `100%{transform:translate(${M + semanas * C}px,${M + (semanas % 2 ? 6 : 0) * C}px)}`;
const cuerpo = ['#ffd166', '#ffb04f', '#ff9d3c', '#ff7b2e', '#d1382c'].map((c, i) =>
  `<g class="s" style="animation-delay:${(i / total * SEG - SEG).toFixed(3)}s"><rect width="11" height="11" rx="2" fill="${c}"/>${i ? '' : '<path d="M2 3h2v2H2zM7 3h2v2H7z" fill="#120d26"/>'}</g>`).reverse().join('');
writeFileSync(new URL('serpiente.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ancho} ${alto}" role="img" aria-labelledby="t"><title id="t">Serpiente que recorre las contribuciones de Edrick Amaya en el último año</title><style>
.s{animation:s ${SEG}s linear infinite}.d{animation:d ${SEG}s linear infinite}
@keyframes s{${camino}}@keyframes d{0%{opacity:1}.3%,45%{opacity:0}50%,100%{opacity:1}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}.s{display:none}}
</style><rect width="${ancho}" height="${alto}" rx="8" fill="#120d26"/>${celdas}${cuerpo}</svg>\n`);
console.log(`${dias.length} días, ${dias.filter(d => d.nivel).length} con actividad`);
