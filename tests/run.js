#!/usr/bin/env node
// ---------------------------------------------------------------------------
// Runner da bateria de testes do Auto Strike (sem dependências externas).
// Monta um bundle temporário: stubs de DOM + código do jogo + testes,
// e executa tudo em um único escopo com `node`.
// Uso: node tests/run.js
// ---------------------------------------------------------------------------
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const game = html.split('<script>')[1].split('</script>')[0];
const tests = fs.readFileSync(path.join(__dirname, 'tests.js'), 'utf8');

const prelude = `
// ---- Stubs de DOM/ambiente (o jogo roda headless) ----
const noop = () => {};
const ctxStub = new Proxy({}, {
  get: (t, p) => (p === 'measureText' ? () => ({ width: 10 })
    : (p === 'createLinearGradient' || p === 'createRadialGradient' || p === 'createPattern') ? () => ({ addColorStop: noop })
    : noop),
  set: () => true,
});
const canvas = { getContext: () => ctxStub, width: 0, height: 0, addEventListener: noop };
global.window = { innerWidth: 800, innerHeight: 600, devicePixelRatio: 1, addEventListener: noop };
global.document = { getElementById: () => canvas };
global.localStorage = { _s: {}, getItem(k) { return this._s[k] || null; }, setItem(k, v) { this._s[k] = v; } };
global.navigator = {};
global.performance = { now: () => Date.now() };
global.requestAnimationFrame = noop;

// ---- RNG determinístico (LCG) para testes reproduzíveis ----
let __seed = 42;
Math.random = () => {
  __seed = (__seed * 1103515245 + 12345) % 2147483648;
  return __seed / 2147483648;
};
function reseed(s) { __seed = s; }
`;

const combined = prelude + game + '\n' + tests;
const tmp = path.join(os.tmpdir(), 'autostrike_tests_' + process.pid + '.js');
fs.writeFileSync(tmp, combined);

try {
  const out = execFileSync(process.execPath, [tmp], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  process.stdout.write(out);
  console.log('\nTODOS OS TESTES PASSARAM');
} catch (e) {
  process.stdout.write(e.stdout || '');
  process.stderr.write(e.stderr || '');
  console.error('\nFALHA NA BATERIA DE TESTES');
  process.exit(1);
}
