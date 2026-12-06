import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const S = (x) => 1 / (1 + Math.exp(-x));
const inp = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(out, { recursive: true });

for (const name of readdirSync(inp).sort()) {
  if (!name.endsWith('.in')) continue;
  const { games } = JSON.parse(readFileSync(join(inp, name), 'utf8'));
  const rows = games.map((g) => {
    const y = g.daily_visits.filter(Boolean).map(Math.log);
    const n = y.length, q = (n * (n * n - 1)) / 12;
    const s = q ? y.reduce((a, v, i) => a + (i - (n - 1) / 2) * v, 0) / q : 0;
    const sp = y.some((v, i) => i && v - y[i - 1] > 1.25 && v - y[0] > 1.25);
    return [g, y, n, y.reduce((a, b) => a + b, 0) / (n || 1), q, s, sp];
  });
  const est = rows.filter((r) => !r[6] && r[0].visits >= 25000 && r[2] > 5);
  const d = est.reduce((a, r) => a + Math.max(-0.2, Math.min(0.2, r[5])), 0) / (est.length || 1);
  const top = rows.filter((r) => !r[6] && r[0].visits < 25000 && r[2] > 9).map((r) => r[5]).sort((a, b) => b - a).slice(0, 10);
  let best = [];
  if (top.length < 5 || d + (0.25 * top.reduce((a, b) => a + b, 0)) / top.length >= 0) {
    const sc = rows.filter((r) => r[0].visits < 25000).map(([g, y, n, m, q, s, sp]) => {
      const v = g.visits, req = Math.log(100000 - v);
      const st = Math.max(-2.5, Math.min(2.5, Math.log(((g.favorites + 1) / (v + 10)) * (g.avg_session_min + 0.5)) + 0.6));
      const ex = ((s - d) * q) / (q + 6), u = (s * q) / (q + 2.5);
      const p = !n || sp ? 0 : n > 5
        ? S((1.7 * (3.3 + m + (s * (n - 1)) / 2 + ex * (ex > 0 ? 3.2 + 9.5 * S(2 * st + 0.3) : 7) + 11 * d - req)) / Math.hypot(0.4, 3.8 * Math.max(0, ex)))
        : S(0.17 - (0.52 * (Math.exp(y[0]) - 900)) / 400 + u) * S(2.1 * (3.98 + m + 0.32 * st + 3.3 * u + 23 * d - req));
      return [p, g.id];
    }).sort((a, b) => b[0] - a[0] || (a[1] < b[1] ? -1 : 1));
    const total = sc.reduce((a, x) => a + x[0], 0);
    best = sc.slice(0, 10).filter((x, i) => !i || d > 0.015 || i < total - 0.6 || x[0] > 0.28).map((x) => x[1]);
  }
  writeFileSync(join(out, name.slice(0, -3) + '.out'), JSON.stringify(best) + '\n');
}
