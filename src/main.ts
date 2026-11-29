import { goodReads } from "./content/good-reads";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

document.getElementById("reads")!.innerHTML = goodReads
  .filter((r) => r.url)
  .map((r) => `<li><a href="${esc(r.url!)}">${esc(r.title)}</a>${r.author ? ` <span class="muted">· ${esc(r.author)}</span>` : ""}</li>`)
  .join("");

const $ = (id: string) => document.getElementById(id)!;
const n = (id: string, d: number) => { const v = parseFloat(($(id) as HTMLInputElement).value); return isFinite(v) ? v : d; };
function render() {
  const L = Math.max(10, n('L', 80)), P = Math.max(0, n('P', 4));
  const age = Math.min(L, Math.max(P + 1, n('age', 30)));
  const w = (a: number) => a <= P ? 0 : 1 / a;
  const cum = (x: number) => { let s = 0; for (let a = 1; a <= Math.floor(x); a++) s += w(a); return s; };
  const T = cum(L), pct = (x: number) => cum(x) / T;
  const at = (f: number) => { for (let a = 1; a <= L; a++) if (pct(a) >= f) return a; return L; };
  $('cal').textContent = Math.round(age / L * 100) + '%';
  $('mem').textContent = Math.round(pct(age) * 100) + '%';
  $('half').textContent = String(at(0.5)); $('tq').textContent = String(at(0.75));
  const h1 = n('h1', 25), h2 = n('h2', 50);
  $('hx').textContent = (w(h2) > 0 ? w(h1) / w(h2) : 0).toFixed(1) + '×';
  const m = n('m', 30);
  $('mx').textContent = (m >= L ? 0 : Math.round((T - cum(m - 1)) / T * 100)) + '%';

  // plain line chart: x = age, y = share remembered
  const W = 580, H = 200, l = 30, b = 24, t = 8, r = 8;
  const X = (a: number) => l + (a / L) * (W - l - r), Y = (f: number) => t + (1 - f) * (H - t - b);
  let d = `M${X(0)},${Y(0)}`; for (let a = 1; a <= L; a++) d += ` L${X(a)},${Y(pct(a))}`;
  const ticks = [0, 20, 40, 60, 80].filter(v => v <= L);
  $('chart').innerHTML =
    `<line x1="${l}" y1="${Y(0)}" x2="${W - r}" y2="${Y(0)}" stroke="#ccc"/>` +
    ticks.map(v => `<text x="${X(v)}" y="${H - 6}" font-size="12" fill="#888" text-anchor="middle">${v}</text>`).join('') +
    `<text x="0" y="${Y(1) + 4}" font-size="12" fill="#888">100%</text><text x="0" y="${Y(0.5) + 4}" font-size="12" fill="#888">50%</text>` +
    `<line x1="${l}" y1="${Y(0.5)}" x2="${W - r}" y2="${Y(0.5)}" stroke="#eee"/>` +
    `<path d="${d}" fill="none" stroke="#111" stroke-width="1.5"/>` +
    `<line x1="${X(age)}" y1="${Y(pct(age))}" x2="${X(age)}" y2="${Y(0)}" stroke="#111" stroke-dasharray="2 3"/>` +
    `<circle cx="${X(age)}" cy="${Y(pct(age))}" r="4" fill="#111"/>` +
    `<text x="${X(age) + 8}" y="${Y(pct(age)) + 16}" font-size="13" fill="#111">you, ${age}</text>`;
}
document.querySelectorAll('input').forEach(i => i.addEventListener('input', render));
render();
