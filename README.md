# YellowKite — Nosso escritório

Escritório virtual isométrico do Setor de Tecnologia, com os seis integrantes da equipe e a identidade visual oficial fornecida pelo usuário.

## Executar

Requer Node.js 22+ e npm. Validado com Node 24.

```sh
npm ci
npm run dev -- --strictPort
```

O Vite escuta em `0.0.0.0:3000`. Em um ambiente Cloud, use um preview HTTP configurado nessa porta ou encaminhamento SSH para acessar a aplicação.

```sh
npm run build
npm run preview -- --strictPort
npm test
```

Os testes usam Playwright com Chromium em `/usr/bin/chromium`. Para outro local, defina `CHROMIUM_PATH` com o caminho do executável. A suíte inicia o servidor automaticamente se necessário.

## Usar

- A tela mostra só o agora: quem está fazendo o quê, há quanto tempo e quem está livre. Não há fila.
- Sem o Yellow Space ligado, clique no personagem, no cartão da pessoa ou em **Nova tarefa** para escrever a missão atual; **Concluir missão** deixa a pessoa livre.
- **Salvar alterações** persiste no armazenamento local do navegador. Fechar sem salvar descarta a edição. Salve antes de trocar de colaborador.
- Sem tarefa atual, o personagem exibe **Livre para decolar**.
- A equipe divide uma mesa única, três de cada lado. Personagens levantam para café, água, conversas de um minuto com um colega ou (quem está livre) o lounge, e voltam às suas estações. Eles andam pela grade de tiles com desvio de móveis e uns dos outros. Isso não modifica as tarefas nem representa presença real.
- Passe o mouse (ou o foco do teclado) em alguém para ver o status, o projeto, a tarefa atual e o tempo; o botão **Tarefas** mostra ou esconde a tarefa no crachá de cada um.
- O escritório ocupa toda a área abaixo do header. Os painéis de informações e equipe flutuam sobre a sala e podem ser expandidos ou recolhidos, sem redimensionar o cenário. É possível pausar as animações, controlar o zoom pelos botões ou scroll (50% a 250%), arrastar o fundo para mover a visão e centralizar pelo botão de porcentagem. A preferência de movimento reduzido do sistema é respeitada.
- Em telas pequenas, os painéis começam recolhidos; o botão **Equipe** abre ou recolhe a lista por cima da sala. Listas e diálogos têm rolagem interna quando necessário.

## Tarefas do Yellow Space

O escritório pode puxar do Yellow Space a tarefa de cada um, o projeto (cliente) e o tempo do cronômetro (rodando ou pausado). Quem vem de lá aparece com o projeto no crachá e o relógio andando, e não é editado aqui: play, pausa e concluir são feitos no Yellow Space. Café, água e conversa na sala são só animação e não param o relógio.

- A API é a função `hq-crew-status` no repo `yellow-kite-hub` (`supabase/functions/hq-crew-status`). Ela devolve só nome, estado, tarefa, projeto e tempo das pessoas do time "Engenharia de Soluções".
- Para ligar, copie `.env.example` para `.env.local` e preencha `VITE_HQ_API_URL` e `VITE_HQ_API_KEY`. Sem isso, tudo segue manual como antes.
- Para ver sem tocar no sistema de verdade: `npm run dev` e abra `http://localhost:3000/?hq-demo` (dados inventados no formato da API).
- As pessoas são casadas pelo nome: todos os nomes daqui precisam estar no nome de lá, sem ligar para acento. Se não bater, dá para pôr `hub: "Nome como está no Yellow Space"` na pessoa em `src/main.js`.

## Escopo da primeira versão

Os dados iniciais são exemplos, sinalizados na interface. As tarefas são armazenadas por navegador/origem via `localStorage`; não há autenticação, backend ou sincronização entre usuários. Os avatares são ilustrativos, sem pretensão de retratar a aparência dos integrantes. Nenhum dado é enviado a um servidor externo. Fontes e logos são servidas localmente.

## Organização

- `src/main.js`: equipe (cores, cabelo, acessórios, itens da mesa), tarefas, persistência e interação.
- `src/scene/iso.js`: projeção isométrica e primitivas de pixel art (polígonos sem antisserrilhado, contorno automático).
- `src/scene/room.js`: planta da sala, tiles bloqueados, pontos de pausa, mobília e paredes (janela segue a hora do dia, relógio mostra a hora real, quadro branco mostra quantos estão livres e quantos em missão).
- `src/scene/avatar.js`: bonecos em pixel art com poses (andar, sentar e digitar, beber, conversar).
- `src/scene/path.js`: A* em 8 direções.
- `src/scene/engine.js`: comportamento, reserva de tiles contra colisão, ordenação de profundidade, câmera e balões.
- `src/style.css`: layout responsivo.
- `public/yellowkite-{black,white}.svg`: logos originais fornecidas.
- `src/hq.js`: leitura da API do Yellow Space e cronômetro.
- `tests/office.spec.js`: fluxos funcionais, responsividade, animação e persistência.
- `tests/hq.spec.js`: integração com o Yellow Space (nomes, cronômetro, demo, API fora do ar).
