# Auto Strike — Protótipo Fase 1-2 + Meta-Progressão (GDD auto-shooter 2D)

Jogo jogável em arquivo único (`index.html`), HTML5 Canvas + WebAudio, 100% offline.
Abra `index.html` em qualquer navegador (desktop ou mobile).

## Controles
- Movimento: WASD/Setas ou joystick virtual (toque na metade esquerda)
- Disparo: 100% automático (mira no inimigo mais próximo dentro do alcance, com marcador visual)
- Esquiva: Espaço/Shift ou toque na metade direita (0,22s de invencibilidade, cooldown 1s)
- Habilidade do herói: E ou botão no canto superior direito
- Level up: teclas 1/2/3 ou clique na carta
- M: alternar redução de screen shake (acessibilidade) · R: voltar ao menu

## Sistemas implementados (mapeamento no GDD)
| GDD | Status |
|---|---|
| 2.1 Controles + esquiva com i-frames | ✅ |
| 2.2 Mira automática + indicador de alvo | ✅ (prioridade: mais próximo) |
| 2.3 HP, escudo, invencibilidade pós-dano (0,8s) | ✅ |
| 2.4 Coleta automática magnética | ✅ |
| 2.5 Level up na run: 3 cartas, 14 habilidades, níveis 1-5, limite de 6 slots | ✅ Reroll das cartas com gemas (3 gemas, +2 a cada reroll na mesma escolha; botão ou tecla R) |
| 5.1 Checkpoints a cada 3 estágios | ✅ Na derrota no Stage Mode, botão "DO CHECKPOINT" reinicia do primeiro estágio do bloco de 3 (fases 1/4/7/10/13) |
| 3.4 Skins cosméticas | ✅ 3 skins por herói (padrão + 2 compradas com gemas: 20 e 35 💎) na aba HERÓIS; apenas visual, troca as cores da roupa no jogo e nos cartões |
| Baú de marco (referência Autogun) | ✅ Ao conceder prêmio de marco (estágios 5/10/15), baú animado com faixa dourada exibido na tela de resultados |
| 2.5.2 Sinergias (Congelamento+Ricochete, Veneno+Explosão, Raio+Cadência) com ícone no HUD | ✅ |
| 2.5.3 Combo com marcos (10/25/50/100+), bônus temporário, reset por dano/3s | ✅ |
| 2.6 Feedback: partículas, números de dano (branco/crítico amarelo/vermelho), screen shake, hitstop, sons com tom variando por combo, vibração | ✅ |
| 7.5 HUD (HP, XP, moedas, combo, habilidades, boss bar) + tela de resultados | ✅ |
| 7.7 Anti-monotonia: evento aleatório a cada ~30s (horda, elite, baú, fonte de cura) | ✅ |
| 7.8 BOSS: 3 fases, 3 ataques telegrafados (rajada, investida, impacto em área), recompensa garantida | ✅ |
| 8.2 Áudio: WebAudio sintetizado (sem assets) | ✅ |
| 8.2 / 9.3 Acessibilidade: aba AJUSTES | ✅ Reduzir screen shake (tecla M) · flashes de dano na tela on/off · som on/off · volume 0-100% · vibração on/off · remapeamento de teclas (mover, esquiva, habilidade; setas sempre ativas) · configurações persistem em localStorage |
| Inimigos: 5 tipos (grunt, atirador, voador, explosivo, elite) | ✅ |
| Recorde local (localStorage) | ✅ |

## Fase 2 — Progressão permanente (GDD seções 3, 4, 6)
| GDD | Status |
|---|---|
| 3.1 Heróis com mecânica exclusiva (não só atributos) | ✅ BRUTUS (dano por proximidade + escudo na esquiva), SOMBRA (pós-esquiva: crítico garantido + perfuração), VETES (gerenciamento de calor/superaquecimento) |
| 3.1 Habilidade ativa com cooldown | ✅ Onda de Choque / Golpe Fantasma / Rajada Rápida (tecla E) |
| 3.2 Nível de herói (XP das runs) + estrelas com shards (elites/boss) | ✅ 1-20, +8%/estrela, traços em 3★ e 5★ |
| 3.3 Desbloqueio de heróis com moedas | ✅ 1 padrão + 2 desbloqueáveis |
| 4.1-4.3 Equipamentos: arma + armadura + acessório, 5 raridades, nível (máx. 10×raridade) | ✅ |
| 4.3 Fusão: 3 itens do mesmo tipo/raridade → 1 superior | ✅ |
| 4.2/4.4 Tipos de equipamento com características próprias (GDD: comportamento, não só números) | ✅ Armas: Pistola (equilibrada), Metralhadora (cadência ×1.6, dano ×0.55), Escopeta (3 pellets espalhados, alcance curto), Sniper (alcance ×1.7, dano ×2.5, tiro lento), Arco (perfurante), Plasma (projétil grande + explosão); Armaduras: Leve/Média/Pesada/Rúnica (HP e mobilidade) |
| 4.2 Bônus extras progressivos por raridade | ✅ Cada nível de raridade acima de Comum: +6% cadência (arma), Raro+ perfura +1, Épico+ ricocheteia +1 e +5% crítico, Lendária mantém tiro explosivo a cada 5; armadura: Incomum+ -5% dano de projéteis, Rara+ -10%, Lendária cura +2% ao abater |
| 4.4 Efeitos comportamentais | ✅ Raro: perfura +1 · Épico: ricocheteia +1 · Lendário: a cada 5 tiros, tiro explosivo · Acessórios condicionais (crítico, ímã, cura a cada 10 abates, escudo abaixo de 30% HP) · Armadura Épica+: -10% dano de projéteis |
| 4.5 Conjuntos (sets) | ✅ 3 sets temáticos (Caçador, Guardião, Tempestade) em ~60% dos drops; bônus com 2 peças (menor) e 3 peças (maior): Caçador +10% dano / +20% vs elites·BOSS · Guardião +15% HP / -10% dano recebido · Tempestade +10% cadência / +1 salto de raio; conjuntos ativos e marcadores ◆ exibidos no inventário |
| Evolução de arma (2.5.2) | ✅ Arma Raro+ no nível máx. + 2 Mat. Evo (drop do BOSS) → forma RAILGUN (dano ×1.8, perfura +3) |
| 6.1 Economia persistente | ✅ Moedas, gemas, shards e materiais salvos em localStorage; drops da run entram no inventário ao terminar |
| 6.1 Gemas (moeda rara) | ✅ Obtidas **apenas** em conquistas (Flagelo +10, Pesadelo dos Bosses +20, Imparável +5, Perfeição +50), eventos (2 gemas por marco atingido, exibidas na tela de resultados) ou pacotes da loja; nunca dropam em estágios; troca de 40 gemas → 2.500 moedas na loja |
| 6.3 Loja de gems (kits) | ✅ Aba LOJA: Kit Iniciante (80 gemas), Kit Intermediário (500) e Kit Avançado (1.600, melhor valor) com **preços adaptados à moeda da localidade** via `Intl.NumberFormat` + região do navegador (BRL, USD, EUR, GBP, JPY, MXN, INR; fallback USD); compra em duas etapas (COMPRAR → CONFIRMAR) — pagamento simulado no demo, ponto de integração para Play Billing / StoreKit na publicação |
| Menu de meta-progressão | ✅ Abas JOGAR / HERÓIS / EQUIPAMENTOS (equipar, melhorar, fundir, evoluir) |

## Fase 3 (parcial) — Modo Stage, Eventos e Loja (GDD §5.1, 5.2, 5.3, 6.3, 7.6)
| GDD | Status |
|---|---|
| 5.1 Stage Mode: 8 mapas × 15 estágios + BOSS final no 15º | ✅ Dificuldade escala por mapa (×1,0 a ×3,8) e por estágio (menos agressivo para acomodar 15); mini-BOSS no meio (8º); prêmios de marco |
| 5.1b Prêmios de marco por fase (referência Autogun Heroes) | ✅ Cartões de marco na aba STAGE com barra de progresso e estado RECEBIDO; concessão única por mapa na vitória do estágio e destaque na tela de resultados — estágio 5: 500 moedas + 1 Mat.Evo; estágio 10: 1 equipamento Épico + 10 gemas; estágio 15 (fase completa): 1 equipamento Lendário + 20 gemas + 3 Mat.Evo |
| 5.1 Desbloqueio progressivo | ✅ Fase seguinte libera ao completar a atual; mapa seguinte libera ao derrotar o BOSS anterior |
| 5.1 Sistema de estrelas (1-3★) | ✅ 1★ completar · 2★ HP ≥ 50% · 3★ sem tomar dano |
| 5.1 Drops | ✅ Escalam com mapa/fase; BOSS garante drop ≥ Raro |
| 5.2 Endless + rankings | ✅ Desbloqueado ao completar a campanha; salas infinitas de 20s com mapa temático aleatório, +18% de dificuldade por sala, mini-BOSS a cada 10 salas e BOSS completo a cada 25; ranking local persistido (maior sala, maior score, maior combo) exibido no menu e na tela de resultados |
| 5.2 Sobrevivência clássica | ✅ Mantida no menu (BOSS aos 90s) |
| 5.3 Eventos semanais (7 tipos) | ✅ Aba EVENTO: Horda Infinita (seg), Caça ao BOSS (ter, rush de 3 BOSSes), Corrida contra o Tempo (qua), Sem Dano (qui), Sniper (sex, alcance +80%), Caos (sáb, inimigos aleatórios), Recompensa Dupla (dom) — 4 dificuldades (Fácil a Nightmare, recompensa ×1,0 a ×3,5), marcos com bônus de moedas e recorde local por evento/dificuldade |
| 6.3 Loja in-game | ✅ Aba LOJA: rotação diária determinística de 3 ofertas com desconto (materiais, shards, equipamentos garantidos), compra única por dia, renovada automaticamente |
| 7.3 Tutorial interativo | ✅ 6 passos guiados (movimento, tiro automático, esquiva, coleta, level up, habilidade [E]) com banner no HUD, ~2 min; recompensa: 1 arma Uncommon + 100 moedas; botão no menu até concluir (uma vez só) |
| 6.5 Diárias + missões | ✅ Aba LOJA: recompensa diária de login (50 moedas + 25/streak até 7 + 1 Mat.Evo, com streak que zera em dia pulado); 3 missões diárias com rotação determinística (abates, moedas, BOSS, combo, salas Endless, estágios, sem dano) com barra de progresso e resgate; missão semanal "complete 5 estágios → 1 arma Épica garantida" |
| 7.2 Livro de inimigos | ✅ Aba BESTIÁRIO: abates por tipo registrados automaticamente (6 entradas, incluindo BOSS); entradas bloqueadas (\"???\") até o primeiro abate, com fraqueza e recompensas |
| 7.2 Conquistas | ✅ Aba CONQUISTAS: 10 metas de longo prazo (abates, BOSSes, combo x50, estrelas, moedas, arsenal) com recompensas (moedas, gemas, shards, Mat.Evo); desbloqueio automático no fim da run e no boot; destaque na tela de resultados |
| 7.6 Curva de dificuldade | ✅ Primeiro mapa = tutorial estendido; inimigos novos aparecem conforme tempo×dificuldade |

## Visual side-scroller (GDD §5.1 / §8.1)
O jogo foi convertido de arena vertical para **platformer lateral** (referência cartoon):
- **Câmera e mundo**: **arena de tela fixa** (`worldW` = largura da tela, câmera parada em `camX = 0`) — todo o estágio é visível de uma vez, com plataformas distribuídas em 3 níveis degrau por toda a largura/altura (todos alcançáveis com o pulo); cenário desenhado em camadas de parallax
- **Física de plataforma**: gravidade, pulo (W/↑ ou botão touch), fast-fall (S/↓) e plataformas flutuantes one-way geradas por estágio em **degraus alcançáveis** (todos os níveis dentro da altura máxima do pulo, com segundo nível acessível a partir do primeiro; posição varia entre estágios; o cenário se mantém)
- **Paredes de cobertura**: pilares de pedra por estágio em **3 variantes** — do chão, **extensão suspensa de uma plataforma** ou **saindo do topo da tela** — que **bloqueiam projéteis dos dois lados**; bloqueiam a caminhada do jogador (puláveis por cima) e seguram inimigos terrestres — elites e mini-BOSSs arrebentam a cobertura; voadores passam por cima; **o topo das paredes com base na tela é plataforma**: o jogador pode pousar e caminhar sobre ele
- **8 cenários temáticos** (um por mapa): Cidade ao pôr do sol, Dunas, Gelo, Pântano, Caverna, Lava, Céu e Núcleo — cada um com céu, sol/luar, silhuetas de parallax e decoração próprios; apenas plataformas e paredes mudam entre estágios da mesma fase
- **3 monstros comuns por fase** com nomes e cores temáticos (ex.: Slime Verde/Morcego Roxo/Esporo Saltante na Cidade; Escorpião/Cacto Atirador/Abutre nas Dunas), distribuídos entre os estágios; tipos terrestres, atiradores e voadores com IA lateral
- **Mini-BOSS no estágio 3** de cada fase (elite reforçado com drop garantido ≥ Incomum) e **BOSS no estágio final**; o BOSS luta no chão com slam telegrafado (pule para esquivar) e investida horizontal
- **2 personagens iniciais grátis**: BRUTUS (masculino, Tanque) e SOMBRA (feminina, Assassina), desenhados com figuras animadas (pernas, cabelo, headband) e paletas próprias
- **Estilo chibi (referência Gunfire Hero)**: heróis com cabeça grande, dois olhos enormes com brilho, corpinho arredondado e arma na mão; monstros fofos e redondos com pezinhos, barriga clara e sombra suave abaixo; elites com chifres e sobrancelhas bravas
- **Estilo Autogun Heroes: Run and Gun (sci-fi cartoon)**: heróis soldados com capacete colorido e visor translúcido azulado com reflexo (Brutus com tapa-olho, homagem ao Gus); inimigos alienígenas ciclopes — um olho grande com íris colorida (ciano; vermelha em elites) e pupila em fenda vertical — com antenas oscilantes de pontas brilhantes; **BOSS de caveira gigante** (crânio de osso com bacias oculares brilhantes que ficam vermelhas na fase 2, nasal triangular e mandíbula com dentes); muzzle flash em estrela na ponta da arma a cada tiro e **rastro luminoso (tracer)** em todos os projéteis
- **Design desenhado para armas e equipamentos**: ícones próprios por tipo de arma (pistola, metralhadora, escopeta, sniper, arco, plasma + RAILGUN evoluída), peitoral de armadura com variantes por peso (placas/rúnica) e anéis de acessório, exibidos nos slots, inventário e cartas
- **Aba EQUIP com detalhes por tipo**: slots e inventário mostram o tipo do item (METR., ESCOP., SNIPER, ARM. PESADA...), painel de detalhes exibe características do tipo e a linha "Bônus de raridade" com os efeitos desbloqueados
- **Texturas ricas**: céu com nuvens em puffs derivando com o tempo, sol/luar com halo radial em 2 camadas, estrelas cintilando à noite e névoa no horizonte; chão com grama de borda recortada, fios de grama, ruído em 2 camadas e decoração por tema (cristais, cogumelos, flores, pedras); plataformas de pedra com gradiente, faixa de highlight, rachaduras, musgo e contorno escuro; glow nos projéteis (aliados e inimigos), contornos escuros no herói/monstros/BOSS e vinheta radial nos cantos
- Drops (moedas/gemas) caem com gravidade e quicam no chão; esquiva mantém janela de invencibilidade sem mover o herói sozinha
- **Otimizado para celular (Android/iOS, tela horizontal)**: overlay de "gire o dispositivo" em retrato, botões touch redimensionáveis (pulo e habilidade escalam com a tela), fullscreen + trava de orientação landscape no primeiro toque, meta tags de web-app (instalável na tela inicial), `viewport-fit=cover` e gestos de zoom/scroll desativados
- **Árvore de habilidades (aba inicial, referência Autogun Heroes)**: 10 talentos permanentes para todos os heróis em rede de nós conectados por linhas (raiz + ramo principal + ramos superior/inferior); nós travados em cinza, disponíveis em azul-claro e comprados coloridos com selo circular de nível; botão verde COMPRAR flutuante sobre o nó selecionado e painel de detalhes com custo; efeitos reais: Poder de Cura, Dano, Cadência de Tiro (+5%/nível), Vida Máxima, Blindagem, Velocidade, Precisão, Ímã, Sorte e Escudo Inicial aplicados no `recalcStats`

## Art Direction — Cartoon 2D Premium (refino visual)
Refatoração visual que mantém a jogabilidade intacta (colisões e balanceamento inalterados):
- **Proporção 1:2.5 (cabeça/corpo)**: figuras dos heróis redesenhadas com pernas longas, tronco e cabeça; escala via `heroScale()` (herói ocupa 10–12% da altura da tela)
- **Hitbox desvinculada do sprite**: o colisor do herói (r=14) cobre apenas pernas/tronco — cabeça e contornos ficam de fora; os pés visuais são ancorados na base do colisor (nada de flutuar/afundar). Inimigos seguem o mesmo princípio: colisor = `d.r` (balanceamento preservado) e escala visual apenas em `drawEnemy` (comum 1.5×, elite 1.3×), com walkers deslocados para os pés tocarem o chão; inimigos comuns ~20% menores que o herói
- **Parallax de 3 camadas**: fundo (fator 0.2 — céu, sol/luar com brilho e silhuetas distantes), meio (0.5) e primeiro plano (1.2 — paredes de caverna nas bordas)
- **Color grading Golden Hour**: pós-processamento na câmera com aquecimento de laranjas/amarelos + saturação e bloom leve nas fontes de luz
- **Contorno (outline) e cel-shading**: contorno preto sólido espesso (≥3px, cantos arredondados) em personagens, inimigos, itens, plataformas, paredes e BOSS; cel-shading com **sombras em blocos duros** e **brilho forte no topo** do tronco/cabeça, luz vinda do topo/esquerda; **borda neon emissiva** verde na face superior de todas as plataformas
- **Bloom do sol (overexposure)**: halo triplo (raio 300px) com núcleo estourado + bloom de pós-processamento reforçado
- **Chão terroso**: gradiente da cor temática na borda superior para **marrom escuro (terra)** em profundidade, com **tufos de grama irregulares** (substituindo a linha uniforme) e a borda neon
- **Vigas de suporte**: blocos escuros com contorno logo abaixo das plataformas flutuantes, ancorando-as visualmente
- **Textos flutuantes legíveis**: números de dano/cura e mensagens (ex. "FONTE DE CURA!") com contorno/borda preta — visíveis sobre qualquer fundo; botões de Pulo e Habilidade com borda mais espessa (4px)
- **Sprites PNG trocáveis**: o jogo carrega automaticamente PNGs da pasta `sprites/` (heróis, inimigos por tipo/mapa, BOSS e mini-BOSS — ver `sprites/README.md`); sem PNG, usa o desenho vetorial. A troca **não afeta as hitboxes** (colisores calculados pelo código, sprite é só visual)
- **LevelScaler (16:9)**: chão = 20% da altura da tela, plataformas com volume (espessura ≈ 3,5% da altura) e paredes alargadas, câmera ortográfica calibrada para a escala do herói
- **HUD premium**: HP/XP/status no canto superior esquerdo dentro de painel preto semitransparente (α 0.6) com bordas chanfradas, fonte sans-serif bold branca com drop shadow; barra do BOSS e combo também com painel próprio
- **Controles mobile circulares**: joystick, pulo e habilidade em círculos translúcidos azul-ciano nos cantos inferiores (habilidade acima do pulo)

## Balanceamento (GDD §7.6)
- BOSS escala com o mapa/fase (HP × `stageDiff`) e com BOSSes derrotados no modo Sobrevivência (+60% por abate)
- Ataques do BOSS telegrafados e justos: rajada radial (dano 8, projéteis 200 px/s), investida (15), impacto em área (18)
- Economia escala com o mapa: moedas ×(1 + 0,3·(mapa−1)); bônus de fase vai para as moedas da run (30·mapa + 15·fase)
- Curva validada por simulação headless: fase 1-1 é vencível sem upgrades, e o desgaste/desafio cresce até o mapa 8

## Testes / Verificação

```bash
node tests/run.js
```

Bateria headless (sem dependências): monta um bundle temporário com stubs de DOM + RNG determinístico
(LCG, seed fixa) + código do jogo + asserções, e roda tudo com `node`.

57 testes em 13 grupos:
- **Itens**: arma inicial, raridade→dano, custo de upgrade, nível máx 10×raridade, fusão, evolução
- **Heróis**: escala de HP/dano, mecânica do Assassino (pós-esquiva), superaquecimento do Atirador
- **Level up**: 3 escolhas, limite de 6 slots, cartas de fallback quando tudo está no máximo
- **Campanha**: desbloqueio de fases/mapas, estrelas, BOSS libera mapa, BOSS escala com dificuldade
- **Economia + balanceamento**: persistência fim de run, upgrades KPI, inventário, e simulações
  `simStage()` (dt = 1/60) que validam a curva de dificuldade e o TTK do BOSS com build de meio de jogo
- **Eventos + Loja**: cobertura dos 7 dias, rotação diária e compra única da loja,
  simulações `simEvent()` (boss rush de 3 BOSSes, falha no Sem Dano, drops dobrados,
  recompensa escalando com dificuldade, inimigos mais fortes no Nightmare)
- **Tutorial**: sequência completa dos 6 passos interativos até a recompensa
  (arma Uncommon + 100 moedas) e ausência de spawner fora dos passos
- **Endless**: desbloqueio pela campanha, avanço de salas com limpeza, mini-BOSS/BOSS
  nas salas 10/25, dificuldade escalando e rankings locais (sala, score, combo)
- **Conquistas + Bestiário**: registro de abates por tipo (incl. BOSS), desbloqueio de
  conquistas com recompensa, sem duplicação, e persistência do maior combo
- **Diárias + Missões**: streak de login com reset por dia pulado, rotação determinística
  das missões, progresso rastreado no fim da run (soma e máximo) e resgates únicos
- **Conjuntos**: drops atribuem set válido, detecção de 2 peças, bônus de 2 peças dos
  3 sets (dano/HP/cadência), +20% de dano em elite/BOSS com 3 peças do Caçador,
  sets mistos não ativam bônus e integridade dos dados dos sets
- **Acessibilidade**: persistência das configurações (com teclas padrão mescladas),
  screen shake reduzido em 80%, flash de dano respeitando a opção on/off e
  remapeamento de teclas alterando o movimento em tempo real
- **Side-scroller visual**: 8 temas com paletas distintas, 3 tipos de monstros comuns
  por fase (usados pelo spawner), mini-BOSS no meio da fase (8º estágio de 15) aos 15s com drop garantido,
  física de plataforma (pulo, queda e pouso) e os 2 personagens iniciais grátis
  (masculino e feminino) desbloqueados por padrão

## Fora do escopo desta fase
Refino de atributos, rankings online (servidor) e coop —
planejados para as próximas fases conforme roadmap do GDD (rankings locais já implementados no Endless).

## Estrutura do código (espelha a seção 9.2)
- `/Core`: loop, resize, input (teclado + touch), AudioManager (síntese), estado global
- `/Progression`: meta persistente (localStorage), heróis, equipamentos (raridade/nível/fusão/evolução), inventário, progresso da campanha
- `/Combat`: AutoAimSystem, WeaponSystem, ProjectileSystem (perfuração/ricochete/explosão/veneno/congelamento/raio), DamageSystem (crítico, combo), ComboSystem
- `/Run`: LevelUpSystem (cartas), SynergySystem, spawner de estágio + eventos aleatórios, BossSystem (fases + telegraphs)
- `/Modes`: StageMode (campanha com estrelas/checkpoints), modo Sobrevivência
- `/Data`: SKILLS, HEROES, RARITIES, MAPS, ENEMY_DEFS, MILESTONES
- `/UI`: HUD (com calor e habilidade), LevelUpPopup, ResultsScreen, menu de meta-progressão + seletor de mapas/fases
