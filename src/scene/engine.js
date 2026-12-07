import { clock, elapsedNow, timerText } from "../hq.js";
import { BUF_W, BUF_H, ROOM_W, ROOM_D, isoF } from "./iso.js";
import { createRoom, SEATS, SPOTS, SCREENS, isBlocked, visitorTiles, paintScreen } from "./room.js";
import { getSprite, headIcon, SHADOW, RING, AX, AY } from "./avatar.js";
import { findPath } from "./path.js";

const SPEED = 1.7; // tiles por segundo
const CHAT_SECONDS = 60;
const PHRASES = [
  "Bora revisar esse PR?",
  "Subiu pra develop?",
  "Já viu o layout novo?",
  "Deu bom no deploy!",
  "Tem 5 minutinhos?",
  "Haha, verdade!",
  "Fechou, combinado.",
  "E aquele bug de ontem?",
  "Vou dar uma olhada.",
  "Ficou top demais!",
  "Bora pra daily?",
  "Testou no celular?",
  "Manda o link aí.",
  "Show, valeu!",
];

const same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];
const center = (t) => [t[0] + 0.5, t[1] + 0.5];
const rand = (a, b) => a + Math.random() * (b - a);
const first = (p) => p.name.split(" ")[0];

export function mountScene(people, { onActivity = () => {} } = {}) {
  const panel = document.querySelector(".office-panel");
  const cv = panel.querySelector(".office-scene");
  const layer = panel.querySelector(".actor-layer");
  const card = panel.querySelector(".actor-card");
  const ctx = cv.getContext("2d");
  const buf = document.createElement("canvas");
  buf.width = BUF_W;
  buf.height = BUF_H;
  const bctx = buf.getContext("2d");
  bctx.imageSmoothingEnabled = false;
  const inter = document.createElement("canvas");
  const ictx = inter.getContext("2d");

  const room = createRoom(people);
  const logo = new Image();
  logo.onload = () => room.setLogo(logo);
  logo.src = "/yellowkite-black.svg";
  setInterval(() => room.renderBackground(), 30000);

  // ---------- pessoas ----------
  const claims = new Set();
  const actors = people.map((p, i) => {
    const seat = SEATS[i];
    return {
      i,
      p,
      seat,
      x: seat.pos[0],
      y: seat.pos[1],
      tile: [...seat.tile],
      next: null,
      path: [],
      goal: null,
      state: "work",
      seated: true,
      face: [...seat.face],
      look: null,
      view: seat.face[1] > 0 ? "f" : "b",
      left: seat.face[1] > 0,
      wait: 7 + i * 6 + Math.random() * 4,
      phase: Math.random() * 10,
      blocked: 0,
      stuck: 0,
      say: null,
      host: null,
      guest: null,
      reservedBy: null,
      talk: null,
      label: "",
    };
  });

  const occupant = (t, self) =>
    actors.find((b) => b !== self && (same(b.tile, t) || same(b.next, t)));
  const staticOK = (a, t) =>
    !isBlocked(t) || same(t, a.seat.tile) || (a.goal && same(t, a.goal.tile));
  function plan(a, avoid) {
    if (!a.goal) return null;
    return findPath(
      a.tile,
      a.goal.tile,
      (t) => staticOK(a, t) && (!avoid || !occupant(t, a)),
      ROOM_W,
      ROOM_D,
    );
  }

  const homeGoal = (a) => ({ kind: "home", tile: a.seat.tile, pos: a.seat.pos, face: a.seat.face });
  const free = (t, a) => !claims.has(`${t}`) && !occupant(t, a) && !isBlocked(t);

  function startTrip(a, goal) {
    a.goal = goal;
    if (goal.kind !== "home") claims.add(`${goal.tile}`);
    a.seated = false;
    a.look = null;
    a.state = goal.kind === "home" ? "return" : "walk";
    const path = plan(a, true) || plan(a, false);
    if (!path) {
      cancelTrip(a);
      return false;
    }
    a.path = path;
    a.stuck = 0;
    a.blocked = 0;
    if (!path.length) arrive(a);
    return true;
  }

  function cancelTrip(a) {
    if (a.goal && a.goal.kind !== "home") claims.delete(`${a.goal.tile}`);
    if (a.goal?.host) a.goal.host.reservedBy = null;
    if (same(a.tile, a.seat.tile)) {
      a.goal = null;
      a.path = [];
      a.seated = true;
      a.state = "work";
      a.face = [...a.seat.face];
      a.x = a.seat.pos[0];
      a.y = a.seat.pos[1];
      a.wait = rand(4, 8);
    } else {
      a.goal = null;
      startTrip(a, homeGoal(a));
    }
  }

  function decide(a) {
    const busy = !!a.p.task.trim();
    const table = busy
      ? [["coffee", 0.35], ["water", 0.3], ["chat", 0.35]]
      : [["lounge", 0.4], ["coffee", 0.2], ["water", 0.15], ["chat", 0.25]];
    let r = Math.random();
    let kind = table[table.length - 1][0];
    for (const [k, w] of table) {
      if (r < w) {
        kind = k;
        break;
      }
      r -= w;
    }
    let goal = null;
    if (kind === "chat") {
      const hosts = actors.filter(
        (b) => b !== a && b.state === "work" && b.seated && !b.reservedBy && !b.guest,
      );
      if (hosts.length) {
        const host = hosts[Math.floor(Math.random() * hosts.length)];
        const tile = visitorTiles(host.seat).find((t) => free(t, a));
        if (tile) {
          goal = { kind: "chat", tile, host };
          host.reservedBy = a;
        }
      }
      if (!goal) kind = "coffee";
    }
    if (!goal) {
      const options = SPOTS[kind].filter((s) => free(s.tile, a) || (s.sit && !claims.has(`${s.tile}`)));
      if (!options.length) {
        a.wait = rand(5, 10);
        return;
      }
      const spot = options[Math.floor(Math.random() * options.length)];
      goal = { kind, ...spot };
    }
    startTrip(a, goal);
  }

  function arrive(a) {
    const g = a.goal;
    a.path = [];
    a.stuck = 0;
    if (g.pos) {
      a.x = g.pos[0];
      a.y = g.pos[1];
    }
    if (g.kind === "home") {
      a.goal = null;
      a.state = "work";
      a.seated = true;
      a.face = [...a.seat.face];
      a.wait = a.p.task.trim() ? rand(35, 90) : rand(14, 30);
      return;
    }
    if (g.face) a.face = [...g.face];
    if (g.kind === "chat") {
      const host = g.host;
      if (host.state !== "work" || !host.seated || host.guest) {
        host.reservedBy = null;
        endActivity(a);
        return;
      }
      a.state = "chat";
      a.face = [host.x - a.x, host.y - a.y];
      host.guest = a;
      host.look = [a.x - host.x, a.y - host.y];
      a.wait = CHAT_SECONDS;
      a.talk = { next: 0.6, turn: 0 };
      return;
    }
    a.state = g.kind;
    a.seated = !!g.sit;
    a.wait = g.kind === "coffee" ? rand(18, 28) : g.kind === "water" ? rand(10, 16) : rand(30, 60);
  }

  function endActivity(a) {
    const g = a.goal;
    if (g) claims.delete(`${g.tile}`);
    if (g?.host) {
      g.host.guest = null;
      g.host.look = null;
      g.host.reservedBy = null;
      g.host.wait = Math.max(g.host.wait, rand(8, 15));
    }
    a.talk = null;
    a.goal = null;
    a.seated = false;
    startTrip(a, homeGoal(a));
  }

  function step(a, dt) {
    if (!a.next) {
      const n = a.path[0];
      const diag = n[0] !== a.tile[0] && n[1] !== a.tile[1];
      const taken =
        occupant(n, a) ||
        (diag && (occupant([n[0], a.tile[1]], a) || occupant([a.tile[0], n[1]], a)));
      if (taken) {
        a.blocked += dt;
        a.stuck += dt;
        if (a.blocked > 0.45) {
          a.blocked = -Math.random() * 0.5;
          const p = plan(a, true);
          if (p && p.length) a.path = p;
        }
        if (a.stuck > 8) {
          a.stuck = 0;
          if (a.goal.kind === "home") {
            const p = plan(a, true);
            if (p) a.path = p;
          } else {
            claims.delete(`${a.goal.tile}`);
            if (a.goal.host) a.goal.host.reservedBy = null;
            a.goal = null;
            startTrip(a, homeGoal(a));
          }
        }
        return;
      }
      a.next = n;
      a.blocked = 0;
    }
    const last = a.path.length === 1;
    const [tx, ty] = last && a.goal.pos ? a.goal.pos : center(a.next);
    const dx = tx - a.x;
    const dy = ty - a.y;
    const d = Math.hypot(dx, dy);
    const sp = SPEED * dt;
    if (d > 1e-3) a.face = [dx, dy];
    if (d <= sp) {
      a.x = tx;
      a.y = ty;
      a.tile = a.next;
      a.next = null;
      a.path.shift();
      a.stuck = 0;
      if (!a.path.length) arrive(a);
    } else {
      a.x += (dx / d) * sp;
      a.y += (dy / d) * sp;
    }
  }

  function chatter(a, dt) {
    if (!a.talk || !a.goal?.host) return;
    a.talk.next -= dt;
    if (a.talk.next > 0) return;
    const speaker = a.talk.turn % 2 ? a.goal.host : a;
    let text = PHRASES[Math.floor(Math.random() * PHRASES.length)];
    if (text === speaker.lastLine) text = PHRASES[(PHRASES.indexOf(text) + 3) % PHRASES.length];
    speaker.lastLine = text;
    speaker.say = { text, ttl: 4.2, age: 0 };
    a.talk.turn++;
    a.talk.next = rand(4.6, 6.4);
  }

  function update(dt) {
    for (const a of actors) {
      a.phase += dt;
      if (a.say) {
        a.say.ttl -= dt;
        a.say.age += dt;
        if (a.say.ttl <= 0) a.say = null;
      }
      if (a.path.length) {
        step(a, dt);
        continue;
      }
      if (a.state === "chat") chatter(a, dt);
      a.wait -= dt;
      if (a.wait > 0) continue;
      if (a.state === "work") {
        if (a.reservedBy || a.guest) a.wait = 3;
        else decide(a);
      } else if (a.state !== "walk" && a.state !== "return") endActivity(a);
    }
    for (const a of actors) report(a);
  }

  function activity(a) {
    const g = a.goal;
    switch (a.state) {
      case "work":
        if (a.guest) return `Conversando com ${first(a.guest.p)}`;
        return a.p.task.trim() ? "Na estação" : "Livre para decolar";
      case "walk":
        return g?.kind === "coffee"
          ? "Indo pegar um café"
          : g?.kind === "water"
            ? "Indo beber água"
            : g?.kind === "chat"
              ? `Indo falar com ${first(g.host.p)}`
              : "Indo para o lounge";
      case "return":
        return "Voltando para a estação";
      case "coffee":
        return "Tomando café";
      case "water":
        return "Bebendo água";
      case "chat":
        return `Conversando com ${first(g.host.p)}`;
      default:
        return "Relaxando no lounge";
    }
  }

  // ---------- botões sobre os bonecos (clique, foco e leitores de tela) ----------
  const buttons = actors.map((a) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "character";
    b.id = `character-${a.i}`;
    b.dataset.person = a.i;
    b.addEventListener("pointerenter", () => setHover(a.i));
    b.addEventListener("pointerleave", () => setHover(null));
    b.addEventListener("focus", () => setHover(a.i));
    b.addEventListener("blur", () => setHover(null));
    layer.append(b);
    return b;
  });

  function labelButtons() {
    for (const a of actors) {
      buttons[a.i].setAttribute("aria-label", a.p.hq ? `O que ${a.p.name} está fazendo` : `Editar a missão de ${a.p.name}`);
      // Quem vem do Yellow Space só mostra o cartão; não há o que editar.
      buttons[a.i].classList.toggle("readonly", !!a.p.hq);
    }
  }
  labelButtons();

  function report(a) {
    const label = activity(a);
    const b = buttons[a.i];
    if (b.dataset.state !== a.state) b.dataset.state = a.state;
    b.dataset.pos = `${a.x.toFixed(2)},${a.y.toFixed(2)}`;
    if (label !== a.label) {
      a.label = label;
      onActivity(a.i, label);
      if (hover === a.i) fillCard(a);
    }
  }

  let hover = null;
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  function fillCard(a) {
    const p = a.p;
    card.innerHTML = `<div class="actor-card-head"><strong>${esc(p.name)}</strong><span>${esc(p.role)}</span></div>
<p class="actor-card-activity"><i class="dot"></i>${esc(a.label)}</p>
<p class="actor-card-label">Agora${p.hq?.project ? ` · ${esc(p.hq.project)}` : ""}</p><p class="actor-card-task ${p.task ? "" : "idle"}">${esc(p.task || "Livre para decolar")}</p>${p.hq?.timer ? `<p class="actor-card-timer ${p.hq.timer.state}"><span data-timer="${a.i}">${timerText(p.hq.timer)}</span></p>` : ""}
${p.hq ? "" : `<p class="actor-card-hint">Clique para editar</p>`}`;
  }
  function setHover(i) {
    hover = i;
    card.hidden = i === null;
    if (i !== null) fillCard(actors[i]);
  }

  // ---------- câmera ----------
  let cssW = 1;
  let cssH = 1;
  let dpr = 1;
  let fit = 1;
  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let drag = null;
  let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let showTasks = true;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cssW = Math.max(1, panel.clientWidth);
    cssH = Math.max(1, panel.clientHeight);
    cv.width = Math.round(cssW * dpr);
    cv.height = Math.round(cssH * dpr);
    fit = Math.min(cssW / (BUF_W - 40), cssH / (BUF_H - 20)) * 0.98;
  }
  new ResizeObserver(resize).observe(panel);
  resize();

  const zoomOut = document.querySelector("#zoom-out");
  const zoomIn = document.querySelector("#zoom-in");
  const zoomReset = document.querySelector("#zoom-reset");
  function cameraUI() {
    zoomIn.disabled = zoom >= 2.5;
    zoomOut.disabled = zoom <= 0.5;
    zoomReset.textContent = `${Math.round(zoom * 100)}%`;
    cv.dataset.camera = `${zoom.toFixed(2)},${panX.toFixed(1)},${panY.toFixed(1)}`;
  }
  function clampPan() {
    const s = fit * zoom;
    const mx = (BUF_W * s) / 2;
    const my = (BUF_H * s) / 2;
    panX = Math.min(mx, Math.max(-mx, panX));
    panY = Math.min(my, Math.max(-my, panY));
  }
  function changeZoom(value, px = cssW / 2, py = cssH / 2) {
    const next = Math.min(2.5, Math.max(0.5, Math.round(value * 100) / 100));
    const ratio = next / zoom;
    panX = px - cssW / 2 - (px - cssW / 2 - panX) * ratio;
    panY = py - cssH / 2 - (py - cssH / 2 - panY) * ratio;
    zoom = next;
    clampPan();
    cameraUI();
  }
  zoomIn.onclick = () => changeZoom(zoom + 0.15);
  zoomOut.onclick = () => changeZoom(zoom - 0.15);
  // Enquadramento inicial: no celular aproxima na mesa; no desktop desvia do painel da equipe.
  function defaultView() {
    if (cssW < 760) {
      zoom = 1.6;
      const s = fit * zoom;
      const [bx, by] = isoF(7.5, 6, 24);
      panX = -(bx - BUF_W / 2) * s;
      panY = -(by - BUF_H / 2) * s;
    } else {
      zoom = 1;
      const team = document.querySelector(".team-panel");
      const open = team && !document.querySelector("#team-details")?.hidden;
      panX = open && cssW > 1000 ? -Math.min(110, team.offsetWidth / 3) : 0;
      panY = 0;
    }
    clampPan();
    cameraUI();
  }
  zoomReset.onclick = defaultView;
  const local = (e) => {
    const r = panel.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  panel.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const [x, y] = local(e);
      changeZoom(zoom * Math.exp(-e.deltaY * 0.0015), x, y);
    },
    { passive: false },
  );
  panel.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest(".character") || drag) return;
    drag = { id: e.pointerId, start: local(e), x: panX, y: panY };
    panel.setPointerCapture(e.pointerId);
    panel.classList.add("is-dragging");
  });
  panel.addEventListener("pointermove", (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const [x, y] = local(e);
    panX = drag.x + x - drag.start[0];
    panY = drag.y + y - drag.start[1];
    clampPan();
    cameraUI();
  });
  const endDrag = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    drag = null;
    if (panel.hasPointerCapture(e.pointerId)) panel.releasePointerCapture(e.pointerId);
    panel.classList.remove("is-dragging");
  };
  panel.addEventListener("pointerup", endDrag);
  panel.addEventListener("pointercancel", endDrag);
  panel.addEventListener("lostpointercapture", endDrag);
  defaultView();

  const motion = document.querySelector("#motion");
  function motionUI() {
    document.body.classList.toggle("reduce-motion", paused);
    motion.textContent = paused ? "▶" : "II";
    motion.title = paused ? "Retomar animação" : "Pausar animação";
    motion.setAttribute("aria-label", motion.title);
  }
  motion.onclick = () => {
    paused = !paused;
    motionUI();
  };
  motionUI();

  // ---------- desenho ----------
  function orient(a) {
    const f = a.look || a.face;
    const sx = f[0] - f[1];
    const sy = f[0] + f[1];
    if (Math.abs(sy) > 0.01) a.view = sy > 0 ? "f" : "b";
    if (Math.abs(sx) > 0.01) a.left = sx < 0;
  }
  function poseOf(a) {
    if (a.next) return ["walk", Math.floor(a.phase * 8) % 4];
    if (a.seated) {
      if (a.state === "work" && a.p.task.trim() && !a.guest) {
        const typing = Math.sin(a.phase * 1.7) + Math.sin(a.phase * 0.63) > -0.6;
        return ["sit-type", typing ? Math.floor(a.phase * 7) % 2 : 0];
      }
      return ["sit-rest", 0];
    }
    if (a.state === "coffee" || a.state === "water") return ["drink", Math.floor(a.phase / 2.4) % 2];
    if (a.state === "chat" && a.say) return ["talk", Math.floor(a.phase * 2.5) % 2];
    return ["stand", 0];
  }

  function actorItem(a) {
    const [X, Y] = isoF(a.x, a.y);
    const bx = Math.round(X);
    const by = Math.round(Y);
    const r = 0.2;
    return {
      x0: a.x - r,
      x1: a.x + r,
      y0: a.y - r,
      y1: a.y + r,
      z: 0,
      sx0: bx - AX,
      sy0: by - AY,
      sx1: bx + AX,
      sy1: by + 6,
      draw: (g) => {
        if (!a.seated) g.drawImage(SHADOW, bx - 13, by - 5);
        if (hover === a.i) g.drawImage(RING, bx - 17, by - 7);
        orient(a);
        const [pose, frame] = poseOf(a);
        const spr = getSprite(a.p, a.view, pose, frame, a.state === "water" ? "water" : "coffee");
        if (a.left) g.drawImage(spr, bx - AX, by - AY);
        else {
          g.save();
          g.translate(bx, by);
          g.scale(-1, 1);
          g.drawImage(spr, -AX, -AY);
          g.restore();
        }
      },
    };
  }

  const screenItems = SCREENS.map((s) => {
    const r0 = isoF(s.x0, s.y, s.z1);
    const r1 = isoF(s.x1, s.y, s.z0);
    return {
      x0: s.x0,
      x1: s.x1,
      y0: s.y - 0.02,
      y1: s.y,
      z: 30,
      sx0: Math.floor(r0[0]),
      sy0: Math.floor(r0[1]),
      sx1: Math.ceil(r1[0]),
      sy1: Math.ceil(r1[1]),
      draw: (g, t) => {
        const a = actors[s.n];
        const mode = !a.seated || a.state !== "work" ? "off" : !a.p.task.trim() ? "saver" : a.p.screen || "code";
        paintScreen(g, s, mode, t, s.n + 1);
      },
    };
  });

  function before(a, b) {
    if (a.x1 <= b.x0) return true;
    if (b.x1 <= a.x0) return false;
    if (a.y1 <= b.y0) return true;
    if (b.y1 <= a.y0) return false;
    if (a.z !== b.z) return a.z < b.z;
    return a.x0 + a.x1 + a.y0 + a.y1 < b.x0 + b.x1 + b.y0 + b.y1;
  }
  function depthSort(list) {
    const n = list.length;
    const out = [];
    const indeg = new Array(n).fill(0);
    const adj = Array.from({ length: n }, () => []);
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        const A = list[i];
        const B = list[j];
        if (A.sx1 <= B.sx0 || B.sx1 <= A.sx0 || A.sy1 <= B.sy0 || B.sy1 <= A.sy0) continue;
        if (before(A, B)) {
          adj[i].push(j);
          indeg[j]++;
        } else {
          adj[j].push(i);
          indeg[i]++;
        }
      }
    const key = (o) => o.x0 + o.x1 + o.y0 + o.y1;
    const done = new Uint8Array(n);
    for (let k = 0; k < n; k++) {
      let pick = -1;
      for (let i = 0; i < n; i++)
        if (!done[i] && indeg[i] === 0 && (pick < 0 || key(list[i]) < key(list[pick]))) pick = i;
      if (pick < 0)
        for (let i = 0; i < n; i++) if (!done[i] && (pick < 0 || key(list[i]) < key(list[pick]))) pick = i;
      done[pick] = 1;
      out.push(list[pick]);
      for (const j of adj[pick]) indeg[j]--;
    }
    return out;
  }

  function composeBuffer(t) {
    bctx.clearRect(0, 0, BUF_W, BUF_H);
    bctx.drawImage(room.bg, 0, 0);
    const list = [...room.items, ...screenItems, ...actors.map(actorItem)];
    for (const d of depthSort(list)) {
      if (d.draw) d.draw(bctx, t);
      else bctx.drawImage(d.img, d.x, d.y);
    }
  }

  function blit() {
    const s = fit * zoom;
    const S = s * dpr;
    const ox = (cssW / 2 + panX - (BUF_W / 2) * s) * dpr;
    const oy = (cssH / 2 + panY - (BUF_H / 2) * s) * dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    const sx0 = Math.max(0, Math.floor(-ox / S));
    const sy0 = Math.max(0, Math.floor(-oy / S));
    const sx1 = Math.min(BUF_W, Math.ceil((cv.width - ox) / S));
    const sy1 = Math.min(BUF_H, Math.ceil((cv.height - oy) / S));
    const sw = sx1 - sx0;
    const sh = sy1 - sy0;
    if (sw > 0 && sh > 0) {
      const dx = ox + sx0 * S;
      const dy = oy + sy0 * S;
      if (S < 1 || Math.abs(S - Math.round(S)) < 0.02) {
        ctx.imageSmoothingEnabled = S < 1;
        ctx.drawImage(buf, sx0, sy0, sw, sh, dx, dy, sw * S, sh * S);
      } else {
        // "sharp bilinear": amplia por inteiro sem suavizar e reduz suavizando, pixels nítidos em qualquer zoom.
        const k = Math.ceil(S);
        if (inter.width < sw * k || inter.height < sh * k) {
          inter.width = Math.max(inter.width, sw * k);
          inter.height = Math.max(inter.height, sh * k);
        }
        ictx.imageSmoothingEnabled = false;
        ictx.clearRect(0, 0, sw * k, sh * k);
        ictx.drawImage(buf, sx0, sy0, sw, sh, 0, 0, sw * k, sh * k);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "medium";
        ctx.drawImage(inter, 0, 0, sw * k, sh * k, dx, dy, sw * S, sh * S);
      }
    }
    return { s, ox: ox / dpr, oy: oy / dpr };
  }

  // ---------- balões e crachás (em resolução de tela) ----------
  const ICONS = {
    kite: ["...Y....", "..YYy...", ".YYYyy..", "YYYYyyy.", ".KKKkk..", "..KKk...", "...k....", "...r....", "..r.....", "...rr..."],
    cup: ["..s.s...", "...s....", "WWWWWW..", "WccccWW.", "WWWWWW.W", "WWWWWWW.", "WWWWWW..", ".WWWW..."],
    drop: ["...B....", "...B....", "..BBB...", "..BbB...", ".BBbBB..", ".BBBBB..", ".BBBBB..", "..BBB..."],
  };
  const ICON_C = { Y: "#f6ce52", y: "#d99a1e", K: "#f2c440", k: "#c98a14", r: "#e0705a", W: "#fdfdfd", c: "#6b3e1f", s: "#b7bcc4", B: "#3d8fd6", b: "#9fd6f7" };
  function icon(g, name, x, y) {
    const rows = ICONS[name];
    rows.forEach((row, v) =>
      [...row].forEach((ch, u) => {
        if (!ICON_C[ch]) return;
        g.fillStyle = ICON_C[ch];
        g.fillRect(x + u * 2, y + v * 2 - (rows.length - 8), 2, 2);
      }),
    );
  }

  function bubble(g, cx, bottom, text, { thought = false, iconName = null, head = null, alpha = 1, rise = 0 } = {}) {
    g.save();
    g.globalAlpha = alpha;
    g.font = '700 11px "DM Sans", sans-serif';
    const tw = Math.ceil(g.measureText(text).width);
    const lead = iconName || head ? 22 : 0;
    const w = tw + 16 + lead;
    const h = 24;
    const x = Math.round(cx - w / 2);
    const y = Math.round(bottom - h - (thought ? 12 : 8) + rise);
    g.fillStyle = "rgba(10,14,12,.32)";
    g.beginPath();
    g.roundRect(x + 2, y + 3, w, h, 7);
    g.fill();
    g.fillStyle = "#ffffff";
    g.strokeStyle = "#1d1d22";
    g.lineWidth = 1.5;
    g.beginPath();
    g.roundRect(x, y, w, h, 7);
    g.fill();
    g.stroke();
    if (thought) {
      for (const [dx, dy, r] of [[-3, h + 5, 3.2], [-7, h + 11, 2]]) {
        g.beginPath();
        g.arc(cx + dx, y + dy, r, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }
    } else {
      g.beginPath();
      g.moveTo(cx - 5, y + h - 0.5);
      g.lineTo(cx, y + h + 6);
      g.lineTo(cx + 5, y + h - 0.5);
      g.fill();
      g.stroke();
      g.fillRect(cx - 4, y + h - 2, 8, 2.5);
    }
    if (head) {
      g.imageSmoothingEnabled = false;
      g.drawImage(head, x + 4, y + 1, 22, 22);
    } else if (iconName) icon(g, iconName, x + 7, y + 4);
    g.fillStyle = "#17171c";
    g.fillText(text, x + 8 + lead, y + 16);
    g.restore();
    return y;
  }

  function plateText(a) {
    let sub = null;
    if (showTasks) {
      const timer = a.p.hq?.timer;
      if (timer) {
        // Do Yellow Space: projeto (ou tarefa) e o cronômetro. Café, água e conversa
        // não param o relógio: a pausa aparece só no balão.
        let what = a.p.hq.project || a.p.task.trim();
        if (what.length > 18) what = `${what.slice(0, 17)}…`;
        sub = `${what} · ${timer.state === "paused" ? "pausado" : clock(elapsedNow(timer))}`;
      } else {
        sub = a.state === "work" && a.seated ? a.p.task.trim() || null : a.label;
        if (sub && sub.length > 30) sub = `${sub.slice(0, 29)}…`;
      }
    }
    return { name: first(a.p), sub };
  }
  function measure(g, font, text) {
    g.font = font;
    return Math.ceil(g.measureText(text).width);
  }
  const NAME_FONT = '700 11px "DM Sans", sans-serif';
  const SUB_FONT = '500 10px "DM Sans", sans-serif';

  function nameplate(g, a, { name, sub }, w, h) {
    const x = Math.round(-w / 2);
    const y = -h;
    const active = hover === a.i;
    g.save();
    g.fillStyle = active ? "rgba(246,206,82,.97)" : "rgba(20,26,23,.82)";
    g.beginPath();
    g.roundRect(x, y, w, h, 6);
    g.fill();
    g.textAlign = "center";
    g.font = NAME_FONT;
    g.fillStyle = active ? "#1d2a22" : "#ffffff";
    g.fillText(name, 0, y + 13);
    if (sub) {
      g.font = SUB_FONT;
      g.fillStyle = active ? "#3b4a2f" : a.p.task.trim() || a.state !== "work" ? "#f6d77a" : "#cfe0c8";
      g.fillText(sub, 0, y + 26);
    }
    g.restore();
  }

  function bubbleOf(a) {
    const idle = (a.state === "work" && a.seated && !a.p.task.trim() && !a.guest) || a.state === "lounge";
    if (a.say) {
      const age = a.say.age;
      return { text: a.say.text, opts: { head: headIcon(a.p), alpha: Math.min(1, age * 5, a.say.ttl * 2.5), rise: Math.max(0, 6 - age * 30) } };
    }
    if (a.state === "coffee") return { text: "Pausa pro café", opts: { iconName: "cup" } };
    if (a.state === "water") return { text: "Hidratando", opts: { iconName: "drop" } };
    if (idle) return { text: "Livre para decolar", opts: { thought: true, iconName: "kite", bob: true } };
    return null;
  }

  // Crachá + balão formam um bloco; blocos de quem está mais ao fundo sobem quando colidem.
  function overlay(cam, t) {
    const g = ctx;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const ls = Math.min(1, Math.max(0.75, cam.s));
    const blocks = actors.map((a) => {
      const [X, Y] = isoF(a.x, a.y);
      const cx = Math.round(cam.ox + X * cam.s);
      const headTop = cam.oy + Y * cam.s - (a.seated ? 50 : 54) * cam.s;
      const txt = plateText(a);
      // Dígitos medidos como "0" para o crachá não tremer quando o cronômetro anda.
      const pw = Math.max(measure(g, NAME_FONT, txt.name), txt.sub ? measure(g, SUB_FONT, txt.sub.replace(/\d/g, "0")) + 2 : 0) + 16;
      const ph = txt.sub ? 31 : 18;
      const bub = bubbleOf(a);
      let bw = 0;
      let bh = 0;
      if (bub) {
        bw = measure(g, NAME_FONT, bub.text) + 16 + (bub.opts.head || bub.opts.iconName ? 22 : 0);
        bh = 24 + (bub.opts.thought ? 14 : 9);
      }
      const w = Math.max(pw, bw) * ls;
      const h = (ph + bh) * ls;
      return { a, cx, headTop, txt, pw, ph, bub, w, h, x: cx - w / 2, y: headTop - 4 - h };
    });
    const placed = [];
    for (const b of [...blocks].sort((p, q) => q.headTop - p.headTop)) {
      for (let guard = 0; guard < 12; guard++) {
        const hit = placed.find((p) => b.x < p.x + p.w + 4 && p.x < b.x + b.w + 4 && b.y < p.y + p.h + 3 && p.y < b.y + b.h + 3);
        if (!hit) break;
        b.y = hit.y - b.h - 3;
      }
      placed.push(b);
    }
    for (const b of blocks) {
      const { a, cx, headTop } = b;
      const btn = buttons[a.i];
      btn.style.transform = `translate(${cx - 15 * cam.s}px, ${headTop}px)`;
      btn.style.width = `${30 * cam.s}px`;
      btn.style.height = `${(a.seated ? 50 : 56) * cam.s}px`;
      const bottom = b.y + b.h;
      if (bottom < headTop - 10) {
        g.strokeStyle = "rgba(255,255,255,.55)";
        g.lineWidth = 1;
        g.setLineDash([2, 3]);
        g.beginPath();
        g.moveTo(cx + 0.5, bottom);
        g.lineTo(cx + 0.5, headTop - 3);
        g.stroke();
        g.setLineDash([]);
      }
      g.save();
      g.translate(cx, bottom);
      g.scale(ls, ls);
      nameplate(g, a, b.txt, b.pw, b.ph);
      if (b.bub) {
        const o = b.bub.opts;
        bubble(g, 0, -b.ph + (o.bob ? Math.sin(t * 2 + a.i) * 1.5 : 0), b.bub.text, o);
      }
      g.restore();
      if (hover === a.i && !card.hidden) {
        const cw = card.offsetWidth;
        const ch = card.offsetHeight;
        let left = cx + 26;
        if (left + cw > cssW - 12) left = cx - 26 - cw;
        const topC = Math.min(Math.max(12, headTop - 20), cssH - ch - 12);
        card.style.transform = `translate(${Math.round(left)}px, ${Math.round(topC)}px)`;
      }
    }
  }

  let last = performance.now();
  function frame(now) {
    // Simulação em passos fixos, independente da taxa de quadros (no máximo 2 s de atraso recuperado).
    let pending = Math.min(Math.max(0, (now - last) / 1000), 2);
    last = now;
    if (!paused)
      while (pending > 1e-6) {
        const d = Math.min(pending, 1 / 30);
        update(d);
        pending -= d;
      }
    const t = now / 1000;
    composeBuffer(t);
    const cam = blit();
    overlay(cam, t);
    requestAnimationFrame(frame);
  }
  for (const a of actors) report(a);
  requestAnimationFrame(frame);

  return {
    refresh() {
      labelButtons();
      room.renderBackground();
      for (const a of actors) {
        a.label = "";
        report(a);
      }
    },
    setShowTasks(v) {
      showTasks = v;
    },
    activity: (i) => actors[i].label,
  };
}
