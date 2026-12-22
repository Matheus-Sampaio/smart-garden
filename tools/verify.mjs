import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyReboot } from './verify-reboot.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const evidence = join(root, 'verification', 'evidence');
const scratch = mkdtempSync(join(tmpdir(), 'smart-garden-verify-'));
const source = join(root, 'electronics', 'bom', 'bom.json');
const markdown = join(root, 'electronics', 'bom', 'bom.md');
const records = [];

function run(program, args, expectedStatus = 0, input) {
  const result = spawnSync(program, args, { cwd: root, encoding: 'utf8', windowsHide: true, input });
  records.push({ program, args, input, status: result.status, stdout: result.stdout, stderr: result.stderr, error: result.error?.message });
  if (result.error) throw result.error;
  assert.equal(result.status, expectedStatus, `${program} ${args.join(' ')}\n${result.stderr}`);
  return result;
}

function bom(args, expectedStatus) {
  return run('cargo', ['run', '--locked', '--quiet', '--', ...args], expectedStatus);
}

try {
  run('cargo', ['fmt', '--all', '--check']);
  run('cargo', ['fmt', '--manifest-path', 'firmware/esp32s3/Cargo.toml', '--check']);
  run('cargo', ['clippy', '--locked', '--workspace', '--all-targets', '--', '-D', 'warnings']);
  run('cargo', ['test', '--locked', '--workspace']);
  run(process.execPath, ['--test', 'tools/phase1.test.mjs', 'electronics/kicad/carrier-quote/quote.test.mjs']);
  assert.match(bom(['--version']).stdout, /^garden-bom \d+\.\d+\.\d+/);

  const baseline = readFileSync(markdown, 'utf8').replaceAll('\r\n', '\n');
  const rendered = bom(['render', source]).stdout.replaceAll('\r\n', '\n');
  assert.equal(rendered, baseline, 'O BOM em Rust deve reproduzir o BOM versionado.');
  bom(['check', source, markdown]);

  const stale = join(scratch, 'stale.md');
  writeFileSync(stale, '# BOM antigo\n');
  assert.match(bom(['check', source, stale], 1).stderr, /BOM desatualizado/);
  assert.equal(readFileSync(stale, 'utf8'), '# BOM antigo\n');

  const invalid = join(scratch, 'invalid.json');
  const items = JSON.parse(readFileSync(source, 'utf8'));
  writeFileSync(invalid, JSON.stringify([items[0], items[0]]));
  assert.match(bom(['render', invalid], 1).stderr, /duplicado/);
  writeFileSync(invalid, JSON.stringify([{ ...items[0], qtd: 0 }]));
  assert.equal(bom(['render', invalid], 1).stdout, '');
  console.log('Smart Garden: BOM reproduzido; BOM divergente e entradas inválidas rejeitados.');
  verifyReboot(run, scratch);
} finally {
  try {
    mkdirSync(evidence, { recursive: true });
    writeFileSync(join(evidence, 'verification.json'), JSON.stringify(records, null, 2) + '\n');
    console.log('Evidência: verification/evidence/verification.json');
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}
