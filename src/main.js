import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-500.css";
import "@fontsource/dm-sans/latin-700.css";
import "@fontsource/space-grotesk/latin-600.css";
import "./style.css";
import { mountScene } from "./scene/engine.js";
import { avatarDataURL } from "./scene/avatar.js";
const people = [
  {
    name: "João Marcelo",
    role: "Analista de Sistemas",
    color: "#4f8fc0",
    skin: "#c98e64",
    hair: "#3b2c24",
    pants: "#34405a",
    hairStyle: "short",
    acc: "headphones",
    mug: "#e0705a",
    extra: "papers",
    task: "Integração da API de pagamentos",
    queue: ["Revisar documentação da API"],
  },
  {
    name: "Helber Kauê",
    role: "Analista de Sistemas",
    color: "#9b6bc2",
    skin: "#d7a478",
    hair: "#2c2420",
    pants: "#2f3440",
    hairStyle: "spiky",
    acc: "",
    mug: "#4f8fc0",
    extra: "can",
    task: "Ajustes no dashboard",
    queue: ["Revisar pull requests", "Atualizar componentes"],
  },
  {
    name: "Gabriel Xavier",
    role: "Analista de Sistemas",
    color: "#3f9a6a",
    skin: "#a8724c",
    hair: "#231f1c",
    pants: "#44505e",
    hairStyle: "buzz",
    acc: "beard",
    mug: "#f6ce52",
    extra: "duck",
    task: "Otimização das consultas",
    queue: ["Documentar índices"],
  },
  {
    name: "Daniely Vasconcelos",
    role: "Analista de Sistemas",
    color: "#e0705a",
    skin: "#d9a57a",
    hair: "#4a3024",
    pants: "#38415a",
    hairStyle: "long",
    acc: "earrings",
    mug: "#9b6bc2",
    extra: "succulent",
    task: "Testes do fluxo de cadastro",
    queue: ["Validar recuperação de senha"],
  },
  {
    name: "Pedro Marinho",
    role: "Estagiário",
    color: "#f0b429",
    skin: "#e7b68b",
    hair: "#5a3a26",
    pants: "#4a5a6e",
    hairStyle: "curly",
    acc: "lanyard",
    mug: "#3f9a6a",
    extra: "notebook",
    task: "",
    queue: [],
  },
  {
    name: "Eduardo Figueirêdo",
    role: "Supervisor e UX/UI designer",
    color: "#2f6b5c",
    skin: "#c99165",
    hair: "#2e2620",
    pants: "#2b2f36",
    hairStyle: "side",
    acc: "glasses",
    mug: "#f6ce52",
    extra: "tablet",
    screen: "design",
    task: "Novo fluxo de onboarding",
    queue: ["Revisar protótipos", "Alinhar handoff"],
  },
];
const key = "yellowkite-office-v1";
let saved = false,
  storageOK = true;
try {
  const s = JSON.parse(localStorage.getItem(key));
  if (
    Array.isArray(s) &&
    s.length === 6 &&
    s.every(
      (p) =>
        p &&
        typeof p.task === "string" &&
        Array.isArray(p.queue) &&
        p.queue.every((q) => typeof q === "string"),
    )
  ) {
    s.forEach((p, i) => {
      people[i].task = p.task;
      people[i].queue = p.queue;
    });
    saved = true;
  }
} catch {
  storageOK = false;
}
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const avatars = people.map(avatarDataURL);
const avatar = (p) =>
  `<div class="mini-avatar" style="background:${p.color}2e"><img src="${avatars[people.indexOf(p)]}" alt="" width="26" height="32"/></div>`;
const activities = people.map(() => "");
document.querySelector("#app").innerHTML = `<header class="topbar"><div class="brand-area"><div class="brand"><img src="/yellowkite-black.svg" width="156" height="41" alt="YellowKite"/></div><div class="divider"></div><div class="workspace-label">NOSSO ESPAÇO<strong>Setor de Tecnologia</strong></div></div><div class="top-actions"><div class="live"><i class="dot"></i> Escritório aberto</div><time class="clock"></time><div class="profile" title="YellowKite">YK</div></div></header><main class="office-stage">
<section class="office-panel" aria-label="Escritório virtual isométrico com a mesa da equipe e seis colaboradores"><canvas class="office-scene" aria-hidden="true"></canvas><div class="actor-layer" id="characters"></div><div class="actor-card" id="actor-card" hidden></div></section>
<section class="workspace-card floating-panel" aria-label="Informações do escritório">
<button class="workspace-toggle" id="workspace-toggle" aria-expanded="true" aria-controls="workspace-details"><span><span class="eyebrow">YELLOWKITE HQ</span><strong>Nosso escritório<span style="color:#d3af36">.</span></strong></span><span class="collapse-icon" aria-hidden="true">−</span></button>
<div id="workspace-details"><p class="subtitle">Cada um no seu ritmo.<br>Todo mundo na mesma direção.</p><div class="legend"><span><i class="dot"></i>Em uma missão</span><span><i class="dot" style="background:#d4b65d"></i>Livre para decolar</span></div><p class="scene-hint">Arraste a sala para explorar · scroll para zoom<br>Passe o mouse em alguém para ver a fila, clique para editar</p></div>
</section>
<aside class="team-panel floating-panel" aria-label="Equipe">
<button class="team-head" id="team-toggle" aria-expanded="true" aria-controls="team-details"><span class="team-title">A tripulação <small>06 pessoas</small></span><span class="collapse-icon" aria-hidden="true">−</span></button>
<div id="team-details"><div class="team-summary"></div><div class="team-list"></div><div class="team-bottom"><i class="dot"></i> As pequenas pausas também fazem parte.</div></div></aside>
<nav class="floating-dock" aria-label="Controles do escritório"><button id="team-nav" aria-label="Equipe" aria-expanded="true" aria-controls="team-details">♧ <span>Equipe</span></button><button class="primary" id="add-task"><span>＋</span> Nova tarefa</button><span class="dock-divider"></span><button id="labels" aria-pressed="true" title="Mostrar tarefas na sala">▤ <span>Tarefas</span></button><button id="motion" title="Pausar animação" aria-label="Pausar animação">II</button><button id="zoom-out" title="Diminuir zoom" aria-label="Diminuir zoom">−</button><button id="zoom-reset" title="Centralizar escritório" aria-label="Centralizar escritório">100%</button><button id="zoom-in" title="Aumentar zoom" aria-label="Aumentar zoom">＋</button></nav>
<div class="save-badge" id="save-status" aria-live="polite"></div>
</main><div id="modal-root"></div><div id="toast-root" aria-live="polite"></div>`;
function renderTeam() {
  document.querySelector(".team-list").innerHTML = people
    .map(
      (p, i) =>
        `<button class="person-card ${p.task ? "" : "idle"}" data-person="${i}"><div class="person-top">${avatar(p)}<div><div class="person-name">${esc(p.name)}</div><div class="person-role">${esc(p.role)}</div></div><i class="dot" style="background:${p.task ? "#77a07a" : "#d3b354"}"></i></div><div class="task-line">${p.task ? "›" : "✧"} <span>${esc(p.task || "Livre para decolar")}</span></div>${p.queue.length ? `<ol class="queue-peek">${p.queue.slice(0, 2).map((q) => `<li>${esc(q)}</li>`).join("")}</ol>` : ""}<div class="task-meta"><span class="status-tag">${p.task ? "Em andamento" : "Disponível"}</span><span>${p.queue.length > 2 ? `+${p.queue.length - 2} na fila` : p.queue.length ? `${p.queue.length} na fila` : "Sem tarefas na fila"}</span><span class="activity" data-activity="${i}">${esc(activities[i])}</span></div></button>`,
    )
    .join("");
  const n = people.filter((p) => p.task).length;
  document.querySelector(".team-summary").innerHTML =
    `<span><i class="dot"></i> ${n} em uma missão</span><span><i class="dot" style="background:#d3b354"></i> ${6 - n} ${6 - n === 1 ? "disponível" : "disponíveis"}</span>`;
  document.querySelector("#save-status").textContent = storageOK
    ? saved
      ? "✓ Salvo neste navegador"
      : "Demonstração · tarefas de exemplo"
    : "Alterações apenas nesta sessão";
}
renderTeam();
const scene = mountScene(people, {
  onActivity(i, label) {
    activities[i] = label;
    const el = document.querySelector(`[data-activity="${i}"]`);
    if (el) el.textContent = label;
  },
});
const labelsButton = document.querySelector("#labels");
function setLabels(on) {
  labelsButton.setAttribute("aria-pressed", String(on));
  labelsButton.title = on ? "Ocultar tarefas na sala" : "Mostrar tarefas na sala";
  scene.setShowTasks(on);
}
labelsButton.onclick = () => setLabels(labelsButton.getAttribute("aria-pressed") !== "true");
setLabels(!matchMedia("(max-width: 760px)").matches);
function toast(t) {
  document.querySelector("#toast-root").innerHTML =
    `<div class="toast">${esc(t)}</div>`;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(
    () => (document.querySelector("#toast-root").innerHTML = ""),
    3500,
  );
}
let selected = 0,
  draft = null,
  opener = null;
function openEditor(i) {
  selected = i;
  draft = { task: people[i].task, queue: [...people[i].queue] };
  if (!document.querySelector(".dialog")) opener = document.activeElement;
  drawEditor();
  document.querySelector("#current-task").focus();
}
function drawEditor() {
  const p = people[selected];
  document.querySelector("#modal-root").innerHTML =
    `<div class="dialog-backdrop"><section class="dialog" role="dialog" aria-modal="true" aria-labelledby="editor-title"><div class="dialog-header"><h2 id="editor-title">Organizar a missão</h2><button class="close" id="close-editor" aria-label="Fechar">✕</button></div><div class="editor-person">${avatar(p)}<div><div class="person-name">${esc(p.name)}</div><div class="person-role">${esc(p.role)}</div></div></div><label class="label" for="person-select">Colaborador</label><select class="input" id="person-select">${people.map((p, i) => `<option value="${i}" ${i === selected ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select><label class="label" for="current-task">Missão atual</label><input id="current-task" class="input" maxlength="160" placeholder="Qual é a missão de agora?" value="${esc(draft.task)}"/><button class="complete" id="complete-task" ${draft.task || draft.queue.length ? "" : "disabled"}>${draft.task ? "✓ Concluir e iniciar a próxima" : "→ Iniciar próxima tarefa"}</button><label class="label" for="new-queued">Próximas decolagens · ${draft.queue.length}</label><form id="queue-form" class="input-row"><input class="input" id="new-queued" placeholder="Adicionar uma tarefa à fila" maxlength="160" required/><button class="primary" aria-label="Adicionar à fila">＋</button></form><ol class="queue-list">${draft.queue.map((q, i) => `<li><small style="color:#9aa38d">${String(i + 1).padStart(2, "0")}</small><span>${esc(q)}</span><button class="small-button" data-up="${i}" ${i === 0 ? "disabled" : ""} aria-label="Mover tarefa ${i + 1} para cima">↑</button><button class="small-button" data-remove="${i}" aria-label="Remover tarefa ${i + 1}">✕</button></li>`).join("")}</ol>${draft.queue.length ? "" : '<p class="empty">Um céu aberto por aqui. Adicione a próxima missão.</p>'}<div class="editor-footer"><p>As alterações ficam neste navegador.<br>Pausas não interrompem as tarefas.</p><button class="primary" id="save-editor">Salvar alterações</button></div></section></div>`;
}
function closeEditor() {
  document.querySelector("#modal-root").innerHTML = "";
  draft = null;
  opener?.focus();
}
document.addEventListener("input", (e) => {
  if (e.target.id === "current-task") {
    draft.task = e.target.value;
    document.querySelector("#complete-task").disabled =
      !draft.task.trim() && !draft.queue.length;
    document.querySelector("#complete-task").textContent = draft.task.trim()
      ? "✓ Concluir e iniciar a próxima"
      : "→ Iniciar próxima tarefa";
  }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "person-select") openEditor(Number(e.target.value));
});
document.addEventListener("submit", (e) => {
  if (e.target.id === "queue-form") {
    e.preventDefault();
    const t = document.querySelector("#new-queued").value.trim();
    if (!t) return;
    draft.queue.push(t);
    drawEditor();
    document.querySelector("#new-queued").focus();
  }
});
document.addEventListener("click", (e) => {
  const person = e.target.closest("[data-person]");
  if (person) openEditor(Number(person.dataset.person));
  if (e.target.closest("#add-task")) openEditor(0);
  if (
    e.target.id === "close-editor" ||
    e.target.classList.contains("dialog-backdrop")
  )
    closeEditor();
  if (e.target.id === "complete-task") {
    draft.task = draft.queue.shift() || "";
    drawEditor();
    document.querySelector("#current-task").focus();
  }
  if (e.target.dataset.remove !== undefined) {
    draft.queue.splice(Number(e.target.dataset.remove), 1);
    drawEditor();
    document.querySelector("#new-queued").focus();
  }
  if (e.target.dataset.up !== undefined) {
    const i = Number(e.target.dataset.up);
    [draft.queue[i - 1], draft.queue[i]] = [draft.queue[i], draft.queue[i - 1]];
    drawEditor();
    document.querySelector("#new-queued").focus();
  }
  if (e.target.id === "save-editor") {
    people[selected].task = draft.task.trim();
    people[selected].queue = [...draft.queue];
    try {
      localStorage.setItem(
        key,
        JSON.stringify(people.map(({ task, queue }) => ({ task, queue }))),
      );
      saved = true;
      storageOK = true;
    } catch {
      storageOK = false;
    }
    renderTeam();
    scene.refresh();
    closeEditor();
    toast(
      storageOK
        ? "Missão atualizada. Vamos decolar!"
        : "Atualizado na sessão. O navegador não permitiu salvar.",
    );
  }
});
document.addEventListener("keydown", (e) => {
  if (draft) {
    if (e.key === "Escape") closeEditor();
    if (e.key === "Tab") {
      const items = [
          ...document.querySelectorAll(
            ".dialog button:not(:disabled),.dialog input,.dialog select",
          ),
        ],
        first = items[0],
        last = items.at(-1);
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }
});
function setPanel(panel, expanded) {
  const details = document.querySelector(`#${panel}-details`);
  const toggle = document.querySelector(`#${panel}-toggle`);
  details.hidden = !expanded;
  toggle.setAttribute("aria-expanded", String(expanded));
  toggle.querySelector(".collapse-icon").textContent = expanded ? "−" : "+";
  toggle.setAttribute("aria-label", `${expanded ? "Recolher" : "Expandir"} ${panel === "team" ? "equipe" : "informações do escritório"}`);
  if (panel === "team") document.querySelector("#team-nav").setAttribute("aria-expanded", String(expanded));
}
for (const panel of ["workspace", "team"]) {
  document.querySelector(`#${panel}-toggle`).onclick = () => setPanel(panel, document.querySelector(`#${panel}-details`).hidden);
}
document.querySelector("#team-nav").onclick = () => setPanel("team", document.querySelector("#team-details").hidden);
setPanel("team", !matchMedia("(max-width: 760px)").matches);
setPanel("workspace", !matchMedia("(max-width: 760px)").matches);
function updateClock() {
  document.querySelector(".clock").textContent =
    new Intl.DateTimeFormat("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "America/Sao_Paulo",
    }).format(new Date()) +
    " · " +
    new Intl.DateTimeFormat("pt-BR", {
      weekday: "short",
      timeZone: "America/Sao_Paulo",
    }).format(new Date());
}
updateClock();
setInterval(updateClock, 10000);
