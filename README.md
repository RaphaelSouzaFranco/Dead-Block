# DEAD BLOCK — Survival Isométrico Pixel Art

**DEAD BLOCK** é um jogo de ação e sobrevivência *roguelite* em perspectiva isométrica 2.5D com estética pixel art retrô, desenvolvido inteiramente com **HTML5 Canvas**, **JavaScript (ES Modules)** e **Web Audio API**.

O quarteirão caiu. Sobreviva a hordas infinitas de zumbis em um cruzamento urbano noturno, utilize carros e barricadas como cobertura tática, colete suprimentos no chão e evolua seu arsenal com combinações poderosas de upgrades até enfrentar chefes urbanos a cada 5 hordas.

---

## Destaques

- **100% Procedural (Zero Assets Externos):** Todos os sprites pixel art, silhuetas de *hit flash*, ícones SVG 16×16 dos upgrades e efeitos sonoros 8-bit/16-bit são gerados em tempo real via código (`Canvas 2D` + `Web Audio API`).
- **Renderização Isométrica 2.5D:** Ordenação dinâmica por profundidade (`x + y`), iluminação ambiente (postes, barris em chamas, sirene policial piscando), partículas físicas, marcas no asfalto, ondas de choque, vinheta noturna e *screen shake*.
- **Progressão Roguelite:** Sistema duplo de melhorias — **Upgrades Minors** coletados no chão durante o combate e **Upgrades Majors** escolhidos em cartas (1 de 3) ao final de cada onda.
- **Chefes com Ataques Telegrafados:** A cada 5 hordas, um chefe urbano entra na arena com barra de vida dedicada, avisos visuais no chão e transição para o **Modo Fúria** abaixo de 50% de HP.
- **Desktop e Mobile:** Suporte nativo para teclado + mouse e joysticks duplos *touch* em smartphones e tablets.
- **Recordes Locais:** Salva automaticamente sua maior horda e pontuação máxima via `localStorage`.

---

## Controles

### Desktop

| Tecla / Ação | Função |
| --- | --- |
| `W` `A` `S` `D` ou `Setas` | Movimentação alinhada à visão isométrica |
| `Mouse` | Mirar |
| `Clique Esquerdo` (segurar) | Disparar continuamente |
| `Espaço` | Dash evasivo (com invulnerabilidade temporária) |
| `1`, `2`, `3` | Escolher carta de Upgrade Major ao fim da horda |
| `P` ou `Esc` | Pausar / Continuar |
| `M` | Silenciar / Ativar som |

### Mobile / Tablet (Touch)

Os controles *touch* são ativados automaticamente em dispositivos sensíveis ao toque:

- **Joystick Esquerdo:** Movimentação.
- **Joystick Direito:** Mira e disparo automático.
- **Botão `DASH`:** Dash evasivo.

---

## Mecânicas de Gameplay

### Upgrades Minors (Suprimentos no Chão)

Zumbis abatidos têm chance de soltar itens no mapa, além de lançamentos periódicos na arena. Basta passar por cima para coletar:

| Item | Efeito |
| --- | --- |
| **Escudo Temporário** | Concede **+25 de escudo** (acumulável até 75) com duração de 18s |
| **Balas Incendiárias** | **+10 disparos** que aplicam queimadura contínua ao longo do tempo |
| **Balas Perfurantes** | **+12 disparos** capazes de atravessar até 2 inimigos adicionais |
| **Balas Explosivas** | **+6 disparos** que detonam em área ao atingir inimigos ou obstáculos |
| **Kit Médico** | Recupera **+25 de vida** |
| **Adrenalina** | Por 8s, aumenta em **+35% a velocidade** e **+45% a cadência de tiro** |

### Upgrades Majors (Fim de Horda — 1 de 3)

Ao eliminar todos os inimigos da horda, você recupera +15 de vida e escolhe 1 entre 3 melhorias permanentes para a partida:

| Upgrade | Raridade | Nível Máx. | Efeito |
| --- | --- | :---: | --- |
| **Cano Múltiplo** | Épico | 3 | +1 projétil em leque por disparo |
| **Drone Sentinela** | Épico | 2 | Drone orbital que mira e dispara automaticamente |
| **Balas Ricochete** | Épico | 2 | Projéteis ricocheteiam para +1 zumbi próximo ao acertar |
| **Explosão Viral** | Épico | 3 | +22% de chance de inimigos abatidos explodirem em área |
| **Dash Eletrostático** | Raro | 2 | O Dash libera uma onda elétrica que fere, empurra e desacelera |
| **Munição Criogênica** | Raro | 2 | Tiros congelam e reduzem a velocidade dos inimigos |
| **Mira Letal** | Raro | 3 | +15% de chance crítica e +0.4× no multiplicador crítico |
| **Sobrevivência Bruta** | Raro | 3 | +20 HP máx., cura +25 e recupera vida a cada 3 abates |
| **Gatilho Rápido** | Comum | 4 | +22% de cadência de tiro |
| **Calibre Pesado** | Comum | 4 | +28% de dano base e maior empurrão (*knockback*) |
| **Ímã de Suprimentos** | Comum | 3 | Maior raio de atração de pickups e +25% na chance de drop |
| **Botas Táticas** | Comum | 3 | +15% de velocidade e -20% na recarga do Dash |

> Caso você maximize todos os 12 upgrades, cartas bônus épicas passam a aparecer (**Sobrevivente Lendário**, **Fúria Urbana** e **Arsenal Completo**).

---

## Inimigos e Chefes

### Zumbis Comuns

- **Andarilho** *(Horda 1+):* Equilibrado, avança em grupo pelas quatro avenidas.
- **Corredor** *(Horda 2+):* Menos vida, porém muito veloz para encurralar o jogador.
- **Tóxico** *(Horda 3+):* Explode em uma nuvem ácida ao morrer, ferindo quem estiver próximo.
- **Brutamontes** *(Horda 4+):* Blindado, resistente a empurrão, com alta vida e dano elevado.

### Chefes Urbanos (A cada 5 Hordas)

1. **Colosso do Asfalto** — Combina impactos sísmicos em área (`slam`), investidas (`charge`) e rajadas radiais (`volley`).
2. **Matriarca Tóxica** — Especialista em rajadas ácidas em leque e ondas sísmicas.
3. **Carniceiro Blindado** — Alterna investidas furiosas com fogo pesado em área.

Ao atingir **50% de vida**, o chefe ativa o **Modo Fúria**, ganhando velocidade, reduzindo o intervalo entre ataques e invocando 2 corredores de reforço. Derrotá-lo garante 3 suprimentos no chão e pelo menos uma carta **Épica** na tela de upgrades.

---

## Estrutura do Projeto

```text
Dead-Block/
├── index.html                  # Marcação HTML (canvas, HUD, controles touch e modais)
├── package.json                # Scripts e dependência do Vite
├── vite.config.js              # Configuração de build/deploy (base relativa)
├── .gitignore                  # Arquivos ignorados pelo Git
├── README.md                   # Documentação do projeto
├── public/
│   └── favicon.png             # Ícone pixel art 32x32 na aba do navegador
└── src/
    ├── main.js                 # Ponto de entrada, gameLoop e inicialização
    ├── styles/
    │   └── main.css            # Estilos retrô (.pixel-panel, scanlines, joysticks)
    ├── core/
    │   ├── config.js           # Constantes (TILE_W, TILE_H, MAP_SIZE, estados)
    │   ├── state.js            # Estado centralizado da partida e partículas/textos
    │   ├── iso.js              # Projeção isométrica, canvas, câmera e screen shake
    │   ├── audio.js            # Motor SoundFX procedural (Web Audio API)
    │   └── input.js            # Teclado, mouse e controles touch
    ├── assets/
    │   └── sprites.js          # Sprites pixel art procedurais e ícones SVG dos Majors
    ├── data/
    │   ├── upgrades.js         # Definições de MINOR_TYPES, MAJOR_UPGRADES e bônus
    │   ├── enemies.js          # ZOMBIE_PRESETS e BOSS_VARIANTS
    │   └── achievements.js     # 12 conquistas persistentes e avaliação de progresso
    ├── world/
    │   └── city.js             # Geração da arena urbana, obstáculos e colisões
    ├── systems/
    │   ├── combat.js           # Tiro, projéteis, explosões, dash, dano e pickups
    │   └── waves.js            # Controle de hordas, spawn de zumbis e IA dos chefes
    ├── render/
    │   └── renderer.js         # Renderização isométrica 2.5D e ordenação por profundidade
    └── ui/
        └── hud.js              # HUD, banner de horda, modais de upgrade, pausa e game over
```

---

## Como Executar Localmente

Como o projeto utiliza **ES Modules** nativos (`<script type="module">`), ele deve ser servido por um servidor HTTP local (abrir `index.html` diretamente via `file://` é bloqueado por CORS nos navegadores).

### Opção 1 — Com Vite (Recomendado)

Requer [Node.js](https://nodejs.org/) instalado.

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar servidor de desenvolvimento com recarregamento instantâneo
npm run dev
```

Para gerar o build de produção minificado na pasta `dist/`:

```bash
npm run build
npm run preview
```

### Opção 2 — Servidor Estático Simples (Sem Build)

Você pode abrir o projeto diretamente usando a extensão **Live Server** no VS Code (clicando em *Go Live* no `index.html`) ou qualquer servidor local:

```bash
npx serve .
# ou
python -m http.server 8080
```

Depois, acesse `http://localhost:8080` no navegador.

---

## Deploy

- **Vercel / Netlify:** Conecte o repositório GitHub; o comando `npm run build` e o diretório de saída `dist` são detectados automaticamente.
- **GitHub Pages:** Como `vite.config.js` já utiliza `base: './'`, basta publicar o conteúdo gerado em `dist/` via GitHub Actions ou branch `gh-pages`.
- **itch.io:** Execute `npm run build`, compacte o conteúdo de `dist/` em um arquivo `.zip` e envie como jogo **HTML5**.

---

## Roadmap (Próximos Updates)

- [ ] Migrar Tailwind CDN para build local com Vite/Tailwind CSS para máxima performance offline.
- [ ] Ajustar viewport mobile para `100dvh` e adicionar meta tags Open Graph para compartilhamento.
- [ ] Novos tipos de armas desbloqueáveis (escopeta, submetralhadora, rifle laser).
- [ ] Eventos dinâmicos de horda (apagão nos postes, névoa tóxica, chuva ácida).
- [ ] Trilha sonora *chiptune* procedural com controle separado de música e efeitos.
- [x] Tabela de conquistas e estatísticas detalhadas ao fim da partida.