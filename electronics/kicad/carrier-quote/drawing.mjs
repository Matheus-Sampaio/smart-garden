import assert from 'node:assert/strict';
import { components } from './circuit.mjs';

const byRef = new Map(components.map((part) => [part.ref, part]));
export const key = ([x,y]) => `${x},${y}`;
const offset = ([x,y],[dx,dy]) => [x+dx,y+dy];

// Geometria em unidades de 2,54 mm. Ângulos dos pinos apontam para o corpo.
export function place(ref,x,y,style='default') {
  const part = byRef.get(ref);
  assert.ok(part,ref);
  const bipolar = /^Q[2-5]$/.test(ref);
  const diode = /^D[1-4]$/.test(ref);
  const shape = bipolar ? 'bipolar' : diode ? 'diode' : part.shape;
  const box = shape === 'box';
  const single = style==='right' || style==='left';
  const sides = part.pins.map((p)=>single ? style : style==='mirror' ? (p.side==='left'?'right':'left') : p.side);
  const tallerSide = Math.max(...['left','right'].map((side)=>sides.filter((entry)=>entry===side).length));
  const first = box ? Math.floor(tallerSide/2) : 0;
  const rows = {left:0,right:0};
  const halfWidth = box ? 4 : 1;
  const pins = part.pins.map((pin,index)=>{
    const side = sides[index];
    const horizontal = [side==='left' ? -halfWidth-1 : halfWidth+1,-first+rows[side]++,side==='left'?0:180];
    const vertical = style==='down' ? [[0,2,90],[0,-2,270]] : [[0,-2,270],[0,2,90]];
    const locations = bipolar ? [[2,-3,270],[-3,0,0],[2,3,90]]
      : diode ? [[0,3,90],[0,-3,270],[-3,0,0]]
      : style==='flip' ? [[2,0,180],[-2,0,0]]
      : style==='up'||style==='down' ? vertical : null;
    const [dx,dy,angle] = locations?.[index] ?? horizontal;
    return {...pin,number:index+1,dx,dy,angle,xy:[x+dx,y+dy]};
  });
  return {...part,shape,style,x,y,pins,box,halfWidth,top:box ? first+.58 : 1.1,
    bottom:box ? Math.max(.58,tallerSide-first-.42) : 1.1};
}

function sheet(name,title,origin,draw) {
  const parts = new Map();
  const paths = [];
  const labels = [];
  const notes = [];
  function add(ref,x,y,style) {
    assert.ok(!parts.has(ref),ref);
    parts.set(ref,place(ref,...offset([x,y],origin),style));
  }
  const pt = (x,y)=>offset([x,y],origin);
  const pin = (ref,num)=>parts.get(ref).pins[num-1].xy;
  const wire = (net,...points)=>paths.push({net,points});
  const tag = (net,p,dir='right')=>labels.push({net,p,dir});
  const note = (x,y,content)=>notes.push({p:pt(x,y),content});
  const ground = (p)=>tag('GND',p,'ground');
  draw({add,pt,pin,wire,tag,note,ground});

  const contacted = new Set(paths.flatMap(({points})=>points.map(key)));
  const unconnected = [];
  for (const part of parts.values()) for (const p of part.pins) {
    if (!p.net) {
      unconnected.push(p.xy);
    } else if (!contacted.has(key(p.xy))) {
      const side = p.angle===180 ? 1 : -1;
      const end = offset(p.xy,p.angle===90 ? [0,2] : p.angle===270 ? [0,-2] : [side*2,0]);
      wire(p.net,p.xy,end);
      tag(p.net,end,p.net==='GND' && p.angle===90 ? 'ground' : side<0?'left':'right');
    }
  }

  // Dividir somente quando há conexão real. Um cruzamento entre dois
  // interiores de fios de redes diferentes continua sem junção.
  const pointsByNet = new Map();
  for (const {net,points} of paths) {
    if (!pointsByNet.has(net)) pointsByNet.set(net,new Map());
    for (const p of points) pointsByNet.get(net).set(key(p),p);
  }
  for (const {net,p} of labels) pointsByNet.get(net)?.set(key(p),p);
  const segments = new Map();
  for (const {net,points} of paths) for (let i=1;i<points.length;i++) {
    const a=points[i-1], b=points[i];
    const axis=a[0]===b[0]?1:0;
    assert.equal(a[1-axis],b[1-axis],`${name} ${net} ${a} ${b}`);
    const lo=Math.min(a[axis],b[axis]), hi=Math.max(a[axis],b[axis]);
    const joints=[...pointsByNet.get(net).values()].filter((p)=>p[1-axis]===a[1-axis]&&p[axis]>=lo&&p[axis]<=hi)
      .sort((a,b)=>a[axis]-b[axis]);
    for (let j=1;j<joints.length;j++) {
      const [a,b]=joints.slice(j-1,j+1);
      segments.set(`${net}:${key(a)}:${key(b)}`,{net,a,b});
    }
  }
  const wires=[...segments.values()];
  const degree=new Map();
  const register=(p)=>degree.set(key(p),{p,count:(degree.get(key(p))?.count??0)+1});
  for (const {a,b} of wires) { register(a); register(b); }
  for (const part of parts.values()) for (const p of part.pins) if (p.net) register(p.xy);
  const junctions=[...degree.values()].filter((d)=>d.count>=3).map((d)=>d.p);
  return {name,title,origin,parts:[...parts.values()],wires,labels,notes,junctions,unconnected};
}

const power = sheet('alimentacao','1  Alimentação e supervisão',[6,9],({add,pt,pin,wire,tag,note,ground})=>{
  const path=(net,...points)=>wire(net,...points.map(([x,y])=>pt(x,y)));
  note(4,5,'5 V de entrada e proteção contra inversão');
  add('J1',9,11,'right'); add('F1',24,10); add('Q1',46,12,'mirror');
  add('R1',61,20,'up'); add('C1',71,20,'up'); add('C2',81,20,'up');
  add('JP1',94,11); add('TP1',85,16);
  wire('5V_IN',pin('J1',1),pin('F1',1));
  // O dreno está no lado de entrada. O símbolo do SOIC preserva os oito pads.
  wire('5V_FUSED',pin('F1',2),pt(37,10),pin('Q1',5));
  for (let p=6;p<=8;p++) wire('5V_FUSED',pin('Q1',p),pt(37,10+p-5),pt(37,10));
  wire('5V_PROT',pin('Q1',1),pt(55,10),pt(55,11),pin('JP1',1));
  for (let p=2;p<=3;p++) wire('5V_PROT',pin('Q1',p),pt(55,9+p),pt(55,11));
  wire('5V_PROT',pt(71,11),pin('C1',1)); wire('5V_PROT',pt(81,11),pin('C2',1));
  wire('5V_PROT',pt(83,11),pin('TP1',1));
  tag('5V_PROT',pt(84,11));
  wire('FET_GATE',pin('Q1',4),pt(61,13),pin('R1',1));
  path('GND',[61,22],[61,25],[71,25],[81,25],[81,22]);
  path('GND',[71,22],[71,25]); ground(pt(71,25));

  note(4,32,'Supervisor de 3,3 V');
  add('U1',22,43); add('R2',34,35,'up'); add('R3',34,48,'up'); add('TP4',45,41);
  add('C3',8,45,'up'); add('TP2',10,36); add('TP3',10,53);
  path('3V3',[12,42],[12,43],[12,44]); 
  for (const p of [3,5,6]) {
    const y=41+([3,5,6].indexOf(p)+1);
    wire('3V3',pin('U1',p),pt(12,y));
  }
  path('3V3',[12,42],[12,36],[8,36],[8,43]); tag('3V3',pt(12,36));
  wire('ANALOG_PG',pin('U1',1),pt(34,41),pin('TP4',1));
  wire('ANALOG_PG',pin('R2',2),pt(34,41),pin('R3',1)); tag('ANALOG_PG',pt(38,41));
  note(4,58,'Habilitação do FD10');
  add('U3',22,65); add('R5',12,69,'up'); add('R6',35,69,'up'); add('C6',5,69,'up');
  wire('LEAK_PWR',pin('U3',2),pt(12,64),pin('R5',1)); tag('LEAK_PWR',pt(12,64),'left');
  wire('LEAK_EN',pin('U3',4),pt(35,63),pin('R6',1)); tag('LEAK_EN',pt(35,63));
  wire('3V3',pin('U3',5),pt(5,66),pin('C6',1)); tag('3V3',pt(5,66),'left');

  for (const [u,r,cin,cout,y,rail] of [
    ['U2','R4','C4','C5',32,'5V_SOIL'],['U4','R7','C7','C8',53,'5V_LEAK'],
  ]) {
    note(55,y-2,u==='U2'?'Chave de alimentação das sondas':'Chave de alimentação do FD10');
    add(u,74,y+7); add(r,89,y+7,'flip'); add(cin,57,y+12,'up'); add(cout,97,y+14,'up');
    wire('5V_PROT',pin(u,1),pt(57,y+6),pin(cin,1)); tag('5V_PROT',pt(57,y+6),'left');
    wire(`${rail}_QOD`,pin(u,5),pin(r,2));
    wire(rail,pin(u,6),pt(94,y+8),pt(97,y+8),pin(cout,1));
    wire(rail,pin(r,1),pt(94,y+7),pt(94,y+8)); tag(rail,pt(97,y+8));
  }
});

const analog = sheet('analogico','3  Entradas analógicas e filtros',[6,85],({add,pt,pin,wire,tag,note,ground})=>{
  for (const [i,title] of ['Manjericão','Orégano','Cebolinha','Vazamento'].entries()) {
    const x=(i%2)*52, y=Math.floor(i/2)*35;
    const p=(dx,dy)=>pt(x+dx,y+dy);
    const ref=`J${8+i}`, rt=`R${12+2*i}`, rb=`R${13+2*i}`, cap=`C${10+i}`, clamp=`D${1+i}`, tp=`TP${5+i}`, adc=`ADC${i}`;
    note(x+4,y+5,`${title} · A${i}`);
    add(ref,x+7,y+13,'right'); add(rt,x+21,y+14);
    add(rb,x+26,y+22,'up'); add(cap,x+32,y+22,'up'); add(clamp,x+44,y+23); add(tp,x+39,y+9);
    const raw=i===3?'LEAK_RAW':`SOIL${i+1}_RAW`;
    wire(raw,pin(ref,3),pin(rt,1));
    wire(adc,pin(rt,2),p(26,14),p(32,14),p(37,14),p(40,14),p(48,14));
    wire(adc,p(26,14),pin(rb,1)); wire(adc,p(32,14),pin(cap,1)); wire(adc,p(37,14),pin(tp,1));
    wire(adc,p(40,14),p(40,23),pin(clamp,3));
    tag(adc,p(48,14));
    wire('GND',pin(rb,2),p(26,29),p(32,29),p(44,29),pin(clamp,1));
    wire('GND',pin(cap,2),p(32,29)); ground(p(32,29));
    wire('3V3',pin(clamp,2),p(44,18),p(49,18)); tag('3V3',p(49,18));
  }
});

const digital = sheet('controle','2  DevKit, I²C e ADS1115',[116,9],({add,pt,pin,wire,tag,note,ground})=>{
  note(4,5,'Pinagem física do ESP32-S3 DevKitC-1');
  add('J2',26,24,'left'); add('J3',45,24,'right');
  wire('3V3',pin('J2',1),pt(17,13),pt(17,14),pin('J2',2)); tag('3V3',pt(17,13),'left');
  wire('GND',pin('J3',1),pt(56,13),pt(56,34),pin('J3',22));
  wire('GND',pin('J3',21),pt(56,33)); ground(pt(56,34));

  note(4,44,'AHT10 · barramento dedicado');
  add('J6',23,53); add('R10',8,63,'down'); add('R11',16,63,'down');
  wire('I2C_AHT_SDA',pin('J6',3),pt(8,53),pin('R10',2));
  wire('I2C_AHT_SCL',pin('J6',4),pt(16,54),pin('R11',2));
  tag('I2C_AHT_SDA',pt(8,53),'left'); tag('I2C_AHT_SCL',pt(16,54),'left');
  wire('3V3',pin('R10',1),pt(8,70),pt(16,70),pin('R11',1)); tag('3V3',pt(8,70),'left');

  note(61,37,'I²C principal e entradas A0–A3');
  add('J4',73,43); add('J5',87,43); add('J7',102,51);
  add('R8',62,65,'down'); add('R9',71,65,'down'); add('C9',81,65,'down');
  wire('I2C_MAIN_SDA',pt(62,57),pt(71,57),pt(80,57),pt(94,57),pt(94,49),pin('J7',4));
  wire('I2C_MAIN_SCL',pt(60,60),pt(67,60),pt(76,60),pt(84,60),pt(92,60),pt(92,48),pin('J7',3));
  wire('I2C_MAIN_SDA',pin('J4',3),pt(66,43),pt(66,57));
  wire('I2C_MAIN_SCL',pin('J4',4),pt(67,44),pt(67,46),pt(76,46),pt(76,60));
  wire('I2C_MAIN_SDA',pin('J5',3),pt(80,43),pt(80,57));
  wire('I2C_MAIN_SCL',pin('J5',4),pt(81,44),pt(81,46),pt(84,46),pt(84,60));
  wire('I2C_MAIN_SDA',pt(62,57),pin('R8',2)); wire('I2C_MAIN_SCL',pt(71,60),pin('R9',2));
  tag('I2C_MAIN_SDA',pt(62,57),'left'); tag('I2C_MAIN_SCL',pt(60,60),'left');
  wire('3V3',pin('R8',1),pt(62,71),pt(71,71),pt(81,71),pin('C9',1));
  wire('3V3',pin('R9',1),pt(71,71)); tag('3V3',pt(62,71),'left');
});

const relay = sheet('reles','4  Relés, boias e interface K0',[116,85],({add,pt,pin,wire,tag,note,ground})=>{
  for (const [i,[name,cmd]] of [['Manjericão','RELAY_BASIL'],['Orégano','RELAY_OREGANO'],
    ['Cebolinha','RELAY_SCALLION'],['Iluminação','LED_CMD']].entries()) {
    const x=3+(i%2)*52, y=2+Math.floor(i/2)*17;
    const p=(dx,dy)=>pt(x+dx,y+dy);
    const r=`R${20+2*i}`, pd=`R${21+2*i}`, q=`Q${2+i}`, base=`BASE${i+1}`, out=`RELAY${i+1}_N`;
    note(x+3,y+3,name);
    add(r,x+14,y+8); add(pd,x+20,y+12,'up'); add(q,x+28,y+8);
    wire(cmd,p(4,8),pin(r,1)); tag(cmd,p(4,8),'right');
    wire(base,pin(r,2),p(20,8),pin(q,2)); wire(base,p(20,8),pin(pd,1));
    wire(out,pin(q,1),p(43,5)); tag(out,p(43,5));
    wire('GND',pin(pd,2),p(20,16),p(30,16),pin(q,3)); ground(p(30,16));
  }

  for (const [i,title] of ['Água limpa','Drenagem'].entries()) {
    const x=2+i*26, y=40, p=(a,b)=>pt(x+a,y+b);
    const j=`J${13+i}`, r=`R${28+i}`, cap=`C${14+i}`, net=i===0?'CLEAN_SW_N':'DRAIN_SW_N';
    note(x+2,y+1,title);
    add(j,x+6,y+8,'right'); add(r,x+16,y+3,'up'); add(cap,x+20,y+13,'up');
    wire(net,pin(j,1),p(16,7),p(20,7),p(24,7)); tag(net,p(24,7),'left');
    wire(net,pin(r,2),p(16,7)); wire(net,pin(cap,1),p(20,7));
    wire('GND',pin(j,2),p(12,8),p(12,17),p(20,17),pin(cap,2)); ground(p(20,17));
  }

  note(4,61,'Chicote para o módulo de relés');
  add('J12',14,68,'right');
  note(52,45,'Solicitação e confirmação do corte físico');
  add('J15',99,56); add('R30',57,57); add('R31',65,62,'up'); add('TP9',76,53);
  add('R32',78,67); add('R33',78,72); add('TP10',87,67);
  wire('DOSE_GATE_REQ',pin('R30',1),pt(53,57),pt(53,60)); tag('DOSE_GATE_REQ',pt(53,60));
  wire('K0_REQ_OUT',pin('R30',2),pt(65,57),pt(74,57),pin('J15',5));
  wire('K0_REQ_OUT',pt(65,57),pin('R31',1)); wire('K0_REQ_OUT',pt(74,57),pin('TP9',1));
  wire('PUMP_GATE_FB_N',pin('J15',6),pt(84,58),pt(84,67),pin('R32',2));
  wire('PUMP_GATE_FB_N',pt(84,67),pin('TP10',1));
  tag('PUMP_GATE_FB_N',pt(84,65));
  wire('CHANNEL_DIAG_N',pin('J15',7),pt(88,59),pt(88,72),pin('R33',2));
  tag('CHANNEL_DIAG_N',pt(88,70));
});

export const sheets = [power,digital,analog,relay];
