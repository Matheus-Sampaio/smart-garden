import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { components, dimensions, reserves } from './circuit.mjs';
import { outputs, project } from './generate.mjs';

const read = (filename) => readFileSync(new URL(filename,import.meta.url),'utf8').replaceAll('\r\n','\n');
const schematic = `${project}.kicad_sch`;
const board = `${project}.kicad_pcb`;
const part = (ref) => components.find((c)=>c.ref===ref);
const pins = (ref) => part(ref).pins.map((p)=>p.net);
const child = (list, name) => list.find((node)=>Array.isArray(node)&&node[0]===name);
const children = (list, name) => list.filter((node)=>Array.isArray(node)&&node[0]===name);
const analog = JSON.parse(read('../../schematics/pinout.json'));

function parseSExpression(contents) {
  const tokens = contents.match(/"(?:\\.|[^"\\])*"|[()]|[^\s()"]+/g);
  const stack = [[]];
  for (const token of tokens) {
    if (token==='(') {
      const branch = [];
      stack.at(-1).push(branch);
      stack.push(branch);
    } else if (token===')') {
      assert.ok(stack.length>1,'parêntese sem abertura');
      stack.pop();
    } else {
      stack.at(-1).push(token.startsWith('"') ? JSON.parse(token) : token);
    }
  }
  assert.equal(stack.length,1,'expressão incompleta');
  assert.equal(stack[0].length,1,'mais de uma raiz');
  return stack[0][0];
}

test('arquivos entregues correspondem ao circuito e têm estrutura consistente', ()=>{
  for (const [name,contents] of Object.entries(outputs())) assert.equal(read(name),contents,name);
  assert.equal(parseSExpression(read(schematic))[0],'kicad_sch');
  assert.equal(parseSExpression(read(board))[0],'kicad_pcb');
  const library = parseSExpression(read('carrier.kicad_sym'));
  assert.equal(library[0],'kicad_symbol_lib');
  assert.equal(children(library,'symbol').length,components.length);
  assert.equal(parseSExpression(read('sym-lib-table'))[0],'sym_lib_table');
  assert.equal(JSON.parse(read(`${project}.kicad_pro`)).meta.filename,`${project}.kicad_pro`);
});

test('fios, junções e rótulos recompõem exatamente as redes previstas',()=>{
  const sch = parseSExpression(read(schematic));
  const lib = new Map(children(child(sch,'lib_symbols'),'symbol').map((s)=>[s[1],s]));
  const occurrences = children(sch,'symbol');
  const xyKey = (x,y)=>`${Number(x).toFixed(4)},${Number(y).toFixed(4)}`;
  const noConnects = new Set(children(sch,'no_connect').map((nc)=>xyKey(...child(nc,'at').slice(1,3))));
  const labels = children(sch,'label').map((l)=>[xyKey(...child(l,'at').slice(1,3)),l[1]]);
  const wires = children(sch,'wire').map((w)=>child(w,'pts').slice(1).map((p)=>xyKey(...p.slice(1,3))));
  const endpoints = new Set(wires.flat());
  const parent = new Map();
  const root = (key)=>{
    if (!parent.has(key)) parent.set(key,key);
    if (parent.get(key)!==key) parent.set(key,root(parent.get(key)));
    return parent.get(key);
  };
  const unite=(a,b)=>parent.set(root(a),root(b));
  const split=(p)=>p.split(',').map(Number);
  assert.equal(new Set(components.map((part)=>part.ref)).size,components.length);
  assert.equal(occurrences.length,components.length);
  assert.ok(wires.length>300);
  assert.ok(children(sch,'junction').length>40);
  for (const [a,b] of wires) {
    const start=split(a), end=split(b);
    const axis=start[0]===end[0]?1:0;
    assert.equal(start[1-axis],end[1-axis]);
    for (const candidate of endpoints) {
      const p=split(candidate);
      if (p[1-axis]===start[1-axis]&&p[axis]>=Math.min(start[axis],end[axis])&&p[axis]<=Math.max(start[axis],end[axis])) unite(a,candidate);
    }
  }
  for (const [p,net] of labels) {
    assert.ok(endpoints.has(p),`rótulo sem fio: ${net} ${p}`);
    unite(p,`label:${net}`);
  }
  const claimed=new Map();
  const byNet=new Map();
  function claim(p,net,detail) {
    const group=root(p);
    const previous=claimed.get(group);
    if (previous) assert.equal(previous.net,net,`curto: ${previous.detail} liga a ${detail}`);
    claimed.set(group,{net,detail});
    if (byNet.has(net)) assert.equal(byNet.get(net),group,`fio aberto: ${net} em ${detail}`);
    byNet.set(net,group);
  }
  for (const [p,net] of labels) claim(p,net,`rótulo ${net} ${p}`);
  for (const instance of occurrences) {
    const libId = child(instance,'lib_id')[1];
    const ref = libId.split(':')[1];
    const [_,cx,cy] = child(instance,'at');
    const pinSymbols = children(lib.get(libId),'symbol').flatMap((s)=>children(s,'pin'));
    assert.equal(pinSymbols.length,part(ref).pins.length);
    for (const p of pinSymbols) {
      const number = Number(child(p,'number')[1]);
      const [__,px,py] = child(p,'at');
      const position = xyKey(Number(cx)+Number(px),Number(cy)-Number(py));
      const net = part(ref).pins[number-1].net;
      if (net===null) assert.ok(noConnects.has(position),`${ref}.${number}`);
      else {
        assert.ok(endpoints.has(position),`${ref}.${number} sem fio`);
        claim(position,net,`${ref}.${number} ${position}`);
      }
      const [x,y] = position.split(',').map(Number);
      assert.ok(x>12&&x<580&&y>30&&y<414);
    }
  }
  const tally = new Map();
  for (const c of components) for (const {net} of c.pins) {
    if (net) tally.set(net,(tally.get(net)??0)+1);
  }
  for (const [net,users] of tally) assert.ok(users>=2,net);
});

test('pinagem do DevKit e separação dos barramentos correspondem às interfaces',()=>{
  for (const entry of analog.gpio) {
    const dev = part(entry.header==='J1'?'J2':'J3');
    const {name} = dev.pins[entry.pin-1];
    assert.equal(name,`IO${entry.gpio}`);
  }
  assert.deepEqual(pins('J4'),pins('J5'));
  assert.deepEqual(pins('J6'),['3V3','GND','I2C_AHT_SDA','I2C_AHT_SCL']);
  assert.deepEqual(pins('J7'),['3V3','GND','I2C_MAIN_SCL','I2C_MAIN_SDA','GND',null,'ADC0','ADC1','ADC2','ADC3']);
  assert.deepEqual(pins('JP1'),['5V_PROT','5V_DEV']);
  assert.deepEqual(pins('F1'),['5V_IN','5V_FUSED']);
});

test('divisores e chaves mantêm as separações de alimentação previstas',()=>{
  const {rTopOhm,rBottomOhm,tolerance,stressInputV,planningMinRailV} = analog.analogDesign;
  const bottomMax = rBottomOhm*(1+tolerance);
  const highestInput = stressInputV*bottomMax/(rTopOhm*(1-tolerance)+bottomMax);
  assert.ok(highestInput<2.8&&highestInput<planningMinRailV);
  for (let i=0;i<4;i++) {
    const [rail,,raw] = pins(`J${8+i}`);
    assert.equal(rail,i===3?'5V_LEAK':'5V_SOIL');
    assert.deepEqual(pins(`R${12+2*i}`),[raw,`ADC${i}`]);
    assert.deepEqual(pins(`R${13+2*i}`),[`ADC${i}`,'GND']);
    assert.equal(part(`R${12+2*i}`).value,`${rTopOhm/1000}k 1%`);
    assert.equal(part(`R${13+2*i}`).value,`${rBottomOhm/1000}k 1%`);
  }
  assert.deepEqual(pins('U2'),['5V_PROT','GND','ANALOG_PG',null,'5V_SOIL_QOD','5V_SOIL']);
  assert.deepEqual(pins('U3'),['ANALOG_PG','LEAK_PWR','GND','LEAK_EN','3V3']);
  assert.deepEqual(pins('U4'),['5V_PROT','GND','LEAK_EN',null,'5V_LEAK_QOD','5V_LEAK']);
});

test('módulo de relé, boias e corte físico têm interfaces e estados definidos',()=>{
  assert.deepEqual(pins('J12'),['5V_PROT','GND','RELAY1_N','RELAY2_N','RELAY3_N','RELAY4_N']);
  for (let i=0;i<4;i++) {
    assert.deepEqual(pins(`Q${2+i}`),[`RELAY${i+1}_N`,`BASE${i+1}`,'GND']);
    assert.deepEqual(pins(`R${21+2*i}`),[`BASE${i+1}`,'GND']);
  }
  assert.deepEqual(pins('J13'),['CLEAN_SW_N','GND']);
  assert.deepEqual(pins('J14'),['DRAIN_SW_N','GND']);
  assert.deepEqual(pins('J15'),['GND','3V3','CLEAN_SW_N','DRAIN_SW_N','K0_REQ_OUT','PUMP_GATE_FB_N','CHANNEL_DIAG_N']);
  assert.deepEqual(pins('R31'),['K0_REQ_OUT','GND']);
});

test('contorno e reservas mecânicas coincidem com as dimensões da cotação',()=>{
  const parsedBoard = parseSExpression(read(board));
  const layerNames = child(parsedBoard,'layers').slice(1).filter((layer)=>layer[2]==='signal').map((layer)=>layer[1]);
  assert.deepEqual(layerNames,['F.Cu','B.Cu']);
  const [outline] = children(parsedBoard,'gr_rect').filter((r)=>child(r,'layer')[1]==='Edge.Cuts');
  const [x0,y0] = child(outline,'start').slice(1).map(Number);
  const [x1,y1] = child(outline,'end').slice(1).map(Number);
  assert.equal(x1-x0,dimensions.width);
  assert.equal(y1-y0,dimensions.height);
  assert.ok(!children(parsedBoard,'segment').length);
  for (const [i,reserve] of reserves.entries()) {
    const {x,y,w,h}=reserve;
    assert.ok(x>=0&&y>=0&&x+w<=dimensions.width&&y+h<=dimensions.height);
    for (const other of reserves.slice(i+1)) {
      assert.ok(x+w<=other.x||other.x+other.w<=x||y+h<=other.y||other.y+other.h<=y,
        `reservas sobrepostas: ${reserve.name} e ${other.name}`);
    }
  }
});
