# Auto Strike — Protótipo Fase 1-2 (GDD auto-shooter 2D)

Jogo jogável em arquivo único (`index.html`), HTML5 Canvas + WebAudio, 100% offline.
Abra `index.html` em qualquer navegador (desktop ou mobile).

## Controles
- Movimento: WASD/Setas ou joystick virtual (toque na metade esquerda)
- Disparo: 100% automático (mira no inimigo mais próximo dentro do alcance, com marcador visual)
- Esquiva: Espaço/Shift ou toque na metade direita (0,22s de invencibilidade, cooldown 1s)
- Level up: teclas 1/2/3 ou clique na carta
- M: alternar redução de screen shake (acessibilidade) · R: reiniciar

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

## Fora do escopo desta fase
Progressão permanente (heróis/estrelas/equipamentos), modos Stage/Endless/Eventos,
loja/inventário, tutorial — planejados para Fase 2-3 conforme roadmap do GDD.

## Estrutura do código (espelha a seção 9.2)
- `/Core`: loop, resize, input (teclado + touch), AudioManager (síntese), estado global
- `/Combat`: AutoAimSystem, WeaponSystem, ProjectileSystem (perfuração/ricochete/explosão/veneno/congelamento/raio), DamageSystem (crítico, combo), ComboSystem
- `/Run`: LevelUpSystem (cartas), SynergySystem, spawner de estágio + eventos aleatórios, BossSystem (fases + telegraphs)
- `/Data`: SKILLS, ENEMY_DEFS, MILESTONES
- `/UI`: HUD, LevelUpPopup, ResultsScreen, menu
