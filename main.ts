import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
for (const name of readdirSync('/input')) {
  let total = 0, count = 0, r = 0, out = [];
  for (const row of JSON.parse(readFileSync('/input/' + name)).games.sort((a, b) => b.visits - a.visits)) {
    let y = row.daily_visits.filter(Boolean).map(Math.log), n = y.length, q = n * (n * n - 1) / 12, v = row.visits, s = 0, m = 0;
    y.forEach((w, i) => { m += w; s += (i - (n - 1) / 2) * w; if (i && w - y[i - 1] > 1.25 && w - y[0] > 1.25) n = 0; });
    if (v >= 25e3) { if (n > 9) r = (total += s / q) / ++count; }
    else if (n) {
      let e = (s - r * q) / (q + 5), w = .22 / (row.favorites * row.avg_session_min / v) ** 2;
      out.push([(3.3 + m / n + e * ((n - 1) / 2 + (e > 0 ? 3 + 10 / (1 + w) : 7)) + (n < 6) * (6 - y[0]) + 17 * r - Math.log(1e5 - v)) /
        (.4 + (e > 0) * 2.6 * e + (n < 6)), row.id]);
    }
  }
  writeFileSync('/output/' + name.slice(0, -2) + 'out', JSON.stringify(out.sort((a, b) => b[0] - a[0]).filter((x, i) => r > -.02 && i < 10 && (!i || x[0] > -.55 - 35 * r)).map(x => x[1])));
}
