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

- Clique no personagem, no cartão da pessoa ou em **Nova tarefa**.
- Edite a missão atual, adicione tarefas à fila, reordene ou remova itens.
- **Concluir e iniciar a próxima** avança a fila; sem missão atual, **Iniciar próxima tarefa** inicia a primeira da fila.
- **Salvar alterações** persiste no armazenamento local do navegador. Fechar sem salvar descarta a edição. Salve antes de trocar de colaborador.
- Sem tarefa atual, o personagem exibe **Livre para decolar**.
- A equipe divide uma mesa única, três de cada lado. Personagens levantam para café, água, conversas de um minuto com um colega ou (quem está livre) o lounge, e voltam às suas estações. Eles andam pela grade de tiles com desvio de móveis e uns dos outros. Isso não modifica as tarefas nem representa presença real.
- Passe o mouse (ou o foco do teclado) em alguém para ver o status, a tarefa atual e a fila; o botão **Tarefas** mostra ou esconde a tarefa no crachá de cada um.
- O escritório ocupa toda a área abaixo do header. Os painéis de informações e equipe flutuam sobre a sala e podem ser expandidos ou recolhidos, sem redimensionar o cenário. É possível pausar as animações, controlar o zoom pelos botões ou scroll (50% a 250%), arrastar o fundo para mover a visão e centralizar pelo botão de porcentagem. A preferência de movimento reduzido do sistema é respeitada.
- Em telas pequenas, os painéis começam recolhidos; o botão **Equipe** abre ou recolhe a lista por cima da sala. Listas e diálogos têm rolagem interna quando necessário.

## Escopo da primeira versão

Os dados iniciais são exemplos, sinalizados na interface. As tarefas são armazenadas por navegador/origem via `localStorage`; não há autenticação, backend ou sincronização entre usuários. Os avatares são ilustrativos, sem pretensão de retratar a aparência dos integrantes. Nenhum dado é enviado a um servidor externo. Fontes e logos são servidas localmente.

## Organização

- `src/main.js`: equipe (cores, cabelo, acessórios, itens da mesa), tarefas, persistência e interação.
- `src/scene/iso.js`: projeção isométrica e primitivas de pixel art (polígonos sem antisserrilhado, contorno automático).
- `src/scene/room.js`: planta da sala, tiles bloqueados, pontos de pausa, mobília e paredes (janela segue a hora do dia, relógio mostra a hora real, quadro branco reflete a fila).
- `src/scene/avatar.js`: bonecos em pixel art com poses (andar, sentar e digitar, beber, conversar).
- `src/scene/path.js`: A* em 8 direções.
- `src/scene/engine.js`: comportamento, reserva de tiles contra colisão, ordenação de profundidade, câmera e balões.
- `src/style.css`: layout responsivo.
- `public/yellowkite-{black,white}.svg`: logos originais fornecidas.
- `tests/office.spec.js`: fluxos funcionais, responsividade, animação e persistência.
