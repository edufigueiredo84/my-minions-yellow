import { defineConfig } from "vite";

// Só no `npm run dev`: /hq-mock responde como a função hq-crew-status do
// Yellow Space, com dados inventados, para ver a integração sem tocar no
// sistema de verdade. Abrir http://localhost:3000/?hq-demo
function hqMock() {
  const boot = Date.now();
  const ago = (min) => new Date(boot - min * 60_000).toISOString();
  const crew = [
    { name: "João Marcelo Andrade", state: "running", title: "Integração da API de pagamentos", project: "Machina", base: 3 * 3600 + 120, since: 42 },
    { name: "Helber Kauê Lima", state: "paused", title: "Ajustes no dashboard", project: "Vertical Locações", base: 5400, since: 15 },
    { name: "Gabriel Xavier", state: "running", title: "Otimização das consultas", project: "NI Imóveis", base: 1800, since: 8 },
    { name: "Daniely Vasconcelos", state: "running", title: "Testes do fluxo de cadastro", project: "Machina", base: 600, since: 25 },
    { name: "Pedro Marinho", state: "idle" },
    { name: "Eduardo Figueiredo", state: "running", title: "Novo fluxo de onboarding", project: "Ymob 360", base: 7200, since: 64 },
  ];
  return {
    name: "hq-mock",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use("/hq-mock", (_req, res) => {
        const now = Date.now();
        const members = crew.map((c, i) => {
          const busy = c.state !== "idle";
          const session = c.state === "running" ? (now - (boot - c.since * 60_000)) / 1000 : 0;
          return {
            id: `demo-${i}`,
            name: c.name,
            avatar_url: null,
            state: c.state,
            task: busy ? { id: `task-${i}`, title: c.title, project: c.project, delivery: "Dezembro" } : null,
            elapsed_seconds: busy ? Math.floor(c.base + session) : 0,
            since: busy ? ago(c.since) : null,
          };
        });
        res.setHeader("Content-Type", "application/json");
        res.setHeader("Cache-Control", "no-store");
        res.end(JSON.stringify({ team: "Engenharia de Soluções", source: "team", generated_at: new Date(now).toISOString(), members }));
      });
    },
  };
}

export default defineConfig({ plugins: [hqMock()] });
