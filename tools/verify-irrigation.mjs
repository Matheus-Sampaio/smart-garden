import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const jarPath = process.argv[2];
if (!jarPath) {
  console.error('Uso: node tools/verify-irrigation.mjs CAMINHO_DO_TLA2TOOLS.jar');
  process.exit(2);
}

const root = fileURLToPath(new URL('../', import.meta.url));
const modelDir = join(root, 'verification', 'formal');
const evidence = join(root, 'verification', 'evidence');
const scratch = mkdtempSync(join(tmpdir(), 'smart-garden-tlc-'));
const args = ['-XX:+UseParallelGC', '-cp', resolve(jarPath), 'tlc2.TLC', '-workers', '1',
  '-dump', 'dot,actionlabels', 'states.dot', '-config', 'Irrigation.cfg', 'Irrigation.tla'];

const fields = ['active', 'reserved', 'charged', 'starts', 'hazard', 'locked'];

function modelGraph(dot) {
  const states = new Map();
  const edges = new Set();
  let initial;
  for (const match of dot.matchAll(/^(-?\d+) \[label="([^"]+)"(.*)$/gm)) {
    const [, id, label, properties] = match;
    const values = new Map(label.split('\\n').map((field) => {
      const parts = field.match(/(\w+) = (.+)$/);
      assert.ok(parts, field);
      return parts.slice(1);
    }));
    for (const field of fields) assert.ok(values.has(field), label);
    const active = values.get('active').replace(/^\{(\w+)\}$/, '$1');
    const state = [active, ...fields.slice(1).map((field) => values.get(field).toLowerCase())].join(',');
    assert.ok(!states.has(id), 'TLC repetiu um identificador de estado');
    states.set(id, state);
    if (properties.includes('style = filled')) {
      assert.equal(initial, undefined, 'TLC retornou mais de um estado inicial');
      initial = state;
    }
  }
  for (const [, from, to, action] of dot.matchAll(/^(-?\d+) -> (-?\d+) \[label="([^"]+)"/gm)) {
    assert.ok(states.has(from) && states.has(to), 'Aresta TLC sem estado');
    if (from !== to) edges.add([states.get(from), action, states.get(to)].join('\t'));
  }
  assert.ok(initial && states.size > 1 && edges.size > 0, 'Grafo TLC incompleto');
  assert.equal(new Set(states.values()).size, states.size, 'Chaves de estado TLC não são únicas');
  return { initial, states: new Set(states.values()), edges };
}

function rustGraph(transcript) {
  const states = new Set();
  const edges = new Set();
  let initial;
  for (const line of transcript.split(/\r?\n/).filter(Boolean)) {
    const [kind, ...parts] = line.split('\t');
    switch (kind) {
      case 'INITIAL': initial = parts[0]; break;
      case 'STATE': states.add(parts[0]); break;
      case 'EDGE': edges.add(parts.join('\t')); break;
      default: throw new Error('Linha inesperada no grafo Rust: ' + line);
    }
  }
  return { initial, states, edges };
}

try {
  for (const file of ['Irrigation.cfg', 'Irrigation.tla']) {
    copyFileSync(join(modelDir, file), join(scratch, file));
  }
  const result = spawnSync('java', args, { cwd: scratch, encoding: 'utf8', windowsHide: true });
  const transcript = [`java ${JSON.stringify(args)}`, result.stdout, result.stderr, result.error?.message]
    .filter(Boolean).join('\n');
  mkdirSync(evidence, { recursive: true });
  writeFileSync(join(evidence, 'tlc.txt'), transcript + '\n');
  console.log(transcript);
  if (result.error) throw result.error;
  assert.equal(result.status, 0, 'TLC falhou; veja verification/evidence/tlc.txt');

  const dot = readFileSync(join(scratch, 'states.dot'), 'utf8');
  const rustArgs = ['run', '--locked', '--quiet', '-p', 'garden-irrigation', '--example', 'state_graph'];
  const rust = spawnSync('cargo', rustArgs, { cwd: root, encoding: 'utf8', windowsHide: true });
  writeFileSync(join(evidence, 'irrigation-states.dot'), dot);
  writeFileSync(join(evidence, 'irrigation-rust.tsv'), rust.stdout ?? '');
  if (rust.error) throw rust.error;
  assert.equal(rust.status, 0, rust.stderr);

  const model = modelGraph(dot);
  assert.deepEqual(rustGraph(rust.stdout), model, 'O comportamento Rust diverge do modelo TLA+');
  const summary = 'TLA+ e Rust coincidem: ' + model.states.size + ' estados, ' + model.edges.size + ' transições sem stutter.';
  writeFileSync(join(evidence, 'irrigation-conformance.txt'), summary + '\n');
  console.log(summary);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
