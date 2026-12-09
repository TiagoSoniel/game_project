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
| 2.5 Level up na run: 3 cartas, 14 habilidades, níveis 1-5, limite de 6 slots | ✅ |
| 2.5.2 Sinergias (Congelamento+Ricochete, Veneno+Explosão, Raio+Cadência) com ícone no HUD | ✅ |
| 2.5.3 Combo com marcos (10/25/50/100+), bônus temporário, reset por dano/3s | ✅ |
| 2.6 Feedback: partículas, números de dano (branco/crítico amarelo/vermelho), screen shake, hitstop, sons com tom variando por combo, vibração | ✅ |
| 7.5 HUD (HP, XP, moedas, combo, habilidades, boss bar) + tela de resultados | ✅ |
| 7.7 Anti-monotonia: evento aleatório a cada ~30s (horda, elite, baú, fonte de cura) | ✅ |
| 7.8 BOSS: 3 fases, 3 ataques telegrafados (rajada, investida, impacto em área), recompensa garantida | ✅ |
| 8.2 Áudio: WebAudio sintetizado (sem assets) | ✅ |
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
| 4.4 Efeitos comportamentais | ✅ Raro: perfura +1 · Épico: ricocheteia +1 · Lendário: a cada 5 tiros, tiro explosivo · Acessórios condicionais (crítico, ímã, cura a cada 10 abates, escudo abaixo de 30% HP) · Armadura Épica+: -10% dano de projéteis |
| Evolução de arma (2.5.2) | ✅ Arma Raro+ no nível máx. + 2 Mat. Evo (drop do BOSS) → forma RAILGUN (dano ×1.8, perfura +3) |
| 6.1 Economia persistente | ✅ Moedas, shards e materiais salvos em localStorage; drops da run entram no inventário ao terminar |
| Menu de meta-progressão | ✅ Abas JOGAR / HERÓIS / EQUIPAMENTOS (equipar, melhorar, fundir, evoluir) |

## Fora do escopo desta fase
Modos Stage/Endless/Eventos, loja, refino de atributos, conjuntos (sets), tutorial —
planejados para Fase 3-4 conforme roadmap do GDD.

## Estrutura do código (espelha a seção 9.2)
- `/Core`: loop, resize, input (teclado + touch), AudioManager (síntese), estado global
- `/Progression`: meta persistente (localStorage), heróis, equipamentos (raridade/nível/fusão/evolução), inventário
- `/Combat`: AutoAimSystem, WeaponSystem, ProjectileSystem (perfuração/ricochete/explosão/veneno/congelamento/raio), DamageSystem (crítico, combo), ComboSystem
- `/Run`: LevelUpSystem (cartas), SynergySystem, spawner de estágio + eventos aleatórios, BossSystem (fases + telegraphs)
- `/Data`: SKILLS, HEROES, RARITIES, ENEMY_DEFS, MILESTONES
- `/UI`: HUD (com calor e habilidade), LevelUpPopup, ResultsScreen, menu de meta-progressão
