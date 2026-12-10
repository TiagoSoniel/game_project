// ---------------------------------------------------------------------------
// Bateria de testes do Auto Strike — executada pelo runner (tests/run.js).
// Cobre: sistemas de progressão, campanha, economia e balanceamento (sims).
// ---------------------------------------------------------------------------
const assert = require('assert');
let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('  ok  ' + name);
}

console.log('— Sistema de itens —');
test('arma inicial Comum é criada', () => {
  assert.ok(meta && meta.eq.weapon);
  assert.strictEqual(meta.eq.weapon.rar, 0);
});
test('raridade aumenta o dano da arma', () => {
  assert.ok(itemDmg(makeItem('weapon', 4)) > itemDmg(makeItem('weapon', 0)));
});
test('custo de upgrade cresce com nível e raridade', () => {
  const it = makeItem('armor', 2);
  const c1 = upgradeCost(it);
  it.lvl++;
  assert.ok(upgradeCost(it) > c1);
  assert.ok(upgradeCost(makeItem('weapon', 4)) > upgradeCost(makeItem('weapon', 0)));
});
test('nível máximo do item é 10 × raridade', () => {
  assert.strictEqual(itemMaxLvl({ rar: 0 }), 10);
  assert.strictEqual(itemMaxLvl({ rar: 4 }), 50);
});
test('fusão: painel conta 3 itens do mesmo tipo/raridade', () => {
  meta.inv = [makeItem('armor', 0), makeItem('armor', 0), makeItem('armor', 0)];
  const n = meta.inv.filter(i => i.type === 'armor' && i.rar === 0 && !isEquipped(i)).length;
  assert.strictEqual(n, 3);
});
test('evolução exige arma Raro+ no nível máximo + 2 Mat.Evo', () => {
  const w = makeItem('weapon', 2);
  w.lvl = itemMaxLvl(w);
  meta.evoMat = 2;
  assert.ok(w.rar >= 2 && w.lvl >= itemMaxLvl(w) && !w.evolved && meta.evoMat >= 2);
  meta.evoMat = 1;
  assert.ok(!(w.rar >= 2 && w.lvl >= itemMaxLvl(w) && !w.evolved && meta.evoMat >= 2));
});

console.log('— Heróis —');
test('HP e multiplicador de dano do herói escalam com nível', () => {
  const hp1 = heroHp();
  hero().level = 5;
  assert.ok(heroHp() > hp1);
  hero().level = 1;
  assert.ok(heroDmgMul() > 0);
});
test('mecânica do Assassino: esquiva prepara crítico garantido', () => {
  resetRunState(); game.state = 'playing';
  meta.selHero = 'sombra'; recalcStats();
  tryDodge();
  assert.ok(player.assassinNext);
  meta.selHero = 'brutus'; recalcStats();
});
test('mecânica do Atirador: superaquecimento trava o tiro', () => {
  resetRunState(); game.state = 'playing';
  meta.selHero = 'vetes'; recalcStats();
  assert.strictEqual(player.heatMax, 10);
  spawnEnemyAt('grunt', player.x + 120, player.y);
  player.heat = player.heatMax; player.lockT = 0;
  player.fireTimer = 0;
  fire();
  assert.ok(player.lockT > 0, 'lock de 1s aplicado ao superaquecer');
  meta.selHero = 'brutus'; recalcStats();
});

console.log('— Level up / habilidades —');
test('sempre oferece 3 escolhas e respeita limite de 6 slots', () => {
  owned = {};
  const first = skillChoices();
  assert.strictEqual(first.length, 3);
  const ids = Object.keys(SKILLS);
  let picked = 0;
  for (const id of ids) { if (picked < 6) { owned[id] = 1; picked++; } }
  const second = skillChoices();
  for (const c of second) {
    if (SKILLS[c]) assert.ok(owned[c] >= 1, 'slots cheios: só upgrades do que já se possui');
  }
});
test('slots cheios e tudo no máximo → cartas de fallback', () => {
  for (const id in SKILLS) owned[id] = SKILLS[id].max;
  const ch = skillChoices();
  assert.ok(ch.every(c => c === '__heal' || c === '__gold'));
  owned = {};
});

console.log('— Campanha (Stage Mode) —');
test('progressão: fases e mapas desbloqueiam na ordem', () => {
  meta.prog = { unlocked: { 1: 1 }, stars: {} };
  assert.ok(stageUnlocked(1, 0));
  assert.ok(!stageUnlocked(1, 1));
  assert.ok(!mapUnlocked(2));
});
test('estrelas: 1★ completar, 2★ HP ≥ 50%, 3★ sem tomar dano', () => {
  startStage(1, 0);
  game.time = 40; game.damageTaken = true; player.hp = player.maxhp * 0.8;
  endRun(true);
  assert.strictEqual(game.starsEarned, 2);
  startStage(1, 1);
  game.time = 50; game.damageTaken = false; player.hp = player.maxhp;
  endRun(true);
  assert.strictEqual(game.starsEarned, 3);
});
test('derrotar o BOSS do mapa libera o próximo mapa', () => {
  for (let i = 2; i < STAGES_PER_MAP; i++) {
    meta.prog.unlocked[1] = i + 1;
    startStage(1, i);
    game.time = 999;
    if (i === STAGES_PER_MAP - 1) { game.boss = { dead: true, counted: false, x: 0, y: 0 }; }
    endRun(true);
  }
  assert.ok(mapUnlocked(2));
});
test('BOSS escala com a dificuldade do mapa', () => {
  startStage(1, STAGES_PER_MAP - 1);
  const hp1 = game.boss.maxhp;
  startStage(8, STAGES_PER_MAP - 1);
  const hp8 = game.boss.maxhp;
  assert.ok(hp8 > hp1 * 2, 'BOSS do mapa 8 bem mais forte que o do mapa 1');
});

console.log('— Economia / progressão permanente —');
test('fim de run persiste moedas, shards e XP de herói', () => {
  resetRunState(); game.state = 'playing';
  const coinsBefore = meta.coins, shardsBefore = meta.shards;
  game.kills = 40; game.time = 60; game.coins = 30; game.shardsGained = 2;
  game.runDrops = []; game.score = 0; game.mode = 'survival';
  endRun(false);
  assert.ok(meta.coins > coinsBefore);
  assert.strictEqual(meta.shards, shardsBefore + 2);
});
test('moedas acumuladas em poucas fases pagam os primeiros upgrades', () => {
  meta.coins = 0;
  for (let r = 0; r < 3; r++) {
    startStage(1, 0);
    game.kills = 25; game.coins = 25; game.time = 40; game.damageTaken = true;
    player.hp = player.maxhp * 0.9;
    endRun(true);
  }
  assert.ok(meta.coins >= upgradeCost(meta.eq.weapon) * 2, '3 fases pagam ≥ 2 upgrades de arma');
});
test('drops de equipamento entram no inventário', () => {
  meta.inv = [];
  game.runDrops = [makeItem('acc', 1), makeItem('weapon', 2)];
  game.coins = 0; game.shardsGained = 0;
  game.score = 0; game.state = 'playing'; game.mode = 'survival'; game.time = 10; game.kills = 0;
  endRun(false);
  assert.strictEqual(meta.inv.length, 2);
});

console.log('— Balanceamento (simulações headless) —');
function simStage(m, i, seconds, opts) {
  opts = opts || {};
  reseed(opts.seed || 1234);
  startStage(m, i);
  if (opts.hp) { player.maxhp = opts.hp; player.hp = opts.hp; }
  const dt = 1 / 60;
  for (let t = 0; t < seconds; t += dt) {
    if (game.state === 'levelup') chooseSkill(0);
    if (game.state !== 'playing') break;
    if (opts.dodge) {
      const tgt = findTarget();
      if (tgt && Math.hypot(tgt.x - player.x, tgt.y - player.y) < 70 && player.dodgeCd <= 0) tryDodge();
    }
    update(dt);
  }
  return { kills: game.kills, hp: player.hp, maxhp: player.maxhp, state: game.state };
}
test('fase 1-1 é concluíível por um herói de nível 1 com esquiva', () => {
  meta.prog = { unlocked: { 1: 6 }, stars: {} };
  meta.selHero = 'brutus';
  const r = simStage(1, 0, 45, { dodge: true });
  assert.strictEqual(r.state, 'victory', 'vitória na 1-1: sobreviveu aos 40s');
});
test('curva de dificuldade: mapa mais difícil → menos abates no mesmo tempo', () => {
  meta.prog = { unlocked: { 1: 6, 4: 6, 8: 6 }, stars: {} };
  const r1 = simStage(1, 0, 20, { seed: 777 });
  const r8 = simStage(8, 0, 20, { seed: 777 });
  assert.ok(r8.kills <= r1.kills, 'mapa 8 (' + r8.kills + ') ≤ mapa 1 (' + r1.kills + ')');
});
test('sem upgrades, o desgaste é maior no mapa 8 que no mapa 1', () => {
  const a = simStage(1, 0, 30, { seed: 555, dodge: true });
  const b = simStage(8, 0, 30, { seed: 555, dodge: true });
  assert.ok(b.hp / b.maxhp <= a.hp / a.maxhp, 'HP proporcional menor no mapa 8');
});
test('BOSS do mapa 1 cai em < 90s com build de meio de jogo', () => {
  reseed(99);
  startStage(1, STAGES_PER_MAP - 1);
  meta.eq.weapon.rar = 2; meta.eq.weapon.lvl = 15;
  owned = { atkspd: 3, pierce: 2, blast: 2 };
  recalcStats();
  player.hp = player.maxhp;
  const dt = 1 / 60;
  let t = 0, bossKilled = false;
  while (t < 90 && !bossKilled) {
    if (game.state === 'levelup') chooseSkill(0);
    bossKilled = game.state === 'victory' || (game.boss && game.boss.dead);
    if (bossKilled || game.state !== 'playing') break;
    if (game.boss && Math.hypot(game.boss.x - player.x, game.boss.y - player.y) < 140 && player.dodgeCd <= 0) tryDodge();
    update(dt);
    t += dt;
  }
  assert.ok(bossKilled, 'BOSS derrotado com build intermediária (em ' + t.toFixed(1) + 's)');
});

console.log('— Eventos semanais + Loja (GDD 5.3 / 6.3) —');
function simEvent(ei, di, seconds, opts) {
  opts = opts || {};
  reseed(opts.seed || 1234);
  startEvent(ei, di);
  const dt = 1 / 60;
  let t = 0;
  while (t < seconds && (game.state === 'playing' || game.state === 'levelup')) {
    if (game.state === 'levelup') chooseSkill(0);
    if (game.state !== 'playing') break;
    if (opts.dodge) {
      const tgt = findTarget();
      if (tgt && Math.hypot(tgt.x - player.x, tgt.y - player.y) < 70 && player.dodgeCd <= 0) tryDodge();
    }
    update(dt);
    t += dt;
  }
  return { state: game.state, coins: game.coins, coinsTotal: game.coins + coins.reduce((a, c) => a + c.val, 0), kills: game.kills, time: game.time, bosses: game.bossesKilled || 0, prog: game.eventProg || 0 };
}
test('eventos cobrem os 7 dias da semana, um por dia', () => {
  assert.strictEqual(EVENTS.length, 7);
  assert.deepStrictEqual(EVENTS.map(e => e.day).sort(), [0, 1, 2, 3, 4, 5, 6]);
  for (let d = 0; d < 7; d++) assert.ok(todayEvent(d), 'existe evento para o dia ' + d);
});
test('loja: 3 itens por dia, rotação determinística e compra única', () => {
  meta.coins = 5000; meta.inv = [];
  ensureShop('2030-01-01');
  const s1 = meta.shop.idxs.join(',');
  ensureShop('2030-01-01');
  assert.strictEqual(meta.shop.idxs.join(','), s1, 'mesmo dia → mesma oferta');
  assert.strictEqual(meta.shop.idxs.length, 3);
  ensureShop('2030-01-02');
  assert.notStrictEqual(meta.shop.idxs.join(','), s1, 'novo dia → nova oferta');
  assert.deepStrictEqual(meta.shop.bought, [false, false, false]);
  const cost = shopCost(0);
  meta.coins = cost + 100;
  assert.ok(buyShopItem(0), 'compra com moedas suficientes');
  assert.strictEqual(meta.coins, 100, 'moedas deduzidas');
  assert.ok(meta.shop.bought[0], 'item marcado como comprado');
  assert.ok(!buyShopItem(0), 'não deixa comprar 2×');
  assert.strictEqual(meta.coins, 100);
  meta.coins = 10;
  assert.ok(!buyShopItem(1), 'sem moedas → sem compra');
});
test('Caça ao BOSS: encadeia 3 BOSSes e conclui com vitória', () => {
  meta.eq.weapon.rar = 2; meta.eq.weapon.lvl = 15;
  owned = { atkspd: 3, pierce: 2, blast: 2 };
  recalcStats();
  const r = simEvent(EVENTS.findIndex(e => e.id === 'bossrush'), 0, 240, { dodge: true, seed: 99 });
  assert.strictEqual(r.bosses, 3, '3 BOSSes derrotados (feitos: ' + r.bosses + ' em ' + r.time.toFixed(0) + 's)');
  assert.strictEqual(r.state, 'victory');
});
test('Sem Dano: tomar dano falha o evento', () => {
  reseed(7);
  startEvent(EVENTS.findIndex(e => e.id === 'nodmg'), 0);
  spawnEnemyAt('grunt', player.x + 24, player.y);
  let t = 0;
  while (game.state === 'playing' && t < 10) { update(1 / 60); t += 1 / 60; }
  assert.strictEqual(game.state, 'gameover', 'dano de contato encerra o evento');
  assert.ok(game.time < 10, 'falhou antes da meta');
});
test('Recompensa Dupla: rendimento maior que evento normal no mesmo tempo', () => {
  const a = simEvent(EVENTS.findIndex(e => e.id === 'dupla'), 0, 30, { seed: 300 });
  const b = simEvent(EVENTS.findIndex(e => e.id === 'horda'), 0, 30, { seed: 300 });
  assert.ok(a.coinsTotal > b.coinsTotal, 'dupla (' + a.coinsTotal + ' em ' + a.kills + ' abates) > normal (' + b.coinsTotal + ' em ' + b.kills + ')');
});
test('recompensas do evento escalam com a dificuldade e pagam marcos', () => {
  startEvent(EVENTS.findIndex(e => e.id === 'horda'), 0);
  game.time = 120; endRun(true);
  const c0 = game.coins, ms0 = game.eventMs;
  startEvent(EVENTS.findIndex(e => e.id === 'horda'), 3);
  game.time = 120; endRun(true);
  const c3 = game.coins, ms3 = game.eventMs;
  assert.ok(c3 > c0, 'Nightmare (' + c3 + ') > Fácil (' + c0 + ')');
  assert.strictEqual(ms0, 2, '2 marcos atingidos com progresso 100%');
  assert.strictEqual(ms3, 2);
});
test('dificuldade do evento escala os inimigos e a meta conclui a run', () => {
  startEvent(EVENTS.findIndex(e => e.id === 'horda'), 0);
  spawnEnemyAt('grunt', 400, 300);
  const hp0 = enemies[0].hp;
  startEvent(EVENTS.findIndex(e => e.id === 'horda'), 3);
  spawnEnemyAt('grunt', 400, 300);
  assert.ok(enemies[0].hp > hp0, 'Nightmare HP ' + enemies[0].hp.toFixed(1) + ' > Fácil HP ' + hp0.toFixed(1));
  reseed(5);
  startEvent(EVENTS.findIndex(e => e.id === 'dupla'), 0);
  game.time = 89.9;
  update(0.2);
  assert.strictEqual(game.state, 'victory', 'atingir a meta de tempo conclui o evento');
});

console.log('— Tutorial interativo (GDD 7.3) —');
test('tutorial: sequência de passos interativos até a recompensa', () => {
  meta.tutorialDone = false; meta.inv = []; meta.coins = 0;
  reseed(11);
  startTutorial();
  assert.strictEqual(game.mode, 'tutorial');
  assert.strictEqual(game.tut.step, 0);
  keys.KeyD = true;
  let guard = 0;
  while (game.tut.step === 0 && guard++ < 600 && game.state === 'playing') update(1 / 60);
  keys.KeyD = false;
  assert.strictEqual(game.tut.step, 1, 'movimento conclui o passo 1');
  guard = 0;
  while (game.tut.step === 1 && guard++ < 1200 && game.state === 'playing') update(1 / 60);
  assert.strictEqual(game.tut.step, 2, 'tiro automático elimina os 2 inimigos');
  tryDodge();
  update(1 / 60);
  assert.strictEqual(game.tut.step, 3, 'esquiva conclui o passo 3');
  guard = 0;
  while (game.tut.step === 3 && guard++ < 600 && game.state === 'playing') update(1 / 60);
  assert.strictEqual(game.tut.step, 4, 'ímã de coleta recolhe as moedas');
  assert.strictEqual(game.state, 'levelup', 'popup de level up aberto');
  chooseSkill(0);
  update(1 / 60);
  assert.strictEqual(game.tut.step, 5, 'escolha de carta conclui o passo 5');
  useAbility();
  update(1 / 60);
  assert.strictEqual(game.state, 'victory', 'tutorial concluído com vitória');
  assert.ok(meta.tutorialDone, 'meta.tutorialDone persistido');
  assert.ok(meta.inv.some(i => i.type === 'weapon' && i.rar === 1), 'recompensa: 1 arma Uncommon');
  assert.ok(meta.coins >= 100, 'recompensa: +100 moedas');
});
test('tutorial: sem spawner de inimigos aleatórios fora dos passos', () => {
  meta.tutorialDone = false;
  reseed(23);
  startTutorial();
  for (let i = 0; i < 180; i++) update(1 / 60);
  assert.strictEqual(game.tut.step, 0, 'parado, o tutorial não avança');
  assert.strictEqual(enemies.length, 0, 'nenhum inimigo surge sem o passo pedir');
});

console.log('— Endless Mode + rankings (GDD 5.2) —');
test('Endless: desbloqueio exige a campanha principal completa', () => {
  meta.prog.stars = {};
  assert.ok(!campaignComplete(), 'campanha incompleta → bloqueado');
  meta.prog.stars[stageKey(8, STAGES_PER_MAP - 1)] = 1;
  assert.ok(campaignComplete(), 'BOSS do mapa 8 derrotado → desbloqueado');
  meta.prog.stars = {};
});
test('Endless: salas avançam ao sobreviver e limpam a sala anterior', () => {
  reseed(41);
  startEndless();
  assert.strictEqual(game.mode, 'endless');
  assert.strictEqual(game.room, 1);
  player.maxhp = 100000; player.hp = 100000;
  spawnEnemyAt('grunt', 400, 300);
  for (let i = 0; i < Math.ceil(20.5 / (1 / 60)); i++) {
    if (game.state === 'levelup') chooseSkill(0);
    if (game.state !== 'playing') break;
    update(1 / 60);
  }
  assert.strictEqual(game.room, 2, 'sobreviver 20s avança para a sala 2');
  assert.strictEqual(enemies.length, 0, 'sala nova começa limpa');
  assert.ok(game.score >= 200, 'bônus de sala no score');
});
test('Endless: mini-BOSS na sala 10, BOSS completo na sala 25', () => {
  reseed(42);
  startEndless();
  game.room = 10; enterRoom();
  assert.ok(game.roomIsBoss && game.bossMini, 'sala 10 = mini-BOSS');
  assert.ok(game.boss && !game.boss.dead, 'mini-BOSS ativo');
  const miniHp = game.boss.maxhp;
  game.room = 25; enterRoom();
  assert.ok(game.roomIsBoss && !game.bossMini, 'sala 25 = BOSS completo');
  assert.ok(game.boss.maxhp > miniHp, 'BOSS completo (' + Math.round(game.boss.maxhp) + ') > mini-BOSS (' + Math.round(miniHp) + ')');
  game.room = 3; enterRoom();
  assert.ok(!game.roomIsBoss, 'sala normal sem BOSS');
  assert.strictEqual(game.goalTime, 20);
});
test('Endless: dificuldade escala com o número de salas', () => {
  reseed(43);
  startEndless();
  spawnEnemyAt('grunt', 400, 300);
  const hp1 = enemies[0].hp;
  game.room = 6; enterRoom();
  spawnEnemyAt('grunt', 400, 300);
  const hp6 = enemies[0].hp;
  assert.ok(hp6 > hp1, 'sala 6 (HP ' + hp6.toFixed(1) + ') > sala 1 (HP ' + hp1.toFixed(1) + ')');
});
test('Endless: rankings locais registram sala, score e maior combo', () => {
  reseed(44);
  startEndless();
  game.room = 7; game.score = 500; game.maxCombo = 30;
  endRun(false);
  assert.strictEqual(meta.rankings.rooms, 7);
  assert.ok(meta.rankings.score >= 500);
  assert.strictEqual(meta.rankings.combo, 30);
  startEndless();
  game.room = 3; game.score = 100; game.maxCombo = 12;
  endRun(false);
  assert.strictEqual(meta.rankings.rooms, 7, 'recorde de sala não reduz');
  assert.strictEqual(meta.rankings.combo, 30, 'recorde de combo não reduz');
});

console.log('— Conquistas + Bestiário (GDD 7.2) —');
test('bestiário registra abates por tipo, incluindo BOSS', () => {
  meta.bestiary = {};
  reseed(51);
  startStage(1, 0);
  spawnEnemyAt('grunt', player.x + 60, player.y);
  damageEnemy(enemies[0], 9999, {});
  assert.ok((meta.bestiary.grunt || 0) >= 1, 'grunt registrado');
  spawnEnemyAt('elite', player.x + 60, player.y);
  damageEnemy(enemies.find(e => !e.dead), 9999, {});
  assert.ok((meta.bestiary.elite || 0) >= 1, 'elite registrado');
  spawnBoss();
  game.boss.hp = 0; game.boss.dead = true;
  update(1 / 60);
  assert.ok((meta.bestiary.boss || 0) >= 1, 'BOSS registrado');
});
test('conquistas desbloqueiam com recompensa e não duplicam', () => {
  meta.achv = {}; meta.bestiary = { grunt: 1 }; meta.bossKills = 0;
  meta.coins = 100; meta.evoMat = 0; meta.shards = 0; meta.inv = [];
  meta.prog.stars = {}; meta.stats = { runs: 0, bestCombo: 0 };
  checkAchievements();
  assert.ok(meta.achv.first_kill, 'Primeiro Sangue desbloqueada');
  assert.strictEqual(meta.coins, 125, '+25 moedas de recompensa');
  meta.coins = 2000;
  meta.prog.stars = { m1s0: 3, m1s1: 3, m1s2: 3, m1s3: 3, m1s4: 3 };
  checkAchievements();
  assert.ok(meta.achv.rich, 'Tesouro desbloqueada');
  assert.ok(meta.achv.stars_15, 'Explorador desbloqueada');
  assert.strictEqual(meta.evoMat, 1, 'Tesouro pagou 1 Mat.Evo');
  assert.strictEqual(meta.coins, 2200, '+200 moedas do Explorador');
  const n = Object.keys(meta.achv).length;
  checkAchievements();
  assert.strictEqual(Object.keys(meta.achv).length, n, 'sem duplicação de conquistas');
});
test('maior combo persiste nas estatísticas e libera a conquista', () => {
  meta.stats = { runs: 0, bestCombo: 0 }; meta.achv = {};
  reseed(61);
  startRun();
  game.maxCombo = 60;
  endRun(false);
  assert.ok(meta.stats.bestCombo >= 60, 'bestCombo persistido');
  assert.ok(meta.achv.combo_50, 'Imparável desbloqueada');
});
test('bestiário cobre todos os inimigos e as conquistas têm recompensa', () => {
  for (const k of Object.keys(ENEMY_DEFS)) assert.ok(BESTIARY[k], 'entrada para ' + k);
  assert.ok(BESTIARY.boss, 'entrada para BOSS');
  assert.ok(ACHIEVEMENTS.length >= 10);
  assert.ok(ACHIEVEMENTS.every(a => a.rewardText()), 'todas com recompensa descrita');
});

console.log('— Diárias + Missões (GDD 6.5) —');
test('diária: recompensa de login com streak e reset por dia pulado', () => {
  meta.coins = 0; meta.evoMat = 0;
  ensureDaily('2030-03-01');
  assert.strictEqual(meta.daily.streak, 0);
  assert.ok(claimLogin(), 'resgata no dia 1');
  assert.strictEqual(meta.daily.streak, 1);
  assert.strictEqual(meta.coins, 75, '50 + 25 × streak 1');
  assert.strictEqual(meta.evoMat, 1, '+1 Mat.Evo (fragmento)');
  assert.ok(!claimLogin(), 'uma vez por dia');
  ensureDaily('2030-03-02');
  claimLogin();
  assert.strictEqual(meta.daily.streak, 2, 'streak continua em dia consecutivo');
  assert.strictEqual(meta.coins, 175, '+100 no 2º dia');
  ensureDaily('2030-03-05');
  claimLogin();
  assert.strictEqual(meta.daily.streak, 1, 'streak zera com dia pulado');
});
test('missões diárias: rotação determinística e progresso via endRun', () => {
  ensureDaily('2030-04-01');
  const ids1 = meta.daily.missions.map(m => m.id).join(',');
  ensureDaily('2030-04-01');
  assert.strictEqual(meta.daily.missions.map(m => m.id).join(','), ids1, 'mesmo dia → mesmas missões');
  assert.strictEqual(meta.daily.missions.length, 3);
  meta.daily.missions = [{ id: 'kills_50', prog: 0, claimed: false }];
  reseed(71);
  startRun();
  game.kills = 60; game.coins = 0; game.score = 0;
  endRun(false);
  assert.ok(meta.daily.missions[0].prog >= 50, 'progresso de abates registrado (' + meta.daily.missions[0].prog + ')');
  meta.coins = 0;
  assert.ok(claimMission(0), 'resgata missão completa');
  assert.strictEqual(meta.coins, 75);
  assert.ok(!claimMission(0), 'não resgata 2×');
  assert.strictEqual(meta.coins, 75);
});
test('missão de máximo (combo) e semanal: 5 estágios → arma Épica', () => {
  ensureDaily('2030-05-01');
  meta.daily.missions = [{ id: 'combo_25', prog: 0, claimed: false }];
  meta.daily.weekly = { prog: 0, claimed: false };
  reseed(81);
  startRun();
  game.maxCombo = 30; game.kills = 0; game.coins = 0; game.score = 0;
  endRun(false);
  assert.strictEqual(meta.daily.missions[0].prog, 30, 'combo usa máximo, não soma');
  meta.inv = [];
  for (let s = 0; s < 5; s++) {
    startStage(1, 0);
    game.kills = 5; game.coins = 0; game.time = 40; game.damageTaken = true;
    player.hp = player.maxhp; game.score = 0;
    endRun(true);
  }
  assert.strictEqual(meta.daily.weekly.prog, 5, '5 estágios completos');
  assert.ok(claimWeekly(), 'resgata a recompensa semanal');
  assert.ok(meta.inv.some(i => i.type === 'weapon' && i.rar === 3), 'arma Épica garantida');
  assert.ok(!claimWeekly(), 'semanal só uma vez');
});

console.log('\n— Conjuntos (GDD 4.5) —');
function eqSet(slot, setId){ return { id: 't_' + slot, type: slot, rar: 0, lvl: 1, evolved: false, name: 'Teste ' + slot, special: null, set: setId }; }
test('makeItem atribui conjunto válido e activeSet detecta 2 peças', () => {
  for (let i = 0; i < 40; i++) { const it = makeItem('armor', 0); assert.ok(it.set === null || !!SETS[it.set], 'set válido ou nulo'); }
  meta.eq = { weapon: eqSet('weapon', null), armor: eqSet('armor', 'cacador'), acc: eqSet('acc', 'cacador') };
  assert.strictEqual(equippedSetCount('cacador'), 2);
  assert.deepStrictEqual(activeSet(), { id: 'cacador', count: 2 });
});
test('bônus de 2 peças: Caçador +10% dano, Guardião +15% HP, Tempestade +10% cadência', () => {
  const eq0 = meta.eq;
  meta.eq = { weapon: eqSet('weapon', null), armor: eqSet('armor', null), acc: eqSet('acc', null) };
  recalcStats();
  const baseDmg = player.stats.dmg, baseHp = player.maxhp, baseAs = player.stats.atkspd;
  meta.eq = { weapon: eqSet('weapon', 'cacador'), armor: eqSet('armor', 'cacador'), acc: eqSet('acc', null) };
  recalcStats();
  assert.ok(Math.abs(player.stats.dmg - baseDmg * 1.10) < 0.01, 'dano x1.10 (' + player.stats.dmg + ' vs ' + baseDmg * 1.10 + ')');
  meta.eq = { weapon: eqSet('weapon', null), armor: eqSet('armor', 'guardiao'), acc: eqSet('acc', 'guardiao') };
  recalcStats();
  assert.strictEqual(player.maxhp, Math.round(baseHp * 1.15), 'HP x1.15 (' + player.maxhp + ' vs ' + Math.round(baseHp * 1.15) + ')');
  meta.eq = { weapon: eqSet('weapon', 'tempestade'), armor: eqSet('armor', null), acc: eqSet('acc', 'tempestade') };
  recalcStats();
  assert.ok(Math.abs(player.stats.atkspd - baseAs * 1.10) < 0.001, 'cadência x1.10');
  meta.eq = eq0;
  recalcStats();
});
test('3 peças do Caçador: +20% de dano em elite/BOSS; sets mistos não ativam', () => {
  meta.eq = { weapon: eqSet('weapon', 'cacador'), armor: eqSet('armor', 'cacador'), acc: eqSet('acc', 'cacador') };
  recalcStats();
  assert.strictEqual(player.stats.setElite, 0.20);
  reseed(61);
  startStage(1, 0);
  player.stats.crit = 0;
  spawnEnemyAt('grunt', player.x + 120, player.y);
  let e = enemies[0]; e.hp = 100; e.maxhp = 100;
  damageEnemy(e, 10, { noStatus: true });
  assert.strictEqual(Math.round(100 - e.hp), 10, 'grunt sem bônus');
  e.dead = true;
  spawnEnemyAt('elite', player.x + 120, player.y);
  e = enemies.find(x => !x.dead); e.hp = 100; e.maxhp = 100;
  damageEnemy(e, 10, { noStatus: true });
  assert.strictEqual(Math.round(100 - e.hp), 12, 'elite toma +20% (' + Math.round(100 - e.hp) + ')');
  meta.eq = { weapon: eqSet('weapon', 'cacador'), armor: eqSet('armor', 'guardiao'), acc: eqSet('acc', 'tempestade') };
  assert.strictEqual(activeSet(), null, 'peças de sets diferentes não ativam bônus');
});
test('dados de conjuntos: 3 sets com bônus de 2 e 3 peças', () => {
  assert.strictEqual(SET_KEYS.length, 3);
  for (const k of SET_KEYS) {
    const s = SETS[k];
    assert.ok(s.name && s.color && s.bonus2 && s.bonus3, 'set ' + k + ' completo');
  }
  assert.ok(SETS.cacador.bonus3.includes('elites'));
  assert.ok(SETS.guardiao.bonus3.includes('dano recebido'));
  assert.ok(SETS.tempestade.bonus3.includes('salto'));
});

console.log('\n— Acessibilidade e configurações (GDD 8.2 / 9.3) —');
test('configurações persistem com teclas padrão mescladas', () => {
  settings.volume = 0.7; settings.reduceShake = true;
  saveSettings();
  const raw = JSON.parse(localStorage.getItem('autostrike_settings'));
  assert.strictEqual(raw.volume, 0.7, 'volume salvo');
  assert.strictEqual(raw.reduceShake, true, 'reduceShake salvo');
  assert.ok(raw.keys && raw.keys.up && raw.keys.dodge && raw.keys.ability, 'teclas salvas');
  settings.reduceShake = false; settings.volume = 0.5;
  saveSettings();
});
test('reduzir screen shake diminui o tremor em 80%', () => {
  game.shake = 0; settings.reduceShake = false;
  shake(10);
  assert.strictEqual(Math.round(game.shake), 10, 'sem redução');
  settings.reduceShake = true;
  game.shake = 0; shake(10);
  assert.strictEqual(Math.round(game.shake), 2, 'com redução (20%)');
  settings.reduceShake = false; game.shake = 0;
});
test('flash de dano na tela respeita a opção de acessibilidade', () => {
  reseed(71);
  startStage(1, 0);
  player.iframe = 0; player.dodgeT = 0;
  settings.flashes = true;
  hurtPlayer(10, {});
  assert.ok(game.flashT > 0, 'flash ativo por padrão');
  settings.flashes = false;
  game.flashT = 0;
  player.iframe = 0; player.hp = player.maxhp;
  hurtPlayer(10, {});
  assert.strictEqual(game.flashT, 0, 'flash desligado com opção ativa');
  settings.flashes = true;
});
test('remapeamento de teclas muda o movimento', () => {
  reseed(73);
  startStage(1, 0);
  const x0 = player.x;
  keys.KeyA = true;
  update(1 / 60);
  assert.ok(player.x < x0, 'A move para a esquerda por padrão');
  keys.KeyA = false;
  settings.keys.left = 'KeyJ';
  const x1 = player.x;
  update(1 / 60);
  assert.strictEqual(player.x, x1, 'A para de mover após remapear');
  keys.KeyJ = true;
  const x2 = player.x;
  update(1 / 60);
  assert.ok(player.x < x2, 'nova tecla move o herói');
  keys.KeyJ = false;
  settings.keys.left = 'KeyA';
});

console.log('\n— Side-scroller visual (GDD 5.1 / 8.1) —');
test('cenários: 8 temas com paletas distintas', () => {
  assert.strictEqual(MAP_THEMES.length, MAPS.length);
  const skies = new Set(MAP_THEMES.map(t => t.sky[0] + t.sky[1]));
  assert.strictEqual(skies.size, MAP_THEMES.length, 'céus distintos por mapa');
  for (const t of MAP_THEMES) assert.ok(t.sun && t.far && t.mid && t.ground[0] && t.plat[0] && t.decor);
});
test('cada fase tem 3 tipos de monstros comuns distintos', () => {
  for (let m = 1; m <= 8; m++) {
    const roster = MAP_ENEMIES[m];
    assert.strictEqual(roster.length, 3, 'mapa ' + m + ' tem 3 tipos');
    assert.strictEqual(new Set(roster.map(r => r.base)).size, 3, 'tipos distintos no mapa ' + m);
    assert.strictEqual(new Set(roster.map(r => r.color)).size, 3, 'cores distintas no mapa ' + m);
    for (const r of roster) assert.ok(ENEMY_DEFS[r.base] && ENEMY_DEFS[r.base].kind !== 'exploder', 'monstro comum válido');
  }
});
test('spawner usa os 3 tipos do mapa atual', () => {
  meta.prog = { unlocked: { 3: 6 }, stars: {} };
  const bases = new Set(MAP_ENEMIES[3].map(r => r.base));
  for (let i = 0; i < 60; i++) assert.ok(bases.has(randomEnemyType()), 'tipo do roster do mapa 3');
});
test('mini-BOSS aparece no meio da fase (estágio 8 de 15) e dropa recompensa', () => {
  reseed(41);
  startStage(2, Math.floor((STAGES_PER_MAP - 1) / 2));
  assert.strictEqual(game.plats.length >= 3, true, 'plataformas geradas');
  update(1 / 60);
  assert.ok(!enemies.some(e => e.isMini), 'mini-BOSS não nasce no início');
  game.time = 15.2;
  update(1 / 60);
  const mini = enemies.find(e => e.isMini);
  assert.ok(mini, 'mini-BOSS spawnado aos 15s');
  assert.ok(mini.elite && mini.hp > 300, 'mini-BOSS é elite reforçado');
  mini.hp = 1;
  damageEnemy(mini, 50, { noStatus: true });
  assert.ok(mini.dead, 'mini-BOSS morre com dano letal');
  const eq = pickups.filter(p => p.type === 'equip');
  assert.ok(eq.length >= 1, 'drop garantido do mini-BOSS (pickup de equipamento)');
  pickUpEquip(eq[0]);
  assert.strictEqual(game.runDrops.length, 1, 'coleta do drop entra no inventário da run');
});
test('física de plataforma: pulo, queda e pouso em plataforma', () => {
  reseed(43);
  startStage(1, 0);
  assert.strictEqual(player.onGround, true);
  assert.ok(game.plats.length >= 3, 'plataformas no estágio');
  doJump();
  assert.strictEqual(player.onGround, false, 'no ar após pular');
  assert.ok(player.vy < 0, 'velocidade de pulo para cima');
  let guard = 0;
  while (!player.onGround && guard++ < 300) update(1 / 60);
  assert.strictEqual(player.onGround, true, 'pousa de volta no chão');
  assert.ok(Math.abs(player.y - (groundY() - 14)) < 0.01, 'de pé no chão');
  keys[settings.keys.right] = true;
  const x0 = player.x;
  update(1 / 60);
  keys[settings.keys.right] = false;
  assert.ok(player.x > x0, 'movimento horizontal funciona');
});
test('2 personagens iniciais: masculino e feminino grátis', () => {
  assert.strictEqual(HEROES.brutus.cost, 0);
  assert.strictEqual(HEROES.sombra.cost, 0);
  assert.strictEqual(HEROES.brutus.g, 'm');
  assert.strictEqual(HEROES.sombra.g, 'f');
  assert.ok(meta.heroes.brutus.unlocked && meta.heroes.sombra.unlocked, 'desbloqueados por padrão');
});

console.log('— Layout side-scroller (alcance e paredes) —');
test('plataformas todas alcançáveis por cadeia de pulos', () => {
  for (let m = 1; m <= 8; m++) {
    for (const st of [0, 2, 5]) {
      reseed(100 + m * 10 + st);
      startStage(m, st);
      const reach = new Set();
      let added = true;
      while (added) {
        added = false;
        for (const p of game.plats) {
          if (reach.has(p)) continue;
          const fromGround = groundY() - p.y <= JUMP_MAX - 10;
          const fromPlat = [...reach].some(r => r.y > p.y && r.y - p.y <= JUMP_MAX - 10);
          if (fromGround || fromPlat) { reach.add(p); added = true; }
        }
      }
      assert.strictEqual(reach.size, game.plats.length, `mapa ${m} estágio ${st + 1}: todas as plataformas alcançáveis`);
      assert.ok(game.plats.every(p => p.y > 40 && p.y < groundY()), `mapa ${m}: plataformas dentro da tela`);
    }
  }
});
test('paredes de cobertura existem, são puláveis (ou suspensas) e ficam na tela', () => {
  reseed(7);
  startStage(3, 0);
  assert.ok(game.walls.length >= 1, 'parede gerada');
  for (const wl of game.walls) {
    const wy = wl.y === undefined ? groundY() - wl.h : wl.y;
    assert.ok(wl.x >= 0 && wl.x + wl.w <= W, 'parede dentro da tela');
    if (wy > 0) assert.ok(wl.h <= JUMP_MAX * 0.62, 'altura da parede < altura do pulo');
    else assert.ok(wy + wl.h < groundY() - 60, 'parede suspensa deixa passagem embaixo');
  }
});
test('topo das paredes é plataforma: jogador pousa e fica de pé', () => {
  reseed(19);
  startStage(1, 0);
  enemies = []; game.boss = null;
  const wl = { x: player.x + 60, w: 26, y: groundY() - 70, h: 70 };
  game.walls = [wl]; game.plats = [];
  player.x = wl.x + 13; player.y = wl.y - 60; player.vy = 0; player.onGround = false;
  for (let i = 0; i < 30; i++) update(1 / 60);
  assert.ok(player.onGround, 'pousou no topo da parede');
  assert.ok(Math.abs(player.y - (wl.y - 14)) < 0.01, 'de pé no topo da parede');
});
test('arena de tela fixa: câmera parada e tudo cabe na tela', () => {
  reseed(23);
  startStage(2, 1);
  game.walls = [];
  keys[settings.keys.right] = true;
  for (let i = 0; i < 120; i++) update(1 / 60);
  keys[settings.keys.right] = false;
  assert.strictEqual(game.camX, 0, 'câmera não anda para os lados');
  assert.ok(player.x > W - 40, 'jogador alcança a borda direita');
  assert.ok(game.plats.every(p => p.x >= 0 && p.x + p.w <= W), 'plataformas dentro da tela');
  assert.ok(game.plats.every(p => p.y > 40 && p.y < groundY()), 'plataformas dentro da altura útil');
});
test('paredes bloqueiam projéteis do jogador e dos inimigos', () => {
  reseed(11);
  startStage(1, 0);
  enemies = [];
  game.boss = null;
  game.walls = [{ x: player.x + 200, w: 18, h: 80 }];
  const b = { x: player.x + 160, y: groundY() - 30, vx: 420, vy: 0, dmg: 5, pierce: 0, bounce: 0, hit: new Set(), life: 1.2, r: 4, boom: false, gu: false, age: 1 };
  bullets.push(b);
  for (let i = 0; i < 8; i++) update(1 / 60);
  assert.ok(b.life <= 0, 'tiro do jogador morre na parede');
  const eb = { x: player.x + 260, y: groundY() - 30, vx: -420, vy: 0, r: 5, dmg: 5, life: 4, age: 1 };
  ebullets.push(eb);
  for (let i = 0; i < 8; i++) update(1 / 60);
  assert.ok(eb.life <= 0, 'tiro inimigo morre na parede');
});
test('jogador não atravessa a parede andando, mas pula por cima', () => {
  reseed(13);
  startStage(1, 0);
  enemies = [];
  game.boss = null;
  const wl = { x: player.x + 120, w: 18, h: 70 };
  game.walls = [wl];
  player.x = wl.x - 60; player.y = groundY() - 14; player.vy = 0; player.onGround = true;
  keys[settings.keys.right] = true;
  for (let i = 0; i < 40; i++) update(1 / 60);
  keys[settings.keys.right] = false;
  assert.ok(player.x <= wl.x - 12 + 0.5, 'bloqueado na face da parede');
  keys[settings.keys.right] = true;
  doJump();
  for (let i = 0; i < 50; i++) update(1 / 60);
  keys[settings.keys.right] = false;
  assert.ok(player.x > wl.x + wl.w + 12, 'atravessa por cima após pular');
});
test('inimigos terrestres param na parede (cobertura)', () => {
  reseed(17);
  startStage(1, 0);
  enemies = [];
  game.boss = null;
  const wl = { x: player.x + 150, w: 18, h: 70 };
  game.walls = [wl];
  enemies.push({ type: 'walker', kind: 'walker', x: wl.x + 60, y: groundY() - 12, r: 12, hp: 30, maxhp: 30, spd: 80, dmg: 5, color: '#fff', xp: 2, frozen: 0, poison: null, flash: 0, contactT: 0, dead: false, wig: 0 });
  const e = enemies[0];
  for (let i = 0; i < 30; i++) update(1 / 60);
  assert.ok(e.x >= wl.x + wl.w, 'inimigo não atravessa a parede');
});

console.log('\n' + passed + ' testes passaram.');

console.log('\n— Árvore de habilidades —');
test('meta persiste estrutura de talentos', () => {
  assert.ok(meta.talents && typeof meta.talents === 'object');
  assert.strictEqual(TALENTS.length, 10);
  assert.strictEqual(TALENTS.filter(t => !t.req).length, 1, 'apenas a raiz não tem pré-requisito');
});
test('compra de talento deduz moedas e sobe nível', () => {
  meta.talents = {};
  meta.coins = 1000;
  const t = TALENTS.find(x => x.id === 'theal');
  const before = meta.coins;
  assert.ok(buyTalent('theal'));
  assert.strictEqual(talentLv('theal'), 1);
  assert.strictEqual(meta.coins, before - t.cost);
  assert.ok(talentCost(t) > t.cost, 'próximo nível custa mais');
});
test('não compra sem moedas, no máximo ou sem pré-requisito', () => {
  meta.talents = {};
  meta.coins = 0;
  assert.ok(!buyTalent('theal'), 'sem moedas');
  meta.coins = 100000;
  const t = TALENTS.find(x => x.id === 'tdmg');
  assert.ok(!buyTalent('tdmg'), 'pré-requisito não cumprido');
  meta.talents = { theal: 5, tdmg: t.max };
  assert.ok(!buyTalent('tdmg'), 'nível máximo');
  meta.talents = {};
});
test('talentos aplicam efeitos nas estatísticas', () => {
  reseed(21);
  meta.talents = {};
  startStage(1, 0);
  const base = player.stats;
  const baseDmg = base.dmg, baseHp = player.maxhp, baseSpeed = player.speed;
  const baseAtk = base.atkspd, baseCrit = base.crit, baseMagnet = base.magnet;
  recalcStats();
  meta.talents = { tdmg: 2, thp: 2, tspd: 2, trate: 2, tcrit: 2, tmag: 2, theal: 2, tshl: 2, tarm: 2, tluck: 2 };
  recalcStats();
  assert.ok(player.stats.dmg > baseDmg * 1.09, 'dano aumentado');
  assert.ok(player.maxhp > baseHp * 1.15, 'HP máximo aumentado');
  assert.ok(player.speed > baseSpeed * 1.07, 'velocidade aumentada');
  assert.ok(player.stats.atkspd > baseAtk * 1.09, 'cadência aumentada');
  assert.ok(player.stats.crit > baseCrit + 0.07, 'crítico aumentado');
  assert.ok(player.stats.magnet > baseMagnet * 1.29, 'ímã aumentado');
  assert.ok(player.stats.healKill >= 0.04, 'cura ao matar adicionada');
  assert.ok(player.stats.shieldPct > 0.05, 'escudo inicial adicionado');
  assert.ok(player.stats.armor < 1, 'redução de dano aplicada');
  assert.ok(player.stats.luck > 0.09, 'sorte adicionada');
  meta.talents = {};
  recalcStats();
});
test('árvore renderiza na aba sem erros', () => {
  reseed(23);
  meta.tab = 'tree';
  meta.tabTalent = 'theal';
  meta.coins = 500;
  render();
  meta.tabTalent = 'trate';
  meta.talents = { theal: 2, tdmg: 1 };
  render();
  meta.talents = {};
  meta.tab = 'play';
});

console.log('\n— Gemas e loja premium —');
test('gemas começam em 0 e persistem no meta', () => {
  assert.strictEqual(defaultMeta().gems, 0);
  meta.gems = 7;
  saveMeta();
  loadMeta();
  assert.strictEqual(meta.gems, 7);
});
test('conquistas concedem gemas', () => {
  meta.gems = 0;
  meta.achv = {};
  meta.bestiary = { grunt: 1001 };
  const gained = checkAchievements();
  assert.ok(gained.some(a => a.id === 'kills_1000'), 'conquista Flagelo atingida');
  assert.ok(meta.gems >= 10, 'gemas concedidas');
  assert.ok(gained.some(a => a.rewardText().includes('gemas')), 'texto de recompensa inclui gemas');
});
test('eventos concedem gemas por marcos', () => {
  reseed(31);
  meta.gems = 0;
  startStage(1, 0);
  game.mode = 'event';
  game.eventId = 'tempo';
  game.eventDiff = 1;
  game.kills = EVENTS.find(e => e.id === 'tempo').targetKills;
  game.state = 'playing';
  endRun(true);
  assert.ok((game.gemsGained || 0) >= 4, 'marcos 50% e 100% concedem gemas');
  assert.ok(meta.gems >= 4, 'gemas creditadas no meta');
  game.gemsGained = 0;
});
test('pacotes de gemas com preço localizado por região', () => {
  assert.strictEqual(GEM_PACKS.length, 3);
  assert.strictEqual(GEM_PACKS.map(p => p.name).join('|'), 'Kit Iniciante|Kit Intermediário|Kit Avançado');
  localeOverride = 'pt-BR';
  assert.strictEqual(playerCurrency(), 'BRL');
  assert.ok(localPrice(GEM_PACKS[0]).includes('R$'), 'preço em reais: ' + localPrice(GEM_PACKS[0]));
  localeOverride = 'en-US';
  assert.strictEqual(playerCurrency(), 'USD');
  assert.ok(localPrice(GEM_PACKS[0]).includes('$'), 'preço em dólares: ' + localPrice(GEM_PACKS[0]));
  localeOverride = 'de-DE';
  assert.strictEqual(playerCurrency(), 'EUR');
  assert.ok(localPrice(GEM_PACKS[1]).includes('\u20ac'), 'pre\u00e7o em euros: ' + localPrice(GEM_PACKS[1]));
  localeOverride = 'ja-JP';
  assert.strictEqual(playerCurrency(), 'JPY');
  localeOverride = 'xx-XX';
  assert.strictEqual(playerCurrency(), 'USD', 'regi\u00e3o sem mapeamento cai em USD');
  localeOverride = 'pt-BR';
});
test('compra simulada de pacote credita gemas', () => {
  meta.gems = 0;
  assert.ok(buyGems('kit_medium'));
  assert.strictEqual(meta.gems, 500);
  assert.ok(!buyGems('inexistente'));
  meta.gems = 0;
});
test('troca de gemas por moedas valida saldo', () => {
  meta.gems = 10; meta.coins = 0;
  assert.ok(!exchangeGems(), 'saldo insuficiente');
  meta.gems = 40;
  assert.ok(exchangeGems());
  assert.strictEqual(meta.gems, 0);
  assert.ok(meta.coins >= 2500, 'moedas creditadas');
  meta.gems = 0; meta.coins = 100;
});
test('aba loja renderiza com pacotes sem erros', () => {
  reseed(33);
  meta.tab = 'shop';
  meta.gems = 45;
  render();
  meta.gems = 0;
  render();
  meta.tab = 'play';
});

console.log('\n— Prêmios de marco e 15 estágios —');
test('cada fase tem 15 estágios com BOSS no 15 e mini-BOSS no meio', () => {
  assert.strictEqual(STAGES_PER_MAP, 15);
  reseed(61);
  startStage(1, STAGES_PER_MAP - 1);
  assert.ok(game.boss, 'estágio 15 spawna o BOSS');
  startStage(1, 0);
  assert.ok(!game.boss, 'estágio 1 é comum');
  assert.strictEqual(game.goalTime, stageGoal(0));
});
test('marcos: prêmios nos estágios 5, 10 e 15 concedidos uma única vez', () => {
  meta.msDone = {};
  meta.gems = 0;
  const invBefore = meta.inv.length;
  reseed(63);
  startStage(1, 4);
  game.damageTaken = true;
  endRun(true);
  assert.ok(game.msReward && game.msReward.at === 5, 'marco do estágio 5 concedido');
  assert.ok(game.coins >= 500, 'moedas do marco creditadas');
  assert.ok(milestoneDone(1, 5), 'marco 5 marcado como feito');
  startStage(1, 9);
  game.damageTaken = true;
  endRun(true);
  assert.ok(game.msReward.at === 10, 'marco do estágio 10 concedido');
  assert.ok(meta.gems >= 10, 'gemas do marco creditadas');
  assert.strictEqual(meta.inv.length, invBefore + 1, 'equipamento Épico entregue');
  assert.strictEqual(meta.inv[meta.inv.length - 1].rar, 3, 'item do marco 10 é Épico');
  startStage(1, 14);
  game.boss = { dead: true, counted: false, x: 0, y: 0 };
  endRun(true);
  assert.ok(game.msReward.at === 15, 'marco do estágio 15 concedido');
  assert.strictEqual(meta.inv[meta.inv.length - 1].rar, 4, 'item do marco 15 é Lendário');
  const invAfter = meta.inv.length;
  startStage(1, 4);
  game.damageTaken = true;
  game.msReward = null;
  endRun(true);
  assert.ok(!game.msReward, 'marco 5 não se repete');
  assert.strictEqual(meta.inv.length, invAfter, 'nenhum item duplicado');
  meta.msDone = {};
});
test('aba STAGE renderiza 15 estágios + cartões de marco', () => {
  reseed(65);
  meta.tab = 'stage';
  meta.tabMap = 1;
  render();
  meta.tab = 'play';
});

console.log('\n— Tipos de equipamento e raridades (GDD 4.2/4.4) —');
test('makeItem atribui tipo de arma válido, nome do pool e armadura com peso', () => {
  for (let i = 0; i < 60; i++) {
    const w = makeItem('weapon', 2);
    assert.ok(WEAPON_TYPES[w.wtype], 'wtype válido: ' + w.wtype);
    assert.ok(WEAPON_NAMES_BY_TYPE[w.wtype].includes(w.name), 'nome pertence ao pool do tipo');
    const a = makeItem('armor', 1);
    assert.ok(ARMOR_TYPES[a.atype], 'atype válido: ' + a.atype);
  }
});
test('Metralhadora atira mais rápido e com menos dano que a Pistola', () => {
  reseed(71);
  meta.talents = {};
  startStage(1, 0);
  const setW = (t) => { meta.eq.weapon = makeItem('weapon', 0); meta.eq.weapon.wtype = t; meta.eq.weapon.name = WEAPON_NAMES_BY_TYPE[t][0]; recalcStats(); };
  setW('pistol');
  const p = { atk: player.stats.atkspd, dmg: player.stats.dmg };
  setW('smg');
  assert.ok(player.stats.atkspd > p.atk * 1.5, 'cadência smg ' + player.stats.atkspd.toFixed(2) + ' > pistola ' + p.atk.toFixed(2) + ' x1.5');
  assert.ok(player.stats.dmg < p.dmg * 0.6, 'dano smg menor que pistola');
  meta.eq.weapon = makeItem('weapon', 0); meta.eq.weapon.wtype = 'pistol'; meta.eq.weapon.name = WEAPON_NAMES_BY_TYPE.pistol[0];
  recalcStats();
});
test('Sniper tem alcance e dano muito maiores, cadência lenta', () => {
  reseed(73);
  startStage(1, 0);
  const setW = (t) => { meta.eq.weapon = makeItem('weapon', 0); meta.eq.weapon.wtype = t; meta.eq.weapon.name = WEAPON_NAMES_BY_TYPE[t][0]; recalcStats(); };
  setW('pistol');
  const p = { atk: player.stats.atkspd, dmg: player.stats.dmg, range: player.stats.range, proj: player.stats.projspd };
  setW('sniper');
  assert.ok(player.stats.range > p.range * 1.6, 'alcance sniper ' + player.stats.range.toFixed(0) + ' > pistola x1.6');
  assert.ok(player.stats.dmg > p.dmg * 2.3, 'dano sniper > pistola x2.3');
  assert.ok(player.stats.atkspd < p.atk * 0.5, 'cadência sniper < pistola x0.5');
  assert.ok(player.stats.projspd > p.proj * 1.2, 'projétil mais rápido');
  meta.eq.weapon = makeItem('weapon', 0); meta.eq.weapon.wtype = 'pistol'; meta.eq.weapon.name = WEAPON_NAMES_BY_TYPE.pistol[0];
  recalcStats();
});
test('Escopeta dispara 3 projéteis espalhados de uma vez', () => {
  reseed(75);
  startStage(1, 0);
  meta.eq.weapon = makeItem('weapon', 1);
  meta.eq.weapon.wtype = 'shotgun'; meta.eq.weapon.name = WEAPON_NAMES_BY_TYPE.shotgun[0];
  recalcStats();
  spawnEnemyAt('grunt', player.x + 150, player.y);
  fire();
  assert.strictEqual(bullets.length, 3, '3 pellets por disparo (got ' + bullets.length + ')');
  const angles = bullets.map(b => Math.atan2(b.vy, b.vx));
  assert.ok(Math.max(...angles) - Math.min(...angles) > 0.2, 'pellets espalhados');
});
test('itemDmg e itemHp incorporam o multiplicador do tipo', () => {
  const mk = (t, type) => { const it = makeItem(type, 0); if (type === 'weapon') { it.wtype = t; it.name = WEAPON_NAMES_BY_TYPE[t][0]; } else it.atype = t; return it; };
  const pistol = mk('pistol', 'weapon'), sniper = mk('sniper', 'weapon');
  assert.ok(itemDmg(sniper) > itemDmg(pistol) * 2.3, 'sniper rende mais dano por ponto de item');
  const leve = mk('leve', 'armor'), pesada = mk('pesada', 'armor');
  assert.ok(itemHp(pesada) > itemHp(leve) * 1.5, 'pesada rende mais HP que leve');
});
test('bônus extras de raridade: cadência sobe por nível e Raro+ dá crítico', () => {
  reseed(77);
  startStage(1, 0);
  const setRar = (r) => { meta.eq.weapon.rar = r; recalcStats(); };
  meta.eq.weapon.wtype = 'pistol'; meta.eq.weapon.name = WEAPON_NAMES_BY_TYPE.pistol[0];
  setRar(0);
  const base = { atk: player.stats.atkspd, crit: player.stats.crit };
  setRar(1);
  assert.ok(Math.abs(player.stats.atkspd / base.atk - 1.06) < 0.001, 'rar 1: +6% cadência');
  setRar(3);
  assert.ok(Math.abs(player.stats.atkspd / base.atk - 1.18) < 0.001, 'rar 3: +18% cadência');
  assert.ok(player.stats.crit > base.crit + 0.045, 'rar 3: +5% crítico');
  assert.ok(player.stats.pierce >= 1, 'rar 3: perfura +1');
  assert.ok(player.stats.bounce >= 1, 'rar 3: ricocheteia +1');
  meta.eq.weapon.rar = 0;
  recalcStats();
});
test('armadura Leve acelera e Pesada desacelera o herói', () => {
  reseed(79);
  startStage(1, 0);
  const setA = (t) => { meta.eq.armor = makeItem('armor', 0); meta.eq.armor.atype = t; recalcStats(); };
  setA('media');
  const spd = player.speed;
  setA('leve');
  assert.ok(player.speed > spd, 'leve mais rápido');
  setA('pesada');
  assert.ok(player.speed < spd, 'pesada mais lenta');
  meta.eq.armor = null;
  recalcStats();
});
test('itens antigos sem wtype/atype continuam funcionando (compatibilidade)', () => {
  const velho = { id: 9999, type: 'weapon', rar: 2, lvl: 1, name: 'Rifle', evolved: false };
  assert.strictEqual(weaponWType(velho), 'sniper', 'Rifle antigo → sniper');
  const velha = { id: 9998, type: 'armor', rar: 1, lvl: 1, name: 'Armadura de Placas' };
  assert.strictEqual(armorAType(velha), 'pesada', 'Placas antiga → pesada');
  assert.ok(itemDmg(velho) > 0 && itemHp(velha) > 0);
});
test('aba EQUIP renderiza tipos e bônus de raridade sem erros', () => {
  reseed(81);
  meta.tab = 'gear';
  meta.selItem = meta.eq.weapon.id;
  render();
  meta.inv.push(makeItem('weapon', 3));
  meta.selItem = meta.inv[meta.inv.length - 1].id;
  render();
  meta.selItem = null;
  meta.tab = 'play';
});

test('arma equipada aparece no personagem em jogo com design por tipo', () => {
  reseed(83);
  startStage(1, 0);
  meta.tab = 'play';
  for (const t of WEAPON_TYPE_KEYS) {
    meta.eq.weapon.wtype = t;
    meta.eq.weapon.name = WEAPON_NAMES_BY_TYPE[t][0];
    render();
  }
  meta.eq.weapon.wtype = 'pistol';
  meta.eq.weapon.name = WEAPON_NAMES_BY_TYPE.pistol[0];
});

console.log('\n— Skins, reroll, checkpoints e baú de marco —');
test('skins: compra com gemas, equipa e muda as cores do herói', () => {
  reseed(91);
  meta.skins = { brutus: ['padrao'], sombra: ['padrao'], vetes: ['padrao'] };
  meta.selSkin = { brutus: 'padrao', sombra: 'padrao', vetes: 'padrao' };
  const base = heroColors('brutus');
  assert.strictEqual(base.suit, '#d64541', 'cor padrão do brutus');
  const sk = SKINS.brutus.find(s => s.id === 'campo');
  meta.gems = 10;
  assert.ok(!buySkin('brutus', sk), 'sem gemas suficientes');
  meta.gems = 25;
  assert.ok(buySkin('brutus', sk), 'compra com 25 gemas');
  assert.strictEqual(meta.gems, 5, 'gemas deduzidas');
  assert.ok(skinOwned('brutus', 'campo'), 'skin possuída');
  assert.strictEqual(meta.selSkin.brutus, 'campo', 'skin equipada');
  const tinted = heroColors('brutus');
  assert.strictEqual(tinted.suit, '#5b8a3c', 'cor da skin aplicada ao herói');
  assert.ok(!buySkin('brutus', sk), 'não compra 2×');
});
test('reroll: troca as 3 cartas por gemas com custo crescente', () => {
  reseed(93);
  startStage(1, 0);
  game.state = 'levelup';
  game.rerolls = 0;
  game.choices = skillChoices();
  const before = game.choices.join(',');
  const gems0 = meta.gems = 10;
  assert.strictEqual(rerollCost(), 3, 'custo inicial 3 gemas');
  doReroll();
  assert.strictEqual(meta.gems, 7, '3 gemas gastas');
  assert.strictEqual(rerollCost(), 5, 'custo escala para 5');
  doReroll();
  assert.strictEqual(meta.gems, 2, 'mais 5 gemas');
  doReroll();
  assert.strictEqual(meta.gems, 2, 'sem gemas: reroll negado');
  meta.gems = 100;
  game.choices = ['blast', 'frost', 'venom'];
  doReroll();
  assert.notStrictEqual(game.choices.join(','), 'blast,frost,venom', 'cartas trocadas');
  openLevelUp();
  assert.strictEqual(game.rerolls, 0, 'rerolls resetam a cada level up');
});
test('checkpoint: derrota no estágio oferece repetir do início do bloco de 3', () => {
  reseed(95);
  assert.strictEqual(stageCheckpointIdx(0), 0);
  assert.strictEqual(stageCheckpointIdx(2), 0);
  assert.strictEqual(stageCheckpointIdx(4), 3, 'morreu na fase 5 → volta na fase 4');
  assert.strictEqual(stageCheckpointIdx(14), 12);
  startStage(2, 4);
  game.damageTaken = true;
  endRun(false);
  assert.strictEqual(game.state, 'gameover');
  const btns = resultsButtons();
  assert.strictEqual(btns.length, 1, 'botão de checkpoint presente');
  assert.ok(btns[0].label.includes('Fase 4'), 'label aponta para o checkpoint');
  meta.tab = 'play';
  render();
  btns[0].fn();
  assert.strictEqual(game.stageIdx, 3, 'reinicia do estágio 4 (índice 3)');
  assert.strictEqual(game.stageMap, 2, 'mesmo mapa');
  assert.strictEqual(game.state, 'playing', 'run reiniciada');
});
test('baú de marco: resultados com prêmio renderizam sem erros', () => {
  reseed(97);
  meta.msDone = {};
  startStage(1, 4);
  game.damageTaken = true;
  endRun(true);
  assert.ok(game.msReward, 'marco 5 concedido');
  game.state = 'victory';
  render();
  game.msReward = null;
});
