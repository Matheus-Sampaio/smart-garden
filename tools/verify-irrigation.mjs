import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const jarPath = process.argv[2];
if (!jarPath) {
  console.error('Uso: node tools/verify-irrigation.mjs CAMINHO_DO_TLA2TOOLS.jar');
  process.exit(2);
}

const root = fileURLToPath(new URL('../', import.meta.url));
const model = join(root, 'verification', 'formal');
const evidence = join(root, 'verification', 'evidence');
const scratch = mkdtempSync(join(tmpdir(), 'smart-garden-tlc-'));
const args = ['-XX:+UseParallelGC', '-cp', resolve(jarPath), 'tlc2.TLC', '-workers', '1', '-config', 'Irrigation.cfg', 'Irrigation.tla'];

try {
  for (const file of ['Irrigation.cfg', 'Irrigation.tla']) {
    copyFileSync(join(model, file), join(scratch, file));
  }
  const result = spawnSync('java', args, { cwd: scratch, encoding: 'utf8', windowsHide: true });
  const transcript = [`java ${JSON.stringify(args)}`, result.stdout, result.stderr, result.error?.message]
    .filter(Boolean).join('\n');
  mkdirSync(evidence, { recursive: true });
  writeFileSync(join(evidence, 'tlc.txt'), transcript + '\n');
  console.log(transcript);
  process.exitCode = result.status ?? 1;
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
