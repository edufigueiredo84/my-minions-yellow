// Bonecos em pixel art: vista de frente (3/4, olhando para baixo-esquerda) e de costas (cima-esquerda).
// A direita é obtida espelhando. Âncora nos pés.
import { canvas, outline, shade, ellipse } from "./iso.js";

export const AW = 44;
export const AH = 72;
export const AX = 22;
export const AY = 68;

const EYE = "#231f2a";
const MOUTH = "#9b4c3c";
const SHOE = "#2b2b33";
const SHOE_H = "#55556a";
const cache = new Map();

export function getSprite(p, view, pose, frame = 0, cup = "coffee") {
  const k = `${p.name}|${view}|${pose}|${frame}|${pose === "drink" ? cup : ""}`;
  let c = cache.get(k);
  if (!c) {
    c = paint(p, view, pose, frame, cup);
    cache.set(k, c);
  }
  return c;
}

function paint(p, view, pose, frame, cup) {
  const c = canvas(AW, AH);
  const g = c.getContext("2d");
  const r = (x, y, w, h, col) => {
    g.fillStyle = col;
    g.fillRect(AX + x, AY + y, w, h);
  };
  const clr = (x, y, w = 1, h = 1) => g.clearRect(AX + x, AY + y, w, h);
  const C = {
    skin: p.skin,
    skinS: shade(p.skin, -0.16),
    skinD: shade(p.skin, -0.3),
    hair: p.hair,
    hairH: shade(p.hair, 0.28),
    shirt: p.color,
    shirtS: shade(p.color, -0.22),
    shirtH: shade(p.color, 0.2),
    pants: p.pants,
    pantsS: shade(p.pants, -0.25),
    belt: shade(p.pants, -0.5),
  };
  const front = view === "f";
  const sit = pose === "sit-type" || pose === "sit-rest";
  const walk = pose === "walk";
  const s = walk ? [1, 0, -1, 0][frame] : 0;
  const U = (sit ? 4 : 0) + (walk && frame % 2 ? -1 : 0);
  const ty = -31 + U;
  const hy = -47 + U;

  // braço do fundo
  if (pose === "sit-type") r(5, ty + 1, 3, 6, C.shirtS);
  else {
    const sw = walk ? s : 0;
    r(6 + sw, ty + 1, 3, 6, C.shirtS);
    r(6 + sw * 2, ty + 7, 3, 5, C.skinS);
    r(6 + sw * 2, ty + 12, 3, 1, C.skinD);
  }

  // pernas
  if (sit) {
    if (front) {
      r(-8, -16, 9, 4, C.pantsS);
      r(-11, -15, 10, 4, C.pants);
      r(-9, -12, 3, 10, C.pantsS);
      r(-12, -11, 4, 9, C.pants);
      r(-11, -3, 4, 2, SHOE);
      r(-14, -2, 6, 2, SHOE);
      r(-14, -2, 2, 1, SHOE_H);
    } else {
      r(-5, -15, 10, 3, C.pants);
      r(2, -12, 3, 6, C.pantsS);
    }
  } else {
    r(1, -17, 4, 7, C.pantsS);
    r(1 + s, -10, 4, 8, C.pantsS);
    r(s, -3, 5, 2, SHOE);
    r(-5, -17, 4, 7, C.pants);
    r(-5 - s, -10, 4, 8, C.pants);
    r(-7 - s, -2, 6, 2, SHOE);
    r(-7 - s, -2, 2, 1, SHOE_H);
  }

  // tronco
  r(-6, ty, 12, 15, C.shirt);
  r(3, ty, 3, 15, C.shirtS);
  r(-6, ty, 1, 14, C.shirtH);
  r(-6, ty + 14, 12, 1, C.belt);
  if (front) {
    r(-3, ty, 4, 2, C.skin);
    r(-2, ty + 2, 2, 1, C.skin);
    if (p.acc === "lanyard") {
      r(-4, ty + 1, 1, 7, "#f6ce52");
      r(1, ty + 1, 1, 7, "#f6ce52");
      r(-4, ty + 8, 6, 5, "#fdfdfd");
      r(-3, ty + 9, 4, 1, "#4f8fc0");
      r(-3, ty + 11, 3, 1, "#c9ccd3");
    } else {
      r(-1, ty + 5, 1, 1, C.shirtS);
      r(-1, ty + 9, 1, 1, C.shirtS);
    }
  } else {
    r(-1, ty + 2, 1, 11, C.shirtS);
  }

  // braço da frente
  const cupC = cup === "water" ? "#cdeefe" : "#fdfdfd";
  const liq = cup === "water" ? "#4aa8e0" : "#6b3e1f";
  if (pose === "sit-type") {
    if (front) {
      r(-9, ty + 1, 3, 6, C.shirt);
      r(-13, ty + 7, 6, 3, C.skin);
      r(-15, ty + 7 + frame, 2, 2, C.skinS);
    } else {
      r(-9, ty + 1, 3, 7, C.shirt);
      r(-10, ty + 7 - frame, 3, 2, C.skin);
    }
  } else if (pose === "sit-rest") {
    r(-9, ty + 1, 3, 6, C.shirt);
    if (front) r(-12, ty + 8, 5, 3, C.skin);
    else r(-9, ty + 7, 3, 3, C.skin);
  } else if (pose === "drink") {
    r(-9, ty + 1, 3, 5, C.shirt);
    if (frame === 0) {
      r(-11, ty - 2, 3, 8, C.skin);
      if (front) {
        r(-14, ty - 6, 4, 5, cupC);
        r(-14, ty - 6, 4, 1, liq);
      }
    } else {
      r(-10, ty + 5, 3, 4, C.skin);
      r(-13, ty + 4, 4, 5, cupC);
      r(-13, ty + 4, 4, 1, liq);
    }
  } else if (pose === "talk") {
    r(-9, ty + 1, 3, 5, C.shirt);
    if (frame === 0) {
      r(-13, ty + 4, 5, 3, C.skin);
      r(-15, ty + 3, 2, 3, C.skinS);
    } else {
      r(-11, ty - 1, 3, 6, C.skin);
      r(-12, ty - 3, 3, 2, C.skinS);
    }
  } else {
    const sw = walk ? -s : 0;
    r(-9 + sw, ty + 1, 3, 6, C.shirt);
    r(-9 + sw * 2, ty + 7, 3, 5, C.skin);
    r(-9 + sw * 2, ty + 12, 3, 1, C.skinS);
  }

  // cabeça
  r(-8, hy, 15, 16, C.skin);
  if (front) r(4, hy + 2, 3, 13, C.skinS);
  else r(-8, hy + 2, 2, 13, C.skinS);
  clr(-8, hy);
  clr(6, hy);
  clr(-8, hy + 15, 2, 1);
  clr(5, hy + 15, 2, 1);
  clr(-8, hy + 14);
  clr(6, hy + 14);
  if (front) {
    r(-6, hy + 7, 2, 3, EYE);
    r(-1, hy + 7, 2, 3, EYE);
    r(-6, hy + 7, 1, 1, "#ffffff");
    r(-1, hy + 7, 1, 1, "#ffffff");
    r(-5, hy + 12, 3, 1, MOUTH);
    r(-8, hy + 10, 1, 1, shade(p.skin, -0.08));
    r(-3, hy + 10, 1, 1, C.skinS);
  }

  // cabelo
  const H = C.hair;
  const st = p.hairStyle;
  const spikes = () => {
    r(-7, hy - 4, 2, 2, H);
    r(-3, hy - 5, 2, 3, H);
    r(1, hy - 4, 2, 2, H);
    r(4, hy - 3, 2, 1, H);
  };
  if (!front) {
    if (st === "curly") {
      r(-9, hy - 3, 17, 16, H);
      r(-9, hy + 13, 2, 1, H);
      r(6, hy + 13, 2, 1, H);
    } else r(-8, hy - 2, 15, st === "long" ? 24 : st === "buzz" ? 11 : 13, H);
    if (st === "spiky") spikes();
    r(-8, hy + 13, 15, 2, C.skinS);
    if (st === "long") r(-8, hy + 13, 15, 9, H);
    r(-4, hy - 2, 6, 1, C.hairH);
  } else {
    switch (st) {
      case "long":
        r(-8, hy - 2, 15, 6, H);
        r(2, hy + 4, 5, 18, H);
        r(-8, hy + 4, 3, 9, H);
        r(-5, hy + 4, 3, 1, H);
        break;
      case "curly":
        r(-9, hy - 3, 17, 7, H);
        r(-9, hy + 4, 3, 3, H);
        r(3, hy + 4, 5, 6, H);
        r(-6, hy + 4, 2, 1, H);
        r(-2, hy + 4, 2, 1, H);
        r(-7, hy - 4, 3, 1, H);
        r(-1, hy - 4, 4, 1, H);
        break;
      case "buzz":
        r(-8, hy - 1, 15, 3, H);
        r(4, hy + 2, 3, 4, H);
        break;
      case "spiky":
        r(-8, hy - 2, 15, 5, H);
        r(-8, hy + 3, 4, 2, H);
        r(3, hy + 3, 4, 4, H);
        spikes();
        break;
      case "side":
        r(-8, hy - 2, 15, 5, H);
        r(-8, hy + 3, 9, 2, H);
        r(-8, hy + 5, 2, 1, H);
        r(4, hy + 3, 3, 5, H);
        break;
      default:
        r(-8, hy - 2, 15, 5, H);
        r(-8, hy + 3, 4, 2, H);
        r(3, hy + 3, 4, 5, H);
    }
    r(-5, hy - 2, 6, 1, C.hairH);
    r(4, hy + 7, 2, 3, C.skinD);
  }

  // acessórios
  const dark = "#2b2b33";
  if (p.acc === "glasses" && front) {
    r(-7, hy + 6, 4, 1, dark);
    r(-2, hy + 6, 4, 1, dark);
    r(-7, hy + 9, 4, 1, dark);
    r(-2, hy + 9, 4, 1, dark);
    r(-7, hy + 6, 1, 4, dark);
    r(-4, hy + 6, 1, 4, dark);
    r(-2, hy + 6, 1, 4, dark);
    r(1, hy + 6, 1, 4, dark);
    r(-3, hy + 7, 1, 1, dark);
    r(2, hy + 7, 3, 1, dark);
  }
  if (p.acc === "headphones") {
    r(-8, hy - 4, 15, 2, dark);
    if (front) {
      r(5, hy - 3, 2, 8, dark);
      r(3, hy + 5, 4, 6, dark);
      r(4, hy + 6, 2, 4, "#f6ce52");
    } else {
      r(-10, hy + 4, 3, 7, dark);
      r(6, hy + 4, 3, 7, dark);
      r(-9, hy - 3, 2, 7, dark);
      r(6, hy - 3, 2, 7, dark);
    }
  }
  if (p.acc === "beard" && front) {
    r(-7, hy + 11, 12, 4, H);
    r(-6, hy + 15, 9, 1, H);
    r(-5, hy + 12, 3, 1, MOUTH);
  }
  if (p.acc === "earrings" && front) r(4, hy + 11, 1, 2, "#f6ce52");

  outline(c, 0.34);
  return c;
}

export const SHADOW = (() => {
  const c = canvas(26, 10);
  ellipse(c.getContext("2d"), 13, 5, 11, 4, "rgba(40,25,10,0.24)");
  return c;
})();

export const RING = (() => {
  const c = canvas(34, 14);
  const g = c.getContext("2d");
  ellipse(g, 17, 7, 16, 6, "#f6ce52");
  ellipse(g, 17, 7, 13, 4, "rgba(0,0,0,0)");
  g.globalCompositeOperation = "destination-out";
  ellipse(g, 17, 7, 13, 4, "#000");
  return c;
})();

function crop(p, x, y, w, h, k) {
  const src = getSprite(p, "f", "stand", 0);
  const c = canvas(w * k, h * k);
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  g.drawImage(src, AX + x, AY + y, w, h, 0, 0, w * k, h * k);
  return c;
}

const heads = new Map();
export function headIcon(p) {
  if (!heads.has(p.name)) heads.set(p.name, crop(p, -11, -52, 22, 22, 1));
  return heads.get(p.name);
}

export function avatarDataURL(p) {
  return crop(p, -13, -53, 26, 32, 3).toDataURL();
}
