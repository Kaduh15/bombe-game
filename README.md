# 💣 Bombe — Desafio de Leitura

Jogo educativo de alfabetização para crianças. A criança lê palavras em voz alta enquanto a **bomba com pavio queimando** conta o tempo — a professora valida cada leitura e a pontuação cresce. Se o tempo acabar... 💥

## 🎯 Funcionalidades

- **Setup rápido**: escolha a lista de palavras, o tempo da partida (10s a 120s), tempo extra por acerto e o modo ranking
- **Bomba animada**: pavio que queima em tempo real, com chama, brasas e tremor conforme o tempo esgota
- **Validação pela professora**: botão gigante **ACERTO!** + atalhos de teclado (`Espaço`/`Enter`)
- **Pontuação por agilidade**: `100 − 5 × segundos`, mínimo de 10 pontos por palavra
- **Explosão dramática**: flash, tremor de tela, burst vetorial e som de explosão 💥
- **Ranking**: melhor pontuação por aluno, com medalhas 🥇🥈🥉
- **Painel da professora**: CRUD de palavras, listas e alunos, ajustes de som e animações
- **Áudio 100% sintetizado** (Web Audio API) — pavio queimando, tremor e efeitos, sem arquivos de mídia
- **PWA offline**: funciona sem internet após o primeiro acesso

## 🛠️ Stack

| Camada | Tecnologia |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| Estilo | Tailwind CSS 4 |
| Estado | Zustand (com persistência em `localStorage`) |
| Animação | anime.js + CSS puro |
| PWA | vite-plugin-pwa + Workbox |
| Testes/Lint | Vitest, oxlint |

## 🚀 Rodando localmente

Pré-requisitos: Node.js 24+ e npm.

```bash
npm install
npm run dev        # servidor de desenvolvimento
npm run build      # build de produção (tsc + vite)
npm run preview    # serve a build em http://localhost:4173
npm run lint       # oxlint
npx vitest run     # testes
```

## 🐳 Docker

O projeto inclui um `Dockerfile` multi-estágio (build com Node → serve com nginx) e um `docker-compose.yml`.

### Variáveis de ambiente

Copie o exemplo e ajuste conforme necessário:

```bash
cp .env.example .env
```

| Variável | Padrão | Descrição |
|---|---|---|
| `BOMBE_PORT` | `8080` | Porta HTTP no host (troque se já estiver em uso) |

> ⚠️ **Segurança**: o arquivo `.env` é ignorado pelo Git e nunca deve ser enviado ao repositório remoto. Apenas o `.env.example` (sem valores sensíveis) é versionado.

### Subindo o container

```bash
docker compose up -d --build
# acesse http://localhost:8080
```

### Porta ocupada?

Basta editar o `.env` e reiniciar:

```bash
# .env
BOMBE_PORT=8081

docker compose up -d
# acesse http://localhost:8081
```

### Parando

```bash
docker compose down
```

## 📁 Estrutura

```
src/
├── core/          # Regras puras e testáveis (engine, scoring, palavras, ranking)
├── store/         # Stores Zustand + persistência
├── storage/       # Camada de localStorage
├── audio/         # Sons sintetizados (Web Audio API)
├── components/
│   ├── game/      # Bomba, explosão, contagem, palavra, ranking…
│   ├── screens/   # Setup, jogo, resultado
│   ├── teacher/   # Painel da professora (palavras, alunos, ajustes)
│   └── ui/        # Botão, card, input, modal
├── hooks/         # useReducedMotion, useGameClock, useValidateShortcut
└── data/          # Listas de palavras iniciais
```

## 📝 Licença

Projeto educacional de uso livre.
