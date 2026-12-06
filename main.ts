import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const S = (x) => 1 / (1 + Math.exp(-x));
const inp = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(out, { recursive: true });

for (const name of readdirSync(inp).sort()) {
  if (!name.endsWith('.in')) continue;
  const { games } = JSON.parse(readFileSync(join(inp, name), 'utf8'));
  let d = 0, c = 0, total = 0, sc = [];
  for (const g of games.sort((a, b) => b.visits - a.visits)) {
    const z = g.daily_visits.filter(Boolean), y = z.map(Math.log), n = y.length, q = (n * (n * n - 1)) / 12, v = g.visits;
    let s = 0, m = 0, sp = 0;
    y.forEach((w, i) => { m += w; s += (i - (n - 1) / 2) * w; sp |= i && w - y[i - 1] > 1.25 && w - y[0] > 1.25; });
    if (q) s /= q;
    if (v >= 25e3) { if (!sp && n > 5 && ++c) d += s < -0.2 ? -0.2 : s > 0.2 ? 0.2 : s; continue; }
    const r = d / (c || 1), req = Math.log(1e5 - v), ex = ((s - r) * q) / (q + 6), u = (s * q) / (q + 2.5);
    const st = Math.max(-2.5, Math.min(2.5, Math.log(((g.favorites + 1) * (g.avg_session_min + 0.5)) / (v + 10)) + 0.6));
    const p = !n || sp ? 0 : n > 5
      ? S((1.7 * (3.3 + m / n + (s * (n - 1)) / 2 + ex * (ex > 0 ? 3.2 + 9.5 * S(2 * st + 0.3) : 7) + 11 * r - req)) / Math.hypot(0.4, ex > 0 ? 3.8 * ex : 0))
      : S(1.34 - 0.0013 * z[0] + u) * S(2.1 * (3.98 + m / n + 0.32 * st + 3.3 * u + 23 * r - req));
    total += p;
    sc.push([p, g.id]);
  }
  const r = d / (c || 1), best = c > 5 && r < -0.021 ? [] : sc.sort((a, b) => b[0] - a[0]).slice(0, 10).filter((x, i) => !i || r > 0.015 || i < total - 0.6 || x[0] > 0.28).map((x) => x[1]);
  writeFileSync(join(out, name.slice(0, -3) + '.out'), JSON.stringify(best) + '\n');
}
