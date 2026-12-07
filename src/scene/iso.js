// Base do desenho em pixel art isométrico (tile 64×32, linhas 2:1 sem antisserrilhado).

export const TW = 32; // meia largura do tile
export const TH = 16; // meia altura do tile
export const ROOM_W = 14; // tiles no eixo x
export const ROOM_D = 11; // tiles no eixo y
export const WALL_H = 132;
export const BUF_W = 860;
export const BUF_H = 624;
export const OX = 388;
export const OY = 190;

export const iso = (x, y, z = 0) => [
  Math.round(OX + (x - y) * TW),
  Math.round(OY + (x + y) * TH - z),
];
export const isoF = (x, y, z = 0) => [OX + (x - y) * TW, OY + (x + y) * TH - z];

export function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const t = amt < 0 ? 0 : 255;
  const p = Math.abs(amt);
  const ch = (v) => Math.round(v + (t - v) * p);
  const r = ch(n >> 16);
  const g = ch((n >> 8) & 255);
  const b = ch(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

// Material: topo, face esquerda (normal +y), face direita (normal +x) e aresta iluminada.
export function mat(base, o = {}) {
  return {
    top: o.top ?? shade(base, 0.1),
    left: o.left ?? shade(base, -0.1),
    right: o.right ?? shade(base, -0.27),
    edge: o.edge === undefined ? shade(o.top ?? base, 0.35) : o.edge,
  };
}

// Preenchimento de polígono por linhas de varredura, amostrando o centro do pixel.
export function fillPoly(g, pts, color) {
  g.fillStyle = color;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of pts) {
    if (p[1] < minY) minY = p[1];
    if (p[1] > maxY) maxY = p[1];
  }
  const xs = [];
  for (let y = Math.floor(minY); y < Math.ceil(maxY); y++) {
    const sy = y + 0.5;
    xs.length = 0;
    for (let i = 0; i < pts.length; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[(i + 1) % pts.length];
      if ((y0 <= sy && y1 > sy) || (y1 <= sy && y0 > sy))
        xs.push(x0 + ((sy - y0) / (y1 - y0)) * (x1 - x0));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const a = Math.round(xs[k]);
      const b = Math.round(xs[k + 1]);
      if (b > a) g.fillRect(a, y, b - a, 1);
    }
  }
}

export function line(g, [x0, y0], [x1, y1], color) {
  g.fillStyle = color;
  const dx = Math.abs(x1 - x0);
  const sx = x0 < x1 ? 1 : -1;
  const dy = -Math.abs(y1 - y0);
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (let guard = 0; guard < 4000; guard++) {
    g.fillRect(x0, y0, 1, 1);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x0 += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y0 += sy;
    }
  }
}

export function box(g, x, y, z, w, d, h, m) {
  if (h > 0) {
    fillPoly(g, [iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)], m.left);
    fillPoly(g, [iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)], m.right);
  }
  fillPoly(g, [iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], m.top);
  if (m.edge && h > 0 && w * d > 0.01) {
    line(g, iso(x, y + d, z + h), iso(x + w, y + d, z + h), m.edge);
    line(g, iso(x + w, y, z + h), iso(x + w, y + d, z + h), m.edge);
  }
}

export const floorRect = (g, x0, x1, y0, y1, color, z = 0) =>
  fillPoly(g, [iso(x0, y0, z), iso(x1, y0, z), iso(x1, y1, z), iso(x0, y1, z)], color);

// Retângulo num plano y = const (parede do fundo à direita, tela de monitor virada pra câmera).
export const planeX = (g, x0, x1, y, z0, z1, color) =>
  fillPoly(g, [iso(x0, y, z1), iso(x1, y, z1), iso(x1, y, z0), iso(x0, y, z0)], color);
// Retângulo num plano x = const (parede da esquerda).
export const planeY = (g, x, y0, y1, z0, z1, color) =>
  fillPoly(g, [iso(x, y0, z1), iso(x, y1, z1), iso(x, y1, z0), iso(x, y0, z0)], color);

// Pixels em coordenadas locais de um plano inclinado. slope +1: plano y = const; -1: plano x = const.
export function planePx(g, X0, Y0, slope, u, v, w, h, color) {
  g.fillStyle = color;
  for (let c = 0; c < w; c++) {
    const uu = u + c;
    g.fillRect(X0 + uu, Y0 + slope * Math.floor(uu / 2) + v, 1, h);
  }
}

export function disc(g, cx, cy, r, color) {
  g.fillStyle = color;
  for (let dy = -r; dy <= r; dy++) {
    const w = Math.floor(Math.sqrt(r * r - dy * dy) + 0.35);
    g.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2 + 1, 1);
  }
}

export function ellipse(g, cx, cy, rx, ry, color) {
  g.fillStyle = color;
  for (let dy = -ry; dy <= ry; dy++) {
    const w = Math.floor(rx * Math.sqrt(1 - (dy * dy) / (ry * ry)) + 0.3);
    g.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2 + 1, 1);
  }
}

// Contorno estilo pixel art: cada pixel transparente vizinho de um opaco recebe a cor dele escurecida.
export function outline(c, keep = 0.38) {
  const g = c.getContext("2d");
  const { width: w, height: h } = c;
  const img = g.getImageData(0, 0, w, h);
  const d = img.data;
  const src = new Uint8ClampedArray(d);
  const nb = [1, 0, -1, 0, 0, 1, 0, -1];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (src[i + 3] > 0) continue;
      for (let k = 0; k < 8; k += 2) {
        const X = x + nb[k];
        const Y = y + nb[k + 1];
        if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
        const j = (Y * w + X) * 4;
        if (src[j + 3] < 200) continue;
        d[i] = src[j] * keep;
        d[i + 1] = src[j + 1] * keep;
        d[i + 2] = src[j + 2] * keep * 1.05;
        d[i + 3] = 255;
        break;
      }
    }
  g.putImageData(img, 0, 0);
}

// Sprite de mobília: desenhado em coordenadas do buffer, recortado no próprio canvas e contornado.
// fp = pegada [x0, x1, y0, y1] em tiles; sort = pegada usada na ordenação de profundidade.
export function makeSprite({ fp, sort = fp, h, draw, shadow = true, z = 0, line: ol = true }) {
  const pts = [];
  for (const x of [fp[0], fp[1]])
    for (const y of [fp[2], fp[3]]) for (const zz of [0, h]) pts.push(iso(x, y, zz));
  const m = 8;
  const bx = Math.min(...pts.map((p) => p[0])) - m;
  const by = Math.min(...pts.map((p) => p[1])) - m;
  const bw = Math.max(...pts.map((p) => p[0])) + m - bx;
  const bh = Math.max(...pts.map((p) => p[1])) + m - by;
  const c = canvas(bw, bh);
  const g = c.getContext("2d");
  g.translate(-bx, -by);
  draw(g);
  if (ol) outline(c);
  if (shadow) {
    g.globalCompositeOperation = "destination-over";
    const e = 0.05;
    floorRect(g, fp[0] + 0.06, fp[1] + 0.14, fp[2] + 0.06, fp[3] + 0.14, "rgba(70,45,20,0.2)");
    floorRect(g, fp[0] - e, fp[1] + e, fp[2] - e, fp[3] + e, "rgba(70,45,20,0.08)");
    g.globalCompositeOperation = "source-over";
  }
  return {
    img: c,
    x: bx,
    y: by,
    x0: sort[0],
    x1: sort[1],
    y0: sort[2],
    y1: sort[3],
    z,
    sx0: bx,
    sy0: by,
    sx1: bx + c.width,
    sy1: by + c.height,
  };
}

// Desenha um sprite já contornado dentro de outro (para itens sobre a mesa ganharem contorno próprio).
export function stamp(g, fp, h, draw) {
  const s = makeSprite({ fp, h, draw, shadow: false });
  g.drawImage(s.img, s.x, s.y);
}

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
