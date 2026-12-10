# Sprites PNG trocáveis

Coloque aqui os PNGs dos personagens, inimigos e BOSS. O jogo carrega
automaticamente o arquivo correspondente; enquanto o PNG não existir, o
desenho vetorial é usado (fallback).

## Nomes de arquivo

| Arquivo | Uso |
|---|---|
| `hero_brutus.png`, `hero_sombra.png`, `hero_vetes.png`, `hero_kael.png`, `hero_lyra.png`, `hero_nyx.png`, `hero_orion.png` | Heróis |
| `e_grunt.png` … `e_elite.png` | Inimigos comuns (qualquer mapa) |
| `e_grunt_1.png` … `e_grunt_8.png` | Inimigo específico do mapa 1–8 (tem prioridade sobre o genérico) |
| `boss.png` / `boss_1.png` … `boss_8.png` | BOSS |
| `miniboss.png` / `miniboss_1.png` … `miniboss_8.png` | Mini-BOSS |

## Regras

- O sprite é **puramente visual**: colisores (hitboxes) são calculados pelo
  código — trocar os PNGs não afeta gameplay.
- Ancoragem: a **base do sprite** (pé) fica na base do colisor para heróis e
  inimigos terrestres; voadores ficam centralizados.
- Altura desenhada: herói ≈ escala do herói (10–12% da tela); inimigos ≈ 2,2×
  o raio visual (comum 1.5×, elite 1.3×) — a largura preserva a proporção do PNG.
- Inclua o **contorno preto no próprio PNG** (o shader de borda não é aplicado
  sobre sprites).
