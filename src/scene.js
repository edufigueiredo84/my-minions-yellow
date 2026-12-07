export function sprite(p) {
  return `<g shape-rendering="crispEdges"><rect x="-9" y="-40" width="19" height="20" fill="${p.hair}"/>${p.name.startsWith("Daniely") ? `<rect x="-12" y="-34" width="26" height="31" fill="${p.hair}"/>` : ""}<rect x="-8" y="-34" width="17" height="15" fill="${p.skin}"/><rect x="-9" y="-39" width="19" height="7" fill="${p.hair}"/><rect x="-9" y="-32" width="4" height="6" fill="${p.hair}"/><rect x="3" y="-29" width="2" height="3" fill="#29322c"/><rect x="8" y="-27" width="3" height="5" fill="${p.skin}"/><rect x="-5" y="-20" width="10" height="4" fill="${p.skin}"/><path d="M-10-16H8L12-3H5V3H-10Z" fill="${p.color}"/><path d="M-10-13h-4v13h5v-7M8-12h4v13H7" fill="${p.skin}"/><path d="M-9 2H6V14H0V7H-4v7h-6Z" fill="#43524b"/><path d="M-11 12h7v4h-9v-3M0 12h8v4H0Z" fill="#f5f2d8"/><rect x="-7" y="-15" width="3" height="13" fill="#fff" opacity=".15"/></g>`;
}
const P = (x, y, z = 0) => [400 + (x - y) * 36, 180 + (x + y) * 19 - z];
const poly = (a, c, s = "#748064") =>
  `<polygon points="${a.map((p) => P(...p).join(",")).join(" ")}" fill="${c}" stroke="${s}" stroke-width="1" stroke-linejoin="round"/>`;
function box(x, y, w, d, z, h, t, f, s) {
  return (
    poly(
      [
        [x, y, z + h],
        [x + w, y, z + h],
        [x + w, y + d, z + h],
        [x, y + d, z + h],
      ],
      t,
    ) +
    poly(
      [
        [x, y + d, z + h],
        [x + w, y + d, z + h],
        [x + w, y + d, z],
        [x, y + d, z],
      ],
      f,
    ) +
    poly(
      [
        [x + w, y, z + h],
        [x + w, y + d, z + h],
        [x + w, y + d, z],
        [x + w, y, z],
      ],
      s,
    )
  );
}
function plant(x, y, k = 1) {
  const [px, py] = P(x, y, 10);
  return `<g transform="translate(${px} ${py}) scale(${k})"><ellipse cy="3" rx="18" ry="8" fill="#5b6b47" opacity=".15"/><path d="M-13-20H13L9 2H-9Z" fill="#c99367" stroke="#9d7752"/><ellipse cy="-20" rx="13" ry="6" fill="#b58258"/><path d="M0-20v-44" stroke="#607c47" stroke-width="3"/><g class="plant-leaf" fill="#7e9a60" stroke="#5e7b47"><path d="M0-35Q-31-35-24-55Q-3-57 0-35Z"/><path d="M0-43Q25-37 23-61Q7-61 0-43Z"/><path d="M0-53Q-15-65-3-80Q12-73 0-53Z"/><path d="M0-24Q-24-21-24-39Q-7-46 0-24Z"/><path d="M0-28Q24-22 27-43Q8-49 0-28Z"/></g></g>`;
}
function desk(p, i) {
  const [x, y] = p.desk;
  let o = "";
  for (const [a, b] of [
    [0, 0],
    [1.9, 0],
    [0, 0.95],
    [1.9, 0.95],
  ])
    o += box(x + a, y + b, 0.12, 0.12, 10, 39, "#707e66", "#65755c", "#53644c");
  o += box(
    x - 0.15,
    y - 0.12,
    2.3,
    1.35,
    49,
    5,
    "#e8cc92",
    "#c3a66f",
    "#b79a68",
  );
  o += box(
    x + 0.9,
    y + 0.28,
    0.46,
    0.36,
    54,
    2,
    "#68746c",
    "#53645d",
    "#45584d",
  );
  o += box(
    x + 1.07,
    y + 0.32,
    0.08,
    0.08,
    56,
    9,
    "#63716a",
    "#63716a",
    "#43594d",
  );
  o += box(
    x + 0.55,
    y + 0.23,
    1.05,
    0.1,
    63,
    25,
    "#53645d",
    "#364c43",
    "#2c4138",
  );
  o += poly(
    [
      [x + 0.62, y + 0.34, 85],
      [x + 1.53, y + 0.34, 85],
      [x + 1.53, y + 0.34, 66],
      [x + 0.62, y + 0.34, 66],
    ],
    i === 5 ? "#b4c3a4" : "#92b4a3",
    "#4c6555",
  );
  let [sx, sy] = P(x + 0.77, y + 0.35, 76);
  o += `<g class="screen-glow" stroke="#e4edce" stroke-width="2"><path d="M${sx} ${sy}l14 7m-14-1 9 4m-9 2 19 9"/></g>`;
  o += box(
    x + 0.65,
    y + 0.78,
    0.83,
    0.26,
    54,
    1,
    "#88978b",
    "#5a6a5a",
    "#5a6a5a",
  );
  o += box(
    x + 0.1,
    y + 0.55,
    0.22,
    0.22,
    54,
    9,
    "#fcf7e0",
    "#e7c867",
    "#c8a64f",
  );
  o += box(
    x + 1.7,
    y + 0.68,
    0.27,
    0.37,
    54,
    1,
    "#edeedb",
    "#c9d0b5",
    "#c9d0b5",
  );
  const [cx, cy] = P(x + 1, y + 1.65, 10);
  o += `<g transform="translate(${cx} ${cy})"><path d="M0-15v26m0-2-16 6m16-6 16 6m-16-6v10" stroke="#65705d" stroke-width="4"/><path d="m-18-18 21-8 18 10-20 10Z" fill="#758e70" stroke="#4c6551"/><path d="M-15-17v-24q17-13 31 0v24q-16 9-31 0Z" fill="#8da17a" stroke="#60775a"/></g>`;
  return o;
}
export function mountScene(people) {
  let r =
    `<ellipse cx="445" cy="445" rx="330" ry="160" fill="#617653" opacity=".13" filter="url(#shadow)"/>` +
    box(0, 0, 11, 9, 0, 10, "#e6e5cf", "#babda4", "#a8b399");
  r +=
    poly(
      [
        [0, 0, 10],
        [11, 0, 10],
        [11, 0, 144],
        [0, 0, 144],
      ],
      "#c6d2b7",
      "#a6b498",
    ) +
    poly(
      [
        [0, 0, 10],
        [0, 9, 10],
        [0, 9, 144],
        [0, 0, 144],
      ],
      "#d9dfc8",
      "#acbaa0",
    );
  for (let x = 0; x <= 11; x++)
    r += `<path d="M${P(x, 0, 10)}L${P(x, 9, 10)}" stroke="#c8cfb6" stroke-width=".7"/>`;
  for (let y = 0; y <= 9; y++)
    r += `<path d="M${P(0, y, 10)}L${P(11, y, 10)}" stroke="#c8cfb6" stroke-width=".7"/>`;
  r +=
    poly(
      [
        [0, 1.2, 115],
        [0, 4.7, 115],
        [0, 4.7, 55],
        [0, 1.2, 55],
      ],
      "#f3f5df",
      "#eff0d9",
    ) +
    poly(
      [
        [0.02, 1.35, 110],
        [0.02, 4.55, 110],
        [0.02, 4.55, 61],
        [0.02, 1.35, 61],
      ],
      "#bbd6cb",
      "#9bb8a6",
    );
  for (const y of [2.4, 3.5])
    r += poly(
      [
        [0.04, y, 110],
        [0.04, y + 0.08, 110],
        [0.04, y + 0.08, 61],
        [0.04, y, 61],
      ],
      "#f5f4de",
      "#f5f4de",
    );
  r +=
    poly(
      [
        [0.05, 1.35, 84],
        [0.05, 4.55, 84],
        [0.05, 4.55, 81],
        [0.05, 1.35, 81],
      ],
      "#f5f4de",
      "#f5f4de",
    ) + box(-0.05, 1.1, 0.32, 3.75, 53, 4, "#faf5df", "#b2bda2", "#98aa8e");
  let [bx, by] = P(5.3, 0.02, 102);
  r += `<g transform="translate(${bx} ${by}) skewY(28)"><rect x="-75" y="-30" width="170" height="58" rx="2" fill="#f0edd3" stroke="#b1ba9b"/><image href="/yellowkite-black.svg" x="-61" y="-20" width="143" height="38"/></g>`;
  r +=
    box(8.5, 0.25, 2, 0.7, 10, 42, "#dcc495", "#b69b6c", "#9f895f") +
    box(8.65, 0.3, 0.65, 0.48, 52, 26, "#555f55", "#637160", "#3f5144") +
    box(8.77, 0.79, 0.34, 0.04, 56, 16, "#293f34", "#293f34", "#293f34") +
    box(9.7, 0.4, 0.25, 0.25, 52, 10, "#fbf4d2", "#eddbab", "#cbb889");
  r +=
    box(0.4, 6.3, 0.75, 0.8, 10, 38, "#ebece0", "#cdd8cb", "#a6bbaf") +
    box(0.52, 6.45, 0.5, 0.5, 48, 26, "#b4d6d5", "#a0c8c6", "#91b7b9") +
    box(0.63, 7.12, 0.12, 0.08, 32, 5, "#608da5", "#608da5", "#608da5");
  r += plant(0.6, 0.7, 0.85) + plant(10.5, 0.6, 1.1) + plant(0.6, 8.2, 1);
  r +=
    poly(
      [
        [6.7, 7.7, 11],
        [10.1, 7.7, 11],
        [10.1, 8.8, 11],
        [6.7, 8.8, 11],
      ],
      "#d9c98c",
      "#c5b981",
    ) +
    box(7.2, 8.2, 2.5, 0.65, 11, 16, "#e7b954", "#c49b48", "#af8a3b") +
    box(7.2, 8.73, 2.5, 0.16, 27, 16, "#ebc46e", "#d8ad51", "#bc9543");
  r += people.map(desk).join("") + '<g id="characters"></g>';
  document.querySelector("#room-root").innerHTML = r;
  document.querySelector("#characters").innerHTML = people
    .map(
      (p, i) =>
        `<g class="character" id="character-${i}" data-person="${i}" role="button" tabindex="0" aria-label="Editar tarefas de ${p.name}"><ellipse class="selection" cy="12" rx="23" ry="12" fill="#f0ce52"/><ellipse cy="11" rx="14" ry="7" fill="#344b35" opacity=".18"/><g class="body">${sprite(p)}</g><text class="nameplate" y="34" text-anchor="middle">${p.name.split(" ")[0]}</text><g class="bubble" transform="translate(0 -62)"></g></g>`,
    )
    .join("");
  const actors = people.map((p, i) => ({
    x: p.desk[0] + 1,
    y: p.desk[1] + 1.6,
    home: [p.desk[0] + 1, p.desk[1] + 1.6],
    state: "work",
    wait: 12 + i * 18,
    route: [],
    phase: 0,
  }));
  let paused = matchMedia("(prefers-reduced-motion: reduce)").matches,
    zoom = 1;
  function motionUI() {
    document.body.classList.toggle("reduce-motion", paused);
    let b = document.querySelector("#motion");
    b.textContent = paused ? "▶" : "II";
    b.title = b.ariaLabel = paused ? "Retomar animação" : "Pausar animação";
  }
  motionUI();
  document.querySelector("#motion").onclick = () => {
    paused = !paused;
    motionUI();
  };
  const scene = document.querySelector(".office-scene");
  let panX = 0, panY = 0, drag = null;
  function scaleScene() {
    document.querySelector("#room-root").setAttribute("transform", `translate(${440 * (1 - zoom) + panX} ${330 * (1 - zoom) + panY}) scale(${zoom})`);
    document.querySelector("#zoom-in").disabled = zoom >= 2.5;
    document.querySelector("#zoom-out").disabled = zoom <= 0.5;
    document.querySelector("#zoom-reset").textContent = `${Math.round(zoom * 100)}%`;
  }
  function scenePoint(event) {
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(scene.getScreenCTM().inverse());
  }
  function changeZoom(value, point = {x:440, y:330}) {
    const next = Math.min(2.5, Math.max(0.5, Math.round(value * 100) / 100));
    const ratio = next / zoom;
    panX = point.x - 440 - (point.x - 440 - panX) * ratio;
    panY = point.y - 330 - (point.y - 330 - panY) * ratio;
    zoom = next;
    scaleScene();
  }
  document.querySelector("#zoom-in").onclick = () => changeZoom(zoom + 0.15);
  document.querySelector("#zoom-out").onclick = () => changeZoom(zoom - 0.15);
  document.querySelector("#zoom-reset").onclick = () => {
    panX = panY = 0;
    zoom = 1;
    scaleScene();
  };
  scene.addEventListener("wheel", (event) => {
    event.preventDefault();
    changeZoom(zoom * Math.exp(-event.deltaY * 0.0015), scenePoint(event));
  }, {passive:false});
  scene.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || event.target.closest(".character") || drag) return;
    drag = {id:event.pointerId, point:scenePoint(event), x:panX, y:panY};
    scene.setPointerCapture(event.pointerId);
    scene.classList.add("is-dragging");
  });
  scene.addEventListener("pointermove", (event) => {
    if (!drag || drag.id !== event.pointerId) return;
    const point = scenePoint(event);
    panX = Math.min(870, Math.max(-870, drag.x + point.x - drag.point.x));
    panY = Math.min(620, Math.max(-620, drag.y + point.y - drag.point.y));
    scaleScene();
  });
  function endDrag(event) {
    if (!drag || drag.id !== event.pointerId) return;
    drag = null;
    if (scene.hasPointerCapture(event.pointerId)) scene.releasePointerCapture(event.pointerId);
    scene.classList.remove("is-dragging");
  }
  scene.addEventListener("pointerup", endDrag);
  scene.addEventListener("pointercancel", endDrag);
  scene.addEventListener("lostpointercapture", endDrag);
  scaleScene();
  let tick = performance.now();
  function animate(now) {
    let dt = Math.min((now - tick) / 1000, 0.05);
    tick = now;
    if (!paused)
      actors.forEach((a, i) => {
        a.phase += dt;
        if (a.route.length) {
          let t = a.route[0],
            dx = t[0] - a.x,
            dy = t[1] - a.y,
            d = Math.hypot(dx, dy),
            step = dt * 1.4;
          if (d < step) {
            [a.x, a.y] = a.route.shift();
            if (!a.route.length) {
              a.state = a.state === "return" ? "work" : a.destination;
              a.wait =
                a.state === "chat"
                  ? 60
                  : a.state === "work"
                    ? 45 + Math.random() * 70
                    : 15;
            }
          } else {
            a.x += (dx / d) * step;
            a.y += (dy / d) * step;
          }
        } else {
          a.wait -= dt;
          if (a.wait <= 0) {
            const lane = a.home[1] + 0.65;
            if (a.state === "work") {
              const mode = Math.floor(Math.random() * 3);
              let target;
              if (mode === 2) {
                const other = actors[(i + 1) % 6];
                target = [other.home[0] - 0.6, other.home[1] + 0.4];
                a.destination = "chat";
              } else {
                target = mode === 0 ? [9.5, 1.35] : [1.35, 7.45];
                a.destination = mode === 0 ? "coffee" : "water";
              }
              a.state = "walk";
              a.route = [
                [a.home[0], lane],
                [10.7, lane],
                [10.7, target[1]],
                target,
              ];
            } else {
              a.state = "return";
              a.route = [[10.7, a.y], [10.7, lane], [a.home[0], lane], a.home];
            }
          }
        }
      });
    actors.forEach((a, i) => {
      const g = document.querySelector(`#character-${i}`);
      let [x, y] = P(a.x, a.y, 27);
      g.setAttribute("transform", `translate(${x} ${y})`);
      g.dataset.state = a.state;
      g.querySelector(".body").setAttribute(
        "transform",
        `translate(0 ${a.route.length && !paused ? Math.sin(a.phase * 15) * 2 : 0})`,
      );
      const t =
        a.state === "coffee"
          ? "Um cafezinho ☕"
          : a.state === "water"
            ? "Pausa para água"
            : a.state === "chat"
              ? "Trocando ideias…"
              : !people[i].task
                ? "Livre para decolar"
                : "";
      let b = g.querySelector(".bubble");
      if (b.dataset.label !== t) {
        b.dataset.label = t;
        b.innerHTML = t
          ? `<rect x="-55" y="-15" width="110" height="23" rx="6" fill="#fffcef" stroke="#c7d2b1"/><path d="m-4 8 4 5 4-5" fill="#fffcef" stroke="#c7d2b1"/><text class="float-bubble" text-anchor="middle">${t}</text>`
          : "";
      }
    });
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}
