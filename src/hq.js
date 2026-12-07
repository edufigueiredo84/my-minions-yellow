// Sincronização com o Yellow Space (função hq-crew-status do repo yellow-kite-hub).
// Configuração em .env.local (não vai para o git):
//   VITE_HQ_API_URL=https://<projeto>.supabase.co/functions/v1/hq-crew-status
//   VITE_HQ_API_KEY=<o mesmo valor do secret HQ_API_KEY>
//   VITE_HQ_TEAM=Engenharia de Soluções   (opcional)
// Sem VITE_HQ_API_URL o escritório fica no modo manual de sempre.

const env = import.meta.env || {};
// No `npm run dev`, ?hq-demo usa o /hq-mock do vite.config.js no lugar da API.
const demo = !!env.DEV && typeof location !== "undefined" && new URLSearchParams(location.search).has("hq-demo");
export const HQ = {
  url: demo ? "/hq-mock" : env.VITE_HQ_API_URL || "",
  key: env.VITE_HQ_API_KEY || "",
  team: env.VITE_HQ_TEAM || "",
  interval: 30_000,
};

export const normalize = (s) =>
  String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").trim();
const tokens = (s) => normalize(s).split(/\s+/).filter(Boolean);

/** A pessoa do escritório casa com o perfil do Yellow Space se todos os nomes dela estão no nome de lá. */
export function matchMember(person, members) {
  const want = tokens(person.hub || person.name);
  return members.find((m) => {
    const have = new Set(tokens(m.name));
    return want.every((t) => have.has(t));
  });
}

/** Segundos da tarefa agora, a partir do que a API mediu em `syncedAt`. */
export function elapsedNow(timer, now = Date.now()) {
  if (!timer) return 0;
  const extra = timer.state === "running" ? (now - timer.syncedAt) / 1000 : 0;
  return Math.max(0, Math.floor(timer.elapsed + extra));
}

export function clock(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

/** Texto curto do cronômetro: "01:23:45" rodando, "Pausado · 01:23:45" parado. */
export function timerText(timer, now) {
  if (!timer) return "";
  const t = clock(elapsedNow(timer, now));
  return timer.state === "paused" ? `Pausado · ${t}` : t;
}

/**
 * Aplica a resposta da API nas pessoas. Quem está no Yellow Space ganha `p.hq`
 * (tarefa, projeto e cronômetro) e `p.task` passa a ser a tarefa de lá; quem
 * não foi encontrado continua com o que foi digitado à mão.
 * Devolve true se algo além do relógio mudou.
 */
export function applyCrew(people, data, now = Date.now()) {
  const members = Array.isArray(data?.members) ? data.members : [];
  const generated = Date.parse(data?.generated_at) || now;
  const sig = (p) => (p.hq ? `${p.hq.state}|${p.hq.project}|${p.hq.title}` : "manual");
  let changed = false;
  for (const p of people) {
    const before = sig(p);
    const m = matchMember(p, members);
    if (!m) {
      p.hq = null;
    } else {
      const busy = m.state !== "idle" && m.task;
      p.hq = {
        state: busy ? m.state : "idle",
        project: busy ? m.task.project || "" : "",
        title: busy ? m.task.title : "",
        // `elapsed_seconds` vale em `generated_at`; corrige a diferença até aqui.
        timer: busy
          ? { state: m.state, elapsed: m.elapsed_seconds + (m.state === "running" ? (now - generated) / 1000 : 0), syncedAt: now }
          : null,
      };
      p.task = p.hq.title;
    }
    if (sig(p) !== before) changed = true;
  }
  return changed;
}

/**
 * Consulta a API a cada `HQ.interval` e quando a aba volta a ficar visível.
 * onData(changed) roda depois de aplicar; onStatus({ok, at, error}) informa o estado.
 */
export function startHqSync(people, { onData, onStatus }, fetchImpl = fetch) {
  if (!HQ.url) return null;
  let timer = null;
  let lastOk = 0;
  async function poll() {
    clearTimeout(timer);
    try {
      const url = new URL(HQ.url, location.href);
      if (HQ.team) url.searchParams.set("team", HQ.team);
      const res = await fetchImpl(url, { headers: HQ.key ? { "x-hq-key": HQ.key } : {}, cache: "no-store" });
      if (!res.ok) throw new Error(res.status === 401 ? "chave recusada" : `HTTP ${res.status}`);
      const data = await res.json();
      const changed = applyCrew(people, data);
      lastOk = Date.now();
      onData(changed);
      onStatus({ ok: true, at: lastOk });
    } catch (error) {
      onStatus({ ok: false, at: lastOk, error: String(error.message || error) });
    }
    if (!document.hidden) timer = setTimeout(poll, HQ.interval);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearTimeout(timer);
    else poll();
  });
  poll();
  return { poll };
}
