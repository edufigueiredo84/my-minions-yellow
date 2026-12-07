// Planta da sala, mobília e paredes. Tudo desenhado em código, em pixel art isométrico.
import {
  ROOM_W as W,
  ROOM_D as D,
  WALL_H as H,
  BUF_W,
  BUF_H,
  iso,
  box,
  canvas,
  disc,
  ellipse,
  fillPoly,
  floorRect,
  line,
  makeSprite,
  mat,
  planePx,
  planeX,
  planeY,
  rng,
  shade,
  stamp,
} from "./iso.js";

export const DESK_Z = 26;

// Mesa única: 3 lugares de cada lado. Norte olha para +y (frente para a câmera), sul para -y (de costas).
export const SEATS = [
  { tile: [5, 4], pos: [5.5, 4.52], face: [0, 1], row: "n" },
  { tile: [7, 4], pos: [7.5, 4.52], face: [0, 1], row: "n" },
  { tile: [9, 4], pos: [9.5, 4.52], face: [0, 1], row: "n" },
  { tile: [5, 7], pos: [5.5, 7.48], face: [0, -1], row: "s" },
  { tile: [7, 7], pos: [7.5, 7.48], face: [0, -1], row: "s" },
  { tile: [9, 7], pos: [9.5, 7.48], face: [0, -1], row: "s" },
];

const BLOCK = new Set();
const blockT = (i, j) => BLOCK.add(`${i},${j}`);
for (let i = 4; i <= 10; i++) for (const j of [5, 6]) blockT(i, j);
SEATS.forEach((s) => blockT(...s.tile));
[
  [0, 0], [0, 1], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [0, 8], [0, 10],
  [10, 0], [11, 0], [12, 0], [13, 0],
  [2, 7], [2, 8], [2, 10],
  [13, 5], [13, 6], [13, 10],
].forEach((t) => blockT(...t));

export const isBlocked = ([i, j]) =>
  i < 0 || j < 0 || i >= W || j >= D || BLOCK.has(`${i},${j}`);

export const SPOTS = {
  coffee: [
    { tile: [10, 1], face: [0, -1] },
    { tile: [11, 1], face: [0, -1] },
    { tile: [12, 1], face: [0, -1] },
  ],
  water: [
    { tile: [1, 1], face: [-1, 0] },
    { tile: [1, 2], face: [-1, -1] },
  ],
  lounge: [
    { tile: [0, 6], pos: [0.64, 6.95], face: [1, 0], sit: true },
    { tile: [0, 8], pos: [0.64, 8.05], face: [1, 0], sit: true },
    { tile: [2, 10], pos: [2.5, 10.42], face: [1, -0.3], sit: true },
    { tile: [1, 7], face: [-1, 0] },
  ],
};

export function visitorTiles(seat) {
  const [i, j] = seat.tile;
  return seat.row === "n"
    ? [[i - 1, j], [i + 1, j], [i, j - 1], [i - 1, j - 1], [i + 1, j - 1]]
    : [[i - 1, j], [i + 1, j], [i, j + 1], [i - 1, j + 1], [i + 1, j + 1]];
}

// Telas dos monitores virados para a câmera (fileira sul), animadas a cada quadro.
export const SCREENS = [3, 4, 5].map((n, k) => {
  const i = 5 + 2 * k;
  return { n, x0: i + 0.12, x1: i + 0.88, y: 6.225, z0: DESK_Z + 8, z1: DESK_Z + 25 };
});

const METAL = mat("#9aa3ad");
const DARK = mat("#3a4049");

// ---------- mobília ----------

function plant(g, x, y, size, seed, tall = false) {
  const potH = Math.round(12 * size);
  const pw = 0.42 * size;
  box(g, x - pw / 2, y - pw / 2, 0, pw, pw, potH, mat("#c46a3a"));
  box(g, x - pw / 2 - 0.03, y - pw / 2 - 0.03, potH, pw + 0.06, pw + 0.06, 3, mat("#d9824c"));
  fillPoly(g, [iso(x - pw / 2 + 0.02, y - pw / 2 + 0.02, potH + 3), iso(x + pw / 2, y - pw / 2 + 0.02, potH + 3), iso(x + pw / 2, y + pw / 2, potH + 3), iso(x - pw / 2 + 0.02, y + pw / 2, potH + 3)], "#5b3b22");
  const [cx, cy] = iso(x, y, potH + 3);
  const R = rng(seed);
  const n = tall ? 11 : 7;
  const spread = (tall ? 13 : 15) * size;
  const height = (tall ? 70 : 34) * size;
  const leaves = [];
  for (let k = 0; k < n; k++) {
    const t = k / (n - 1);
    leaves.push({
      x: cx + (R() - 0.5) * 2 * spread * (tall ? 0.55 + 0.45 * Math.sin(t * Math.PI) : 1),
      y: cy - 6 - t * height + (R() - 0.5) * 6,
      r: Math.round((tall ? 6 : 7) * size + R() * 3),
    });
  }
  for (const l of leaves) line(g, [cx, cy - 2], [Math.round(l.x), Math.round(l.y)], "#4f6a2c");
  for (const l of leaves) disc(g, l.x, l.y, l.r, "#3f7a3a");
  for (const l of leaves) disc(g, l.x - 1, l.y - 2, l.r - 2, "#5c9c46");
  for (const l of leaves) disc(g, l.x - 2, l.y - 3, Math.max(1, l.r - 5), "#86c25e");
}

function keyboard(g, x, y) {
  const z = DESK_Z;
  box(g, x, y, z, 0.66, 0.2, 1.5, mat("#e6eaee"));
  for (const yy of [y + 0.06, y + 0.12])
    line(g, iso(x + 0.05, yy, z + 1.5), iso(x + 0.6, yy, z + 1.5), "#b9c0c8");
}

function mug(g, x, y, color) {
  box(g, x, y, DESK_Z, 0.13, 0.13, 7, mat(color));
  fillPoly(g, [iso(x + 0.02, y + 0.02, DESK_Z + 7), iso(x + 0.11, y + 0.02, DESK_Z + 7), iso(x + 0.11, y + 0.11, DESK_Z + 7), iso(x + 0.02, y + 0.11, DESK_Z + 7)], "#5a341a");
  const [hx, hy] = iso(x + 0.13, y + 0.07, DESK_Z + 5);
  g.fillStyle = shade(color, -0.25);
  g.fillRect(hx + 1, hy - 1, 2, 3);
}

function monitorBack(g, i, y) {
  box(g, i + 0.42, y + 0.08, DESK_Z, 0.16, 0.1, 6, DARK);
  box(g, i + 0.06, y, DESK_Z + 5, 0.88, 0.1, 22, mat("#3b414b", { edge: "#5a626e" }));
  const [lx, ly] = iso(i + 0.5, y + 0.1, DESK_Z + 17);
  g.fillStyle = "#f6ce52";
  g.fillRect(lx - 1, ly - 1, 3, 2);
}

function monitorFront(g, i, y) {
  box(g, i + 0.42, y - 0.02, DESK_Z, 0.16, 0.12, 6, DARK);
  box(g, i + 0.06, y - 0.1, DESK_Z + 5, 0.88, 0.1, 22, mat("#2c3139", { left: "#22262d", edge: "#4b525d" }));
  planeX(g, i + 0.12, i + 0.88, y, DESK_Z + 8, DESK_Z + 25, "#0f1a22");
}

function deskSprite(people) {
  const T = DESK_Z;
  return makeSprite({
    fp: [4, 11, 5, 7],
    h: 64,
    draw: (g) => {
      const leg = mat("#6b4a33");
      for (const [x, y] of [[4.08, 5.08], [10.77, 5.08], [4.08, 6.77], [10.77, 6.77]])
        box(g, x, y, 0, 0.15, 0.15, T - 3, leg);
      box(g, 4.45, 5.92, 3, 6.1, 0.16, T - 7, mat("#a86d3a"));
      box(g, 4, 5, T - 3, 7, 2, 3, mat("#d4914c", { top: "#e8b072", edge: "#f7d39c" }));
      for (const yy of [5.42, 5.8, 6.3, 6.62])
        line(g, iso(4.2, yy, T), iso(10.8, yy, T), "#dea464");

      // lado norte (itens mais ao fundo primeiro)
      stamp(g, [4.1, 4.5, 5.12, 5.45], T + 10, (s) => {
        box(s, 4.14, 5.15, T, 0.3, 0.24, 6, mat("#fbfbf7"));
        box(s, 4.16, 5.17, T + 6, 0.28, 0.2, 2, mat("#f1f1ea"));
      });
      stamp(g, [10.5, 10.95, 5.1, 5.5], T + 30, (s) => {
        box(s, 10.58, 5.2, T, 0.26, 0.22, 2, DARK);
        box(s, 10.68, 5.28, T + 2, 0.05, 0.05, 18, METAL);
        box(s, 10.55, 5.22, T + 18, 0.3, 0.22, 7, mat("#f6ce52"));
      });
      [0, 1, 2].forEach((k) => {
        const i = 5 + 2 * k;
        const p = people[k];
        stamp(g, [i + 0.15, i + 0.82, 5.14, 5.36], T + 4, (s) => keyboard(s, i + 0.16, 5.15));
        stamp(g, [i + 0.88, i + 1.05, 5.16, 5.34], T + 4, (s) => box(s, i + 0.9, 5.18, T, 0.1, 0.14, 2, mat("#dfe3e7")));
        stamp(g, [i - 0.3, i - 0.12, 5.2, 5.38], T + 9, (s) => mug(s, i - 0.28, 5.22, p.mug));
        if (p.extra === "duck")
          stamp(g, [i + 1.1, i + 1.35, 5.2, 5.45], T + 12, (s) => {
            box(s, i + 1.12, 5.24, T, 0.2, 0.16, 6, mat("#f6ce52"));
            box(s, i + 1.13, 5.25, T + 6, 0.1, 0.1, 5, mat("#f6ce52"));
            const [bx, by] = iso(i + 1.13, 5.3, T + 8);
            s.fillStyle = "#e8792f";
            s.fillRect(bx - 3, by, 3, 1);
          });
        if (p.extra === "can")
          stamp(g, [i + 1.1, i + 1.3, 5.2, 5.4], T + 12, (s) => box(s, i + 1.12, 5.22, T, 0.11, 0.11, 9, mat("#3fbf7f")));
        if (p.extra === "papers")
          stamp(g, [i + 1.05, i + 1.45, 5.15, 5.45], T + 6, (s) => {
            box(s, i + 1.08, 5.18, T, 0.34, 0.24, 3, mat("#ffffff"));
            box(s, i + 1.1, 5.2, T + 3, 0.3, 0.2, 1, mat("#f6ce52"));
          });
      });
      [0, 1, 2].forEach((k) => stamp(g, [5 + 2 * k, 6 + 2 * k, 5.55, 5.9], T + 30, (s) => monitorBack(s, 5 + 2 * k, 5.6)));

      // divisória amarela no meio da mesa
      stamp(g, [4.2, 10.8, 5.94, 6.06], T + 20, (s) => {
        box(s, 4.2, 5.95, T, 6.6, 0.1, 15, mat("#f2c440"));
        box(s, 4.2, 5.95, T + 15, 6.6, 0.1, 2, mat("#2f3a35"));
        for (const x of [6.33, 8.66]) line(s, iso(x, 6.05, T + 1), iso(x, 6.05, T + 14), "#d7a92c");
      });

      // lado sul (telas viradas para a câmera)
      [3, 4, 5].forEach((n, k) => {
        const i = 5 + 2 * k;
        const p = people[n];
        stamp(g, [i, i + 1, 6.1, 6.25], T + 30, (s) => monitorFront(s, i, 6.225));
        if (p.extra === "tablet")
          stamp(g, [i + 1.0, i + 1.45, 6.4, 6.75], T + 5, (s) => {
            box(s, i + 1.02, 6.44, T, 0.38, 0.26, 1, mat("#2b2f36"));
            line(s, iso(i + 1.08, 6.66, T + 1), iso(i + 1.3, 6.5, T + 6), "#f6ce52");
          });
        if (p.extra === "notebook")
          stamp(g, [i + 1.0, i + 1.45, 6.4, 6.8], T + 4, (s) => {
            box(s, i + 1.02, 6.45, T, 0.36, 0.28, 2, mat("#4f8fc0"));
            box(s, i + 1.06, 6.48, T + 2, 0.3, 0.22, 1, mat("#fbfbf7"));
          });
        if (p.extra === "succulent")
          stamp(g, [i + 1.05, i + 1.35, 6.4, 6.7], T + 20, (s) => {
            box(s, i + 1.08, 6.46, T, 0.18, 0.18, 6, mat("#ffffff"));
            const [cx, cy] = iso(i + 1.17, 6.55, T + 7);
            disc(s, cx, cy - 2, 4, "#3f7a3a");
            disc(s, cx - 1, cy - 3, 2, "#86c25e");
          });
        stamp(g, [i + 0.15, i + 0.82, 6.54, 6.76], T + 4, (s) => keyboard(s, i + 0.16, 6.55));
        stamp(g, [i + 0.88, i + 1.05, 6.56, 6.74], T + 4, (s) => box(s, i + 0.9, 6.58, T, 0.1, 0.14, 2, mat("#dfe3e7")));
        stamp(g, [i - 0.32, i - 0.14, 6.6, 6.78], T + 9, (s) => mug(s, i - 0.3, 6.62, p.mug));
      });
      stamp(g, [4.1, 4.5, 6.45, 6.85], T + 40, (s) => plant(s, 4.3, 6.65, 0.7, 11));
    },
  });
}

function chairSprites(seat, person) {
  const [i, j] = seat.tile;
  const col = person.color;
  const seatM = mat(shade(col, -0.35));
  const backM = mat(col);
  const base = (g) => {
    box(g, i + 0.22, j + 0.46, 0, 0.56, 0.08, 2, DARK);
    box(g, i + 0.46, j + 0.22, 0, 0.08, 0.56, 2, DARK);
    box(g, i + 0.46, j + 0.46, 2, 0.08, 0.08, 8, METAL);
  };
  const seatTop = (g) => box(g, i + 0.2, j + 0.2, 10, 0.6, 0.6, 4, seatM);
  if (seat.row === "n")
    return [
      makeSprite({
        fp: [i + 0.2, i + 0.8, j + 0.1, j + 0.8],
        sort: [i + 0.2, i + 0.8, j, j + 0.28],
        h: 40,
        draw: (g) => {
          base(g);
          box(g, i + 0.46, j + 0.14, 10, 0.08, 0.08, 8, METAL);
          box(g, i + 0.2, j + 0.1, 16, 0.6, 0.12, 20, backM);
          seatTop(g);
        },
      }),
    ];
  return [
    makeSprite({
      fp: [i + 0.2, i + 0.8, j + 0.2, j + 0.8],
      sort: [i + 0.2, i + 0.8, j, j + 0.22],
      h: 16,
      draw: (g) => {
        base(g);
        seatTop(g);
      },
    }),
    makeSprite({
      fp: [i + 0.2, i + 0.8, j + 0.74, j + 0.9],
      sort: [i + 0.2, i + 0.8, j + 0.72, j + 1],
      h: 40,
      shadow: false,
      draw: (g) => {
        box(g, i + 0.46, j + 0.78, 10, 0.08, 0.08, 4, METAL);
        box(g, i + 0.25, j + 0.78, 14, 0.5, 0.1, 10, backM);
      },
    }),
  ];
}

function coffeeCounter() {
  return makeSprite({
    fp: [10.02, 13, 0.04, 0.98],
    h: 70,
    draw: (g) => {
      box(g, 10.05, 0.06, 0, 2.92, 0.88, 27, mat("#b8743c"));
      for (const x of [11.02, 12.0]) line(g, iso(x, 0.94, 3), iso(x, 0.94, 24), "#7f4c22");
      for (const x of [10.9, 11.15, 11.88, 12.12]) {
        const [hx, hy] = iso(x, 0.94, 18);
        g.fillStyle = "#f2e3c8";
        g.fillRect(hx, hy, 1, 3);
      }
      box(g, 10.02, 0.04, 27, 2.98, 0.94, 3, mat("#ece6dc", { edge: "#ffffff" }));
      const T = 30;
      stamp(g, [10.2, 10.85, 0.1, 0.8], T + 40, (s) => {
        box(s, 10.25, 0.15, T, 0.56, 0.5, 26, mat("#3a3f47", { edge: "#5f6772" }));
        box(s, 10.33, 0.2, T + 26, 0.38, 0.34, 7, mat("#6b4226"));
        box(s, 10.36, 0.62, T + 5, 0.32, 0.06, 6, mat("#1e2227"));
        box(s, 10.42, 0.52, T, 0.14, 0.14, 5, mat("#ffffff"));
        const [lx, ly] = iso(10.66, 0.65, T + 19);
        s.fillStyle = "#ff5a4f";
        s.fillRect(lx, ly, 2, 1);
        s.fillStyle = "#7ee0a1";
        s.fillRect(lx - 5, ly + 2, 2, 1);
      });
      stamp(g, [11.1, 11.45, 0.25, 0.6], T + 20, (s) => {
        for (let k = 0; k < 3; k++) box(s, 11.15, 0.32, T + k * 4, 0.14, 0.14, 4, mat(k === 1 ? "#f6ce52" : "#ffffff"));
      });
      stamp(g, [11.5, 11.8, 0.3, 0.6], T + 14, (s) => {
        box(s, 11.55, 0.35, T, 0.18, 0.18, 8, mat("#e9eef2"));
        box(s, 11.57, 0.37, T + 8, 0.14, 0.14, 2, mat("#f6ce52"));
      });
      stamp(g, [12.05, 12.9, 0.1, 0.8], T + 20, (s) => {
        box(s, 12.1, 0.15, T, 0.72, 0.56, 16, mat("#d7dce1"));
        planeX(s, 12.16, 12.6, 0.71, T + 3, T + 13, "#26313b");
        planeX(s, 12.66, 12.78, 0.71, T + 4, T + 12, "#9aa3ad");
      });
    },
  });
}

function fridge() {
  return makeSprite({
    fp: [13.05, 13.95, 0.08, 0.96],
    h: 72,
    draw: (g) => {
      box(g, 13.05, 0.08, 0, 0.9, 0.86, 66, mat("#e9eff3", { edge: "#ffffff" }));
      line(g, iso(13.95, 0.1, 44), iso(13.95, 0.94, 44), "#b8c2ca");
      line(g, iso(13.05, 0.94, 44), iso(13.95, 0.94, 44), "#b8c2ca");
      for (const [z0, z1] of [[48, 60], [22, 38]]) line(g, iso(13.95, 0.2, z0), iso(13.95, 0.2, z1), "#8b96a0");
      const mags = [["#f6ce52", 13.95, 0.55, 54], ["#e0705a", 13.95, 0.7, 30], ["#4f8fc0", 13.95, 0.4, 26]];
      for (const [c, x, y, z] of mags) {
        const [mx, my] = iso(x, y, z);
        g.fillStyle = c;
        g.fillRect(mx, my, 3, 3);
      }
    },
  });
}

function waterCooler() {
  return makeSprite({
    fp: [0.14, 0.8, 1.18, 1.86],
    h: 66,
    draw: (g) => {
      box(g, 0.18, 1.22, 0, 0.56, 0.56, 34, mat("#e8eef2", { edge: "#ffffff" }));
      planeY(g, 0.74, 1.35, 1.66, 18, 28, "#c8d2da");
      const [t1x, t1y] = iso(0.74, 1.42, 24);
      g.fillStyle = "#3d8fd6";
      g.fillRect(t1x, t1y, 2, 3);
      const [t2x, t2y] = iso(0.74, 1.6, 24);
      g.fillStyle = "#e0705a";
      g.fillRect(t2x, t2y, 2, 3);
      box(g, 0.24, 1.28, 34, 0.44, 0.44, 20, mat("#8fcdf0", { top: "#a9dcf6", edge: "#d6f0fc" }));
      box(g, 0.36, 1.4, 54, 0.2, 0.2, 3, mat("#3d8fd6"));
      line(g, iso(0.68, 1.36, 38), iso(0.68, 1.36, 50), "#e4f5fd");
    },
  });
}

function bookshelf() {
  return makeSprite({
    fp: [0.05, 0.62, 3.05, 4.95],
    h: 80,
    draw: (g) => {
      const wood = mat("#8a5a3a", { edge: "#b07a52" });
      box(g, 0.05, 3.05, 0, 0.55, 1.9, 76, wood);
      const R = rng(42);
      const colors = ["#e0705a", "#4f8fc0", "#f6ce52", "#3f9a6a", "#9b6bc2", "#f2f2ea", "#2f3a35", "#e98fb0"];
      for (const z of [4, 22, 40, 58]) {
        planeY(g, 0.6, 3.12, 4.88, z, z + 16, "#4e321e");
        let y = 3.14;
        while (y < 4.8) {
          const w = 0.05 + R() * 0.06;
          if (R() < 0.12) {
            y += 0.12;
            continue;
          }
          const h = 10 + Math.floor(R() * 5);
          if (y + w > 4.86) break;
          box(g, 0.12, y, z, 0.44, w, h, mat(colors[Math.floor(R() * colors.length)], { edge: false }));
          y += w + 0.005;
        }
        box(g, 0.05, 3.05, z - 2, 0.58, 1.9, 2, wood);
      }
    },
  });
}

function floorLamp() {
  return makeSprite({
    fp: [0.3, 0.72, 5.28, 5.72],
    h: 84,
    draw: (g) => {
      box(g, 0.38, 5.38, 0, 0.24, 0.24, 2, DARK);
      box(g, 0.48, 5.48, 2, 0.05, 0.05, 58, METAL);
      box(g, 0.32, 5.32, 58, 0.38, 0.38, 16, mat("#fff3c4", { edge: "#ffffff" }));
    },
  });
}

function sofaSprites() {
  const body = mat("#e7ad2c", { edge: "#ffd76a" });
  const back = mat("#f0bb3a", { edge: "#ffe08a" });
  return [
    makeSprite({
      fp: [0.1, 0.98, 6.2, 8.8],
      sort: [0.1, 0.42, 6.2, 8.55],
      h: 40,
      draw: (g) => {
        box(g, 0.12, 6.2, 0, 0.86, 2.6, 12, body);
        line(g, iso(0.42, 7.5, 12), iso(0.98, 7.5, 12), "#c98d17");
        box(g, 0.1, 6.2, 12, 0.3, 2.6, 22, back);
        box(g, 0.1, 6.2, 12, 0.88, 0.25, 9, body);
        box(g, 0.42, 6.55, 12, 0.14, 0.38, 11, mat("#2f5a46"));
        box(g, 0.42, 7.75, 12, 0.14, 0.38, 11, mat("#e0705a"));
      },
    }),
    makeSprite({
      fp: [0.1, 0.98, 8.55, 8.8],
      h: 24,
      shadow: false,
      draw: (g) => box(g, 0.1, 8.55, 12, 0.88, 0.25, 9, body),
    }),
  ];
}

function coffeeTable() {
  return makeSprite({
    fp: [2.1, 2.92, 7.2, 8.62],
    h: 30,
    draw: (g) => {
      const leg = mat("#5b3b22");
      for (const [x, y] of [[2.14, 7.24], [2.8, 7.24], [2.14, 8.48], [2.8, 8.48]]) box(g, x, y, 0, 0.08, 0.08, 8, leg);
      box(g, 2.1, 7.2, 8, 0.82, 1.42, 3, mat("#7a5233", { top: "#94653f" }));
      box(g, 2.3, 7.4, 11, 0.4, 0.3, 1, mat("#4f8fc0"));
      box(g, 2.34, 7.42, 12, 0.32, 0.25, 1, mat("#f6ce52"));
      box(g, 2.55, 8.05, 11, 0.13, 0.13, 6, mat("#ffffff"));
      box(g, 2.25, 8.15, 11, 0.13, 0.13, 6, mat("#e0705a"));
    },
  });
}

function beanbag() {
  return makeSprite({
    fp: [2.12, 2.88, 10.08, 10.88],
    sort: [2.12, 2.88, 10.0, 10.22],
    h: 22,
    draw: (g) => {
      const [cx, cy] = iso(2.5, 10.5, 0);
      ellipse(g, cx, cy - 4, 15, 7, "#c99a1e");
      ellipse(g, cx, cy - 8, 15, 8, "#f2c440");
      ellipse(g, cx - 3, cy - 12, 8, 4, "#ffd96b");
      ellipse(g, cx + 5, cy - 6, 6, 3, "#e0b02f");
    },
  });
}

function printerCabinet() {
  return makeSprite({
    fp: [13.1, 13.92, 5.1, 6.92],
    h: 54,
    draw: (g) => {
      box(g, 13.1, 5.1, 0, 0.8, 1.8, 26, mat("#cfd5db", { edge: "#eef1f4" }));
      for (const z of [9, 18]) line(g, iso(13.9, 5.15, z), iso(13.9, 6.85, z), "#9aa4ad");
      for (const z of [5, 14, 23]) {
        const [hx, hy] = iso(13.9, 6.0, z);
        g.fillStyle = "#6f7a85";
        g.fillRect(hx, hy, 4, 1);
      }
      box(g, 13.2, 5.3, 26, 0.62, 0.95, 14, mat("#f1f3f5", { edge: "#ffffff" }));
      box(g, 13.25, 5.4, 40, 0.5, 0.75, 1, mat("#30363e"));
      box(g, 13.3, 5.45, 41, 0.4, 0.6, 2, mat("#ffffff"));
      const [lx, ly] = iso(13.82, 6.1, 36);
      g.fillStyle = "#3fbf7f";
      g.fillRect(lx, ly, 2, 1);
      box(g, 13.25, 6.45, 26, 0.5, 0.35, 3, mat("#ffffff"));
    },
  });
}

const plantSprite = (x, y, size, seed, tall) =>
  makeSprite({
    fp: [x - 0.3, x + 0.3, y - 0.3, y + 0.3],
    h: tall ? 110 : 64,
    draw: (g) => plant(g, x, y, size, seed, tall),
  });

// ---------- fundo (piso, paredes e o que está pendurado nelas) ----------

function skyAt(date) {
  const h = date.getHours() + date.getMinutes() / 60;
  if (h >= 6 && h < 8) return { bands: ["#9ec9ea", "#c4dcf0", "#f5d7b5", "#f8c79a"], night: false };
  if (h >= 8 && h < 16.5) return { bands: ["#5eb0e8", "#7cc0ee", "#9ccff3", "#bfe2f8"], night: false };
  if (h >= 16.5 && h < 18.5) return { bands: ["#6f97cf", "#d98d7a", "#f0a97a", "#f7cf8e"], night: false };
  return { bands: ["#121a33", "#18234a", "#1f2d58", "#283a68"], night: true };
}

function drawBackground(g, { logo, now, people }) {
  const t = 0.25;
  const PT = 10;
  // base da sala
  fillPoly(g, [iso(0, D, 0), iso(W, D, 0), iso(W, D, -PT), iso(0, D, -PT)], "#a57c48");
  fillPoly(g, [iso(W, 0, 0), iso(W, D, 0), iso(W, D, -PT), iso(W, 0, -PT)], "#86643a");
  line(g, iso(0, D, -PT), iso(W, D, -PT), "#5f4425");
  line(g, iso(W, 0, -PT), iso(W, D, -PT), "#5f4425");
  // piso
  for (let i = 0; i < W; i++)
    for (let j = 0; j < D; j++) floorRect(g, i, i + 1, j, j + 1, (i + j) % 2 ? "#e9d6ab" : "#e3cea0");
  for (let i = 0; i <= W; i++) line(g, iso(i, 0), iso(i, D), "#d4bd8c");
  for (let j = 0; j <= D; j++) line(g, iso(0, j), iso(W, j), "#d4bd8c");
  line(g, iso(0, D), iso(W, D), "#c7ad78");
  line(g, iso(W, 0), iso(W, D), "#c7ad78");

  // tapete da mesa
  floorRect(g, 3.3, 11.7, 3.3, 8.7, "#244a39");
  floorRect(g, 3.42, 11.58, 3.42, 8.58, "#f2c440");
  floorRect(g, 3.56, 11.44, 3.56, 8.44, "#2d5a45");
  for (let x = 4; x < 11.4; x += 0.5) {
    const [px, py] = iso(x, 8.5, 0);
    g.fillStyle = "#f2c440";
    g.fillRect(px, py, 1, 1);
  }
  // tapete do lounge
  for (let k = 0; k < 9; k++) floorRect(g, 0.5, 3.0, 5.9 + k * 0.5, 6.4 + k * 0.5, k % 2 ? "#f4e3b5" : "#ecc96a");
  line(g, iso(0.5, 10.4), iso(3.0, 10.4), "#c79a3b");
  line(g, iso(3.0, 5.9), iso(3.0, 10.4), "#c79a3b");

  // paredes
  planeY(g, 0, 0, D, 0, H, "#efe5cf");
  planeX(g, 0, W, 0, 0, H, "#f6eedc");
  planeY(g, 0, 0, D, 0, 44, "#a9c2a3");
  planeX(g, 0, W, 0, 0, 44, "#b6cdb0");
  planeY(g, 0, 0, D, 44, 47, "#f8f3e6");
  planeX(g, 0, W, 0, 44, 47, "#ffffff");
  planeY(g, 0, 0, D, 0, 6, "#6f5a3e");
  planeX(g, 0, W, 0, 0, 6, "#6f5a3e");
  for (let j = 0.5; j < D; j += 0.5) line(g, iso(0, j, 7), iso(0, j, 43), "#9db795");
  for (let i = 0.5; i < W; i += 0.5) line(g, iso(i, 0, 7), iso(i, 0, 43), "#aac3a3");
  line(g, iso(0, 0, 0), iso(0, 0, H), "#d8ccb0");
  // topo e pontas das paredes
  fillPoly(g, [iso(-t, -t, H), iso(-t, D, H), iso(0, D, H), iso(0, 0, H)], "#c6b089");
  fillPoly(g, [iso(-t, -t, H), iso(W, -t, H), iso(W, 0, H), iso(0, 0, H)], "#cdb892");
  fillPoly(g, [iso(-t, D, H), iso(0, D, H), iso(0, D, -PT), iso(-t, D, -PT)], "#b49b6f");
  fillPoly(g, [iso(W, -t, H), iso(W, 0, H), iso(W, 0, -PT), iso(W, -t, -PT)], "#97805a");
  line(g, iso(-t, -t, H), iso(-t, D, H), "#8a7550");
  line(g, iso(-t, -t, H), iso(W, -t, H), "#8a7550");
  line(g, iso(-t, D, H), iso(-t, D, -PT), "#8a7550");
  line(g, iso(W, -t, H), iso(W, -t, -PT), "#7a6646");

  // janela (parede esquerda), céu de acordo com a hora
  const sky = skyAt(now);
  const wy0 = 5.4;
  const wy1 = 8.6;
  planeY(g, 0, wy0 - 0.08, wy1 + 0.08, 48, 118, "#b7a98c");
  planeY(g, 0, wy0, wy1, 50, 116, "#fbf8f1");
  const bandH = 15;
  sky.bands.forEach((c, k) => planeY(g, 0, wy0 + 0.1, wy1 - 0.1, 113 - (k + 1) * bandH, 113 - k * bandH, c));
  {
    const [X0, Y0] = iso(0, wy1 - 0.1, 113);
    const R = rng(7);
    if (sky.night) {
      for (let k = 0; k < 22; k++) planePx(g, X0, Y0, -1, Math.floor(R() * 94), Math.floor(R() * 40), 1, 1, R() < 0.3 ? "#f6ce52" : "#e8eefc");
      planePx(g, X0, Y0, -1, 70, 6, 6, 6, "#f4f1d8");
      planePx(g, X0, Y0, -1, 72, 6, 4, 4, sky.bands[0]);
    } else {
      for (const [u, v] of [[12, 10], [58, 6], [36, 22]]) {
        planePx(g, X0, Y0, -1, u, v, 14, 3, "#ffffff");
        planePx(g, X0, Y0, -1, u + 3, v - 2, 7, 2, "#ffffff");
      }
    }
    // silhueta de prédios
    let u = 0;
    const R2 = rng(3);
    while (u < 98) {
      const w = 8 + Math.floor(R2() * 9);
      const h = 10 + Math.floor(R2() * 22);
      planePx(g, X0, Y0, -1, u, 60 - h, Math.min(w, 98 - u), h, sky.night ? "#0d1428" : "#7f9db7");
      for (let wy = 60 - h + 3; wy < 58; wy += 5)
        for (let wx = u + 2; wx < u + w - 2; wx += 4)
          if (R2() < (sky.night ? 0.45 : 0.25)) planePx(g, X0, Y0, -1, wx, wy, 2, 2, sky.night ? "#f6ce52" : "#b9d3e6");
      u += w + 1;
    }
  }
  for (const y of [6.45, 7.55]) planeY(g, 0, y - 0.04, y + 0.04, 50, 116, "#fbf8f1");
  planeY(g, 0, wy0, wy1, 81, 84, "#fbf8f1");
  box(g, 0, wy0 - 0.12, 45, 0.22, wy1 - wy0 + 0.24, 5, mat("#f4efe4", { edge: "#ffffff" }));
  // cortinas
  for (const [a, b] of [[wy0 - 0.5, wy0 + 0.05], [wy1 - 0.05, wy1 + 0.5]]) {
    planeY(g, 0.03, a, b, 40, 124, "#f2c440");
    for (let y = a + 0.12; y < b; y += 0.14) line(g, iso(0.03, y, 41), iso(0.03, y, 123), "#d9a92a");
  }
  box(g, 0, wy0 - 0.6, 122, 0.12, wy1 - wy0 + 1.2, 3, mat("#6b4a33"));

  // quadro da pipa (acima da estante)
  planeY(g, 0, 2.95, 4.85, 84, 124, "#2f3a35");
  planeY(g, 0, 3.02, 4.78, 87, 121, "#fff6dc");
  {
    const [X0, Y0] = iso(0, 4.78, 121);
    const kite = [
      "......Y.....",
      ".....YYy....",
      "....YYYyy...",
      "...YYYYyyy..",
      "..YYYYYyyyy.",
      "...KKKKkkk..",
      "....KKKkk...",
      ".....KKk....",
      "......k.....",
      "......r.....",
      ".....r......",
      "....rr......",
      ".....r......",
      "......rr....",
      ".......r....",
    ];
    const cols = { Y: "#f6ce52", y: "#e0a92a", K: "#f2c440", k: "#d99a1e", r: "#e0705a" };
    kite.forEach((row, v) =>
      [...row].forEach((ch, uu) => {
        if (cols[ch]) planePx(g, X0, Y0, -1, 20 + uu * 2, 3 + v * 2, 2, 2, cols[ch]);
      }),
    );
  }

  // quadro branco (kanban com quem está livre e quem está em missão)
  const qx0 = 1.0;
  const qx1 = 4.3;
  planeX(g, qx0 - 0.05, qx1 + 0.05, 0, 50, 108, "#7e8790");
  planeX(g, qx0, qx1, 0, 52, 106, "#fbfcfd");
  const colW = (qx1 - qx0) / 3;
  for (let k = 1; k < 3; k++) line(g, iso(qx0 + colW * k, 0, 54), iso(qx0 + colW * k, 0, 104), "#d6dbe0");
  // colunas: livres, em andamento, feito (decorativa)
  const busy = people.filter((p) => p.task).length;
  const counts = [people.length - busy, busy, 4];
  const noteC = ["#f6ce52", "#9ad0f5", "#a8e0a0"];
  ["#e0705a", "#f6ce52", "#3fbf7f"].forEach((c, k) => {
    const [X0, Y0] = iso(qx0 + colW * k, 0, 104);
    planePx(g, X0, Y0, 1, 6, 1, 20, 2, c);
    for (let n = 0; n < counts[k]; n++)
      planePx(g, X0, Y0, 1, 4 + (n % 3) * 11, 7 + Math.floor(n / 3) * 11, 9, 8, n % 4 === 3 ? "#f5a3b8" : noteC[k]);
  });
  box(g, qx0 + 0.9, 0, 48, 1.4, 0.12, 2, mat("#9aa3ad"));

  // painel com a logo
  const lx0 = 4.75;
  const lx1 = 9.05;
  planeX(g, lx0, lx1, 0, 54, 112, "#284f3d");
  planeX(g, lx0 + 0.07, lx1 - 0.07, 0, 57, 109, "#fffaf0");
  planeX(g, lx0 + 0.07, lx1 - 0.07, 0, 57, 62, "#f6ce52");
  if (logo) {
    const [X0, Y0] = iso(lx0 + 0.07, 0, 109);
    const innerW = (lx1 - lx0 - 0.14) * 32;
    const w = 118;
    const h = (w * 41) / 156;
    g.save();
    g.setTransform(1, 0.5, 0, 1, X0, Y0);
    g.drawImage(logo, (innerW - w) / 2, 9, w, h);
    g.restore();
  }

  // relógio de parede com a hora real
  {
    const [Xc, Yc] = iso(9.55, 0, 100);
    const R = 11;
    const plot = (u, v, col) => {
      g.fillStyle = col;
      g.fillRect(Xc + u, Yc + Math.round(u * 0.5) + v, 1, 1);
    };
    for (let u = -R - 1; u <= R + 1; u++)
      for (let v = -R - 1; v <= R + 1; v++) {
        const d = Math.hypot(u, v);
        if (d <= R + 1.2) plot(u, v, d > R - 0.8 ? "#2f3a35" : "#fffdf6");
      }
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      plot(Math.round(Math.sin(a) * (R - 2.5)), Math.round(-Math.cos(a) * (R - 2.5)), k % 3 ? "#b7b1a1" : "#2f3a35");
    }
    const hand = (ang, len, col) => {
      for (let s = 0; s <= len; s += 0.5) plot(Math.round(Math.sin(ang) * s), Math.round(-Math.cos(ang) * s), col);
    };
    const hh = (now.getHours() % 12) + now.getMinutes() / 60;
    hand((hh / 12) * Math.PI * 2, 5, "#2f3a35");
    hand((now.getMinutes() / 60) * Math.PI * 2, 8, "#2f3a35");
    plot(0, 0, "#e0705a");
  }

  // armário suspenso da copa
  box(g, 10.1, 0, 78, 2.86, 0.42, 26, mat("#d39b5c", { edge: "#f0c48e" }));
  for (const x of [11.05, 12.0]) line(g, iso(x, 0.42, 80), iso(x, 0.42, 102), "#a86d3a");
  for (const x of [10.9, 11.2, 11.85, 12.15]) {
    const [hx, hy] = iso(x, 0.42, 84);
    g.fillStyle = "#6b4a33";
    g.fillRect(hx, hy, 1, 3);
  }
  // luminária pendente sobre a copa
  planeX(g, 10.1, 12.96, 0, 76, 78, "#fff3c4");
}

export function createRoom(people) {
  const items = [
    deskSprite(people),
    ...SEATS.flatMap((s, i) => chairSprites(s, people[i])),
    coffeeCounter(),
    fridge(),
    waterCooler(),
    bookshelf(),
    floorLamp(),
    ...sofaSprites(),
    coffeeTable(),
    beanbag(),
    printerCabinet(),
    plantSprite(0.5, 0.5, 1.15, 5, true),
    plantSprite(0.5, 10.5, 1, 9, false),
    plantSprite(13.5, 10.5, 1.1, 13, true),
  ];
  const bg = canvas(BUF_W, BUF_H);
  let logo = null;
  const room = {
    bg,
    items,
    renderBackground() {
      const g = bg.getContext("2d");
      g.clearRect(0, 0, BUF_W, BUF_H);
      drawBackground(g, { logo, now: new Date(), people });
    },
    setLogo(img) {
      logo = img;
      room.renderBackground();
    },
  };
  room.renderBackground();
  return room;
}

// Conteúdo das telas: código, protótipo, descanso de tela ou bloqueio.
export function paintScreen(g, s, mode, t, seed) {
  const [X0, Y0] = iso(s.x0, s.y, s.z1);
  const w = Math.round((s.x1 - s.x0) * 32);
  const h = s.z1 - s.z0;
  const px = (u, v, ww, hh, c) => {
    if (u >= w || v >= h || v + hh <= 0) return;
    const vv = Math.max(0, v);
    planePx(g, X0, Y0, 1, u, vv, Math.min(ww, w - u), Math.min(hh - (vv - v), h - vv), c);
  };
  if (mode === "off") {
    px(0, 0, w, h, "#16222c");
    px(Math.floor(w / 2) - 2, Math.floor(h / 2) - 2, 4, 4, "#f6ce52");
    px(Math.floor(w / 2) - 5, Math.floor(h / 2) + 4, 10, 1, "#3a4a58");
    return;
  }
  if (mode === "saver") {
    px(0, 0, w, h, "#1b2b4a");
    const u = Math.round((w - 6) / 2 + Math.sin(t * 0.9 + seed) * ((w - 6) / 2));
    const v = Math.round((h - 6) / 2 + Math.cos(t * 1.3 + seed) * ((h - 6) / 2));
    px(u + 2, v, 2, 2, "#f6ce52");
    px(u, v + 2, 6, 2, "#f6ce52");
    px(u + 2, v + 4, 2, 2, "#d99a1e");
    return;
  }
  if (mode === "design") {
    px(0, 0, w, h, "#eef1f5");
    px(0, 0, w, 2, "#2f3a35");
    px(2, 4, 8, 11, "#ffffff");
    px(3, 5, 6, 3, "#f6ce52");
    px(3, 9, 6, 1, "#c9d0d8");
    px(3, 11, 4, 1, "#c9d0d8");
    px(12, 4, 9, 5, "#9ad0f5");
    px(12, 10, 9, 5, "#ffffff");
    px(13, 11, 4, 1, "#e0705a");
    const cu = 4 + Math.round((Math.sin(t * 0.7 + seed) + 1) * 8);
    const cv = 5 + Math.round((Math.cos(t * 0.9) + 1) * 4);
    px(cu, cv, 1, 2, "#111111");
    px(cu + 1, cv + 1, 1, 1, "#111111");
    return;
  }
  // código rolando
  px(0, 0, w, h, "#0f1a22");
  const R = rng(seed * 997);
  const colors = ["#7ee0a1", "#f6ce52", "#8cc8ff", "#f49ac1", "#d7dde3", "#d7dde3"];
  const lines = [];
  for (let k = 0; k < 40; k++) {
    const indent = Math.floor(R() * 3) * 2;
    const segs = [];
    let u = 1 + indent;
    const n = 1 + Math.floor(R() * 3);
    for (let q = 0; q < n; q++) {
      const len = 2 + Math.floor(R() * 6);
      segs.push([u, len, colors[Math.floor(R() * colors.length)]]);
      u += len + 1;
    }
    lines.push(segs);
  }
  const scroll = Math.floor(t * 2.2);
  for (let row = 0; row < 6; row++) {
    const segs = lines[(scroll + row) % lines.length];
    for (const [u, len, c] of segs) px(u, 1 + row * 3, len, 1, c);
  }
  if (Math.floor(t * 2) % 2) px(2, 1 + 5 * 3, 2, 1, "#ffffff");
}
