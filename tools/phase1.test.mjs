import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { outputs, read, readJson } from './generate.mjs';

const { design, measured } = readJson('mechanical/parametric/dimensions.json');
const electrical = readJson('electronics/schematics/pinout.json');
const contract = readJson('supervision/mqtt-contract.json');
const unique = (values) => assert.equal(new Set(values).size, values.length);

test('a matriz rastreia todos os requisitos aos ensaios do plano', () => {
  const requirements = readJson('requirements/traceability.json');
  const tests = [...read('verification/plan.md').matchAll(/^\| (V\d\d) \|/gm)].map((match) => match[1]);
  const covered = new Set(requirements.flatMap((item) => item.tests));
  unique(tests);
  unique(requirements.map((item) => item.id));
  assert.deepEqual([...covered].sort(), tests.sort());
  for (const item of requirements) assert.ok(item.owner && item.requirement && item.tests.length);
});

test('o BOM registra quantidades e os quatro estados de aquisição', () => {
  const bom = readJson('electronics/bom/bom.json');
  const items = new Map(bom.map((item) => [item.id, item]));
  unique(bom.map((item) => item.id));
  assert.deepEqual(new Set(bom.map((item) => item.status)), new Set(['Existente', 'Selecionado', 'Faltante', 'Opcional']));
  for (const item of bom) assert.ok(Number.isInteger(item.qtd) && item.qtd > 0 && item.fechamento);
  const cartItems = bom.filter((item) => item.cartCode);
  unique(cartItems.map((item) => item.cartCode));
  for (const item of cartItems) assert.match(item.cartCode, /^\d{5}$/);
  for (const id of ['E07', 'E08', 'M01']) assert.equal(items.get(id).qtd, 3);
  assert.equal(items.get('E10').qtd, 2);
  assert.deepEqual(bom.filter((item) => item.status === 'Existente').map((item) => item.id), ['E01', 'E02', 'E03', 'E29']);
});

test('a pinagem preliminar usa headers únicos e exclui GPIOs reservados', () => {
  const excluded = new Set([0, 3, 19, 20, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 43, 44, 45, 46, 47, 48]);
  unique(electrical.gpio.map((item) => item.gpio));
  unique(electrical.gpio.map((item) => `${item.header}.${item.pin}`));
  const reference = new Map(Object.entries({
    'J1.4': 4, 'J1.5': 5, 'J1.8': 15, 'J1.9': 16, 'J1.10': 17, 'J1.11': 18, 'J1.12': 8, 'J1.15': 9,
    'J1.16': 10, 'J1.17': 11, 'J1.18': 12, 'J1.19': 13, 'J1.20': 14, 'J3.18': 21,
  }));
  for (const item of electrical.gpio) {
    assert.ok(!excluded.has(item.gpio));
    assert.equal(item.gpio, reference.get(`${item.header}.${item.pin}`));
  }
  for (const item of electrical.relays) assert.ok(electrical.gpio.some(({ signal }) => signal === item.signal));
  assert.deepEqual(electrical.analog.map((item) => item.input), [0, 1, 2, 3]);
});

test('os endereços no barramento I²C não colidem no plano inicial', () => {
  const { bus } = electrical.i2c.find((entry) => entry.device === 'AHT10');
  assert.equal(electrical.i2c.filter((entry) => entry.bus === bus).length, 1);
  unique(electrical.i2c.flatMap((entry) => [entry.address, entry.alternative].filter(Boolean).map((address) => `${entry.bus}:${address}`)));
  for (const { address } of electrical.i2c) assert.ok(Number(address) >= 0x08 && Number(address) <= 0x77);
});

test('o divisor mantém margem estática no canto de projeto escolhido', () => {
  const { rTopOhm, rBottomOhm, tolerance, stressInputV, planningMinRailV, cFarads, rangeV } = electrical.analogDesign;
  const bottomMax = rBottomOhm * (1+tolerance);
  const topMin = rTopOhm * (1-tolerance);
  const stressOutput = stressInputV * bottomMax / (topMin + bottomMax);
  assert.ok(stressOutput < planningMinRailV && stressOutput < rangeV);
  assert.ok((rTopOhm * rBottomOhm / (rTopOhm+rBottomOhm)) * cFarads < 0.001);
});

test('os módulos conceituais e as posições ajustáveis mantêm as folgas planejadas', () => {
  assert.ok(design.minHeight <= design.shownHeight && design.shownHeight <= design.maxHeight);
  assert.ok(design.baseHeight+design.potReserveHeight < design.minHeight-design.lampReserveHeight);
  const panelWidth = (design.width-2*design.panelMargin-(design.facePanels-1)*design.panelGap)/design.facePanels;
  [panelWidth, design.panelHeight, design.panelThickness].forEach((length, axis) => {
    assert.ok(length < design.designPrintEnvelope[axis]);
    assert.ok(design.designPrintEnvelope[axis] < design.printerEnvelope[axis]);
  });
  const radius = design.potReserveTopDiameter/2;
  assert.ok(design.potCenterY-radius >= 0 && design.potCenterY+radius <= design.depth);
  for (const [index, x] of design.potCenters.entries()) {
    assert.ok(x-radius >= 0 && x+radius <= design.width);
    if (index > 0) assert.ok(x-design.potCenters[index-1] > 2*radius);
    assert.ok(x >= design.channelLeftX && x <= design.channelRightX);
  }
});

test('o conceito reserva volume para contenção e escoamento de ambos os lados', () => {
  const gross = design.trayInner.reduce((a, b) => a*b)/1e6;
  const nominal = design.tankNominalL.reduce((a, b) => a+b);
  assert.ok(gross >= design.trayLiquidMinL && gross >= nominal*design.liquidSafetyFactor);
  assert.ok(design.trayX+design.trayInner[0]+2*design.trayWall <= design.width);
  assert.ok(design.trayY+design.trayInner[1]+2*design.trayWall <= design.depth);
  assert.ok(design.channelGrade > 0);
  assert.ok(design.channelLeftX < design.channelOutletX && design.channelOutletX < design.channelRightX);
  assert.ok(design.channelOutletX >= design.drainBay[0] && design.channelOutletX < design.drainBay[0]+design.drainBay[3]);
  if (measured.trayNetCapacityL !== null) assert.ok(measured.trayNetCapacityL >= design.trayLiquidMinL);
  if (measured.trayNetCapacityL !== null && measured.maxMobileInventoryL !== null) {
    assert.ok(measured.trayNetCapacityL >= measured.maxMobileInventoryL*design.liquidSafetyFactor);
  }
});

test('o contrato rejeita retenção de comandos e prevê confirmação de eventos', () => {
  const topics = new Map(contract.topics.map((topic) => [topic.suffix, topic]));
  unique(contract.topics.map((topic) => topic.suffix));
  for (const name of ['command', 'config/set', 'event/receipt']) {
    assert.equal(topics.get(name).sender, 'lxc');
    assert.equal(topics.get(name).retain, false);
  }
  assert.equal(topics.get('event').qos, 1);
  const message = contract.commandExample;
  assert.equal((Date.parse(message.expires_at)-Date.parse(message.issued_at))/1000, contract.limits.commandTtlSeconds);
  assert.ok(message.command_id && message.target_boot_id && message.target_connection_id);
  assert.ok(contract.eventCodes.includes('WATER_LOW') && contract.eventExample.event_id);
});

test('os arquivos derivados correspondem às fontes editáveis e os links locais resolvem', () => {
  for (const [file, expected] of Object.entries(outputs())) assert.equal(read(file).replaceAll('\r\n', '\n'), expected, file);
  const directories = ['README.md', 'mechanical/drawings/concept.md', 'system_architecture/architecture.md',
    'electronics/schematics/electrical-review.md'];
  for (const file of directories) {
    const base = new URL(`../${file}`, import.meta.url);
    for (const [, href] of read(file).matchAll(/\[[^\]]+\]\(([^\s)]+)\)/g)) {
      if (!/^https?:/.test(href)) assert.ok(existsSync(new URL(href, base)), `${file} → ${href}`);
    }
  }
});
