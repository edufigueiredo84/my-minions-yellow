// A* em grade de 8 direções, sem cortar quina de obstáculo.
const DIRS = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, Math.SQRT2],
  [1, -1, Math.SQRT2],
  [-1, 1, Math.SQRT2],
  [-1, -1, Math.SQRT2],
];

export function findPath(start, goal, passable, W, D) {
  const [sx, sy] = start;
  const [gx, gy] = goal;
  if (sx === gx && sy === gy) return [];
  const N = W * D;
  const g = new Float64Array(N).fill(Infinity);
  const f = new Float64Array(N).fill(Infinity);
  const came = new Int32Array(N).fill(-1);
  const closed = new Uint8Array(N);
  const open = new Set();
  const h = (x, y) => {
    const dx = Math.abs(x - gx);
    const dy = Math.abs(y - gy);
    return Math.max(dx, dy) + (Math.SQRT2 - 1) * Math.min(dx, dy);
  };
  const s = sy * W + sx;
  g[s] = 0;
  f[s] = h(sx, sy);
  open.add(s);
  while (open.size) {
    let cur = -1;
    for (const n of open) if (cur < 0 || f[n] < f[cur]) cur = n;
    open.delete(cur);
    const cx = cur % W;
    const cy = (cur - cx) / W;
    if (cx === gx && cy === gy) {
      const out = [];
      for (let n = cur; n !== s; n = came[n]) out.push([n % W, Math.floor(n / W)]);
      return out.reverse();
    }
    closed[cur] = 1;
    for (const [dx, dy, cost] of DIRS) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= D) continue;
      const n = ny * W + nx;
      if (closed[n] || !passable([nx, ny])) continue;
      if (dx && dy && (!passable([cx + dx, cy]) || !passable([cx, cy + dy]))) continue;
      const ng = g[cur] + cost;
      if (ng < g[n]) {
        g[n] = ng;
        f[n] = ng + h(nx, ny);
        came[n] = cur;
        open.add(n);
      }
    }
  }
  return null;
}
