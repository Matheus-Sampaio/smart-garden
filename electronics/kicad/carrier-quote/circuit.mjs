// Fonte das conexões do estudo SG-CARRIER-Q01. A lista de cada pino é ordenada pelo número físico.
const channels = [
  ['BASIL', 'SOIL1_RAW', 'ADC0', 'RELAY_BASIL', 'RELAY1_N'],
  ['OREGANO', 'SOIL2_RAW', 'ADC1', 'RELAY_OREGANO', 'RELAY2_N'],
  ['SCALLION', 'SOIL3_RAW', 'ADC2', 'RELAY_SCALLION', 'RELAY3_N'],
  ['LEAK', 'LEAK_RAW', 'ADC3', 'LED_CMD', 'RELAY4_N'],
];

const packageType = {
  r: 'Resistor_SMD:R_0805_2012Metric',
  c: 'Capacitor_SMD:C_0805_2012Metric',
  el: 'Capacitor_THT:CP_Radial_D8.0mm_P3.50mm',
  sot6: 'Package_TO_SOT_SMD:SOT-23-6',
  sot5: 'Package_TO_SOT_SMD:SOT-23-5',
  so8: 'Package_SO:SOIC-8_3.9x4.9mm_P1.27mm',
  to92: 'Package_TO_SOT_THT:TO-92_Inline',
  fuse: 'Fuse:Fuse_1206_3216Metric',
  jumper: 'Connector_PinHeader_2.54mm:PinHeader_1x02_P2.54mm_Vertical',
  socket: 'Connector_PinSocket_2.54mm:PinSocket_1x22_P2.54mm_Vertical',
  terminal: 'TerminalBlock_Phoenix:TerminalBlock_Phoenix_MKDS-1,5-2-5.08_1x02_P5.08mm_Horizontal',
  testpoint: 'TestPoint:TestPoint_Pad_D1.5mm',
  diode: 'Package_TO_SOT_SMD:SOT-23',
};

const pin = (net, name = net ?? 'NC', type = 'passive', side = 'left') => ({ net, name, type, side });
const input = (net, name, side) => pin(net, name, 'input', side);
const output = (net, name, side = 'right') => pin(net, name, 'output', side);
const conn = (nets) => nets.map((net) => pin(net));
const dual = (left, right) => [pin(left, '~'), pin(right, '~', 'passive', 'right')];
const comp = (ref, value, footprint, pins, shape = 'box', comment = '') => ({ ref, value, footprint, pins, shape, comment });
const resistor = (ref, value, a, b, comment) => comp(ref, value, packageType.r, dual(a, b), 'resistor', comment);
const capacitor = (ref, value, a, b = 'GND') => comp(ref, value, packageType.c, dual(a, b), 'capacitor');
const header = (ref, value, nets) => {
  const n = String(nets.length).padStart(2, '0');
  return comp(ref, value, `Connector_JST:JST_XH_B${nets.length}B-XH-A_1x${n}_P2.50mm_Vertical`, conn(nets));
};
const test = (ref, net) => comp(ref, net, packageType.testpoint, [pin(net, '~')], 'test');
const loadSwitch = (ref, on, rail) => comp(ref, 'TPS22918DBV', packageType.sot6, [
  input('5V_PROT', 'VIN'), pin('GND', 'GND'), input(on, 'ON'),
  pin(null, 'CT', 'passive', 'right'), pin(`${rail}_QOD`, 'QOD', 'passive', 'right'), output(rail, 'VOUT'),
]);

const devLeft = ['3V3','3V3',null,'I2C_AHT_SDA','I2C_AHT_SCL',null,null,'CLEAN_SW_N',
  'LEAK_PWR','DOSE_GATE_REQ','PUMP_GATE_FB_N','I2C_MAIN_SDA',null,null,'I2C_MAIN_SCL','RELAY_BASIL',
  'RELAY_OREGANO','RELAY_SCALLION','LED_CMD','DRAIN_SW_N','5V_DEV','GND'];
const devRight = ['GND',null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,
  'CHANNEL_DIAG_N',null,null,'GND','GND'];
const devLeftNames = ['3V3','3V3','EN','IO4','IO5','IO6','IO7','IO15','IO16','IO17','IO18',
  'IO8','IO3','IO46','IO9','IO10','IO11','IO12','IO13','IO14','5V','GND'];
const devRightNames = ['GND','TX0','RX0','IO1','IO2','IO42','IO41','IO40','IO39','IO38','IO37',
  'IO36','IO35','IO0','IO45','IO48','IO47','IO21','IO20','IO19','GND','GND'];

const power = [
  comp('J1', 'Entrada 5 V lógica', packageType.terminal, conn(['5V_IN','GND'])),
  comp('F1', '1 A / 1206 candidato', packageType.fuse, dual('5V_IN','5V_FUSED'), 'resistor'),
  comp('Q1', 'AO4405E', packageType.so8, [
    pin('5V_PROT','S'), pin('5V_PROT','S'), pin('5V_PROT','S'), input('FET_GATE','G'),
    ...Array.from({length:4}, () => pin('5V_FUSED','D','passive','right')),
  ], 'box', 'MOSFET P com dreno na entrada e source no lado protegido'),
  resistor('R1','100k','FET_GATE','GND'),
  comp('C1','470u / 16 V', packageType.el, dual('5V_PROT','GND'), 'electrolytic'),
  capacitor('C2','100n','5V_PROT'),
  comp('JP1','Remover para programação USB',packageType.jumper, dual('5V_PROT','5V_DEV')),
  comp('U1','TPS3808G33DBV',packageType.sot6, [
    pin('ANALOG_PG','RESET_N','open_collector','right'), pin('GND','GND'), input('3V3','MR_N'),
    pin(null,'CT','passive','right'), input('3V3','SENSE'), pin('3V3','VDD'),
  ],'box','Limiar 3,07 V nominal. CT aberto mantém o atraso fixo do componente.'),
  resistor('R2','10k','3V3','ANALOG_PG'),
  resistor('R3','100k','ANALOG_PG','GND'),
  capacitor('C3','100n','3V3'),
  loadSwitch('U2','ANALOG_PG','5V_SOIL'),
  resistor('R4','1k','5V_SOIL','5V_SOIL_QOD'),
  capacitor('C4','1u','5V_PROT'),
  capacitor('C5','100n','5V_SOIL'),
  comp('U3','SN74LVC1G08DBV',packageType.sot5,[
    input('ANALOG_PG','A'),input('LEAK_PWR','B'),pin('GND','GND'),output('LEAK_EN','Y'),pin('3V3','VCC'),
  ]),
  resistor('R5','100k','LEAK_PWR','GND'),
  resistor('R6','100k','LEAK_EN','GND'),
  capacitor('C6','100n','3V3'),
  loadSwitch('U4','LEAK_EN','5V_LEAK'),
  resistor('R7','1k','5V_LEAK','5V_LEAK_QOD'),
  capacitor('C7','1u','5V_PROT'),
  capacitor('C8','100n','5V_LEAK'),
  test('TP1','5V_PROT'),
  test('TP2','3V3'),
  test('TP3','GND'),
  test('TP4','ANALOG_PG'),
];

const digital = [
  comp('J2','DevKit J1 · 22 pinos',packageType.socket,devLeft.map((net,i)=>pin(net,devLeftNames[i]))),
  comp('J3','DevKit J3 · 22 pinos',packageType.socket,devRight.map((net,i)=>pin(net,devRightNames[i]))),
  header('J4','BH1750 · I2C principal', ['3V3','GND','I2C_MAIN_SDA','I2C_MAIN_SCL']),
  header('J5','DS3231 · I2C principal', ['3V3','GND','I2C_MAIN_SDA','I2C_MAIN_SCL']),
  header('J6','AHT10 · I2C exclusivo', ['3V3','GND','I2C_AHT_SDA','I2C_AHT_SCL']),
  comp('J7','Módulo ADS1115 · HDR 10 posições',
    'Connector_PinSocket_2.54mm:PinSocket_1x10_P2.54mm_Vertical',
    ['3V3','GND','I2C_MAIN_SCL','I2C_MAIN_SDA','GND',null,'ADC0','ADC1','ADC2','ADC3']
      .map((net,i)=>pin(net,['VDD','GND','SCL','SDA','ADDR','ALRT','A0','A1','A2','A3'][i])),
    'box','Ordem de pinos candidata, conferir o módulo 09548 antes de liberar footprint.'),
  resistor('R8','4.7k DNP','3V3','I2C_MAIN_SDA','Montar se faltar pull-up adequado no barramento.'),
  resistor('R9','4.7k DNP','3V3','I2C_MAIN_SCL'),
  resistor('R10','4.7k DNP','3V3','I2C_AHT_SDA'),
  resistor('R11','4.7k DNP','3V3','I2C_AHT_SCL'),
  capacitor('C9','100n','3V3'),
];

const analog = channels.flatMap(([name,raw,adc],i) => [
  header(`J${8+i}`,name,[i===3?'5V_LEAK':'5V_SOIL','GND',raw]),
  resistor(`R${12+2*i}`,'18k 1%',raw,adc),
  resistor(`R${13+2*i}`,'18k 1%',adc,'GND'),
  capacitor(`C${10+i}`,'100n',adc),
  comp(`D${1+i}`,'BAT54S DNP',packageType.diode,[
    pin('GND','A1'),pin('3V3','K2','passive','right'),pin(adc,'K1/A2'),
  ],'box','Reserva para proteção, qualificar I-V, transientes e backfeed antes de povoar.'),
  test(`TP${5+i}`,adc),
]);

const outputs = [
  header('J12','Relés · entrada active LOW', ['5V_PROT','GND',...channels.map((c)=>c[4])]),
  ...channels.flatMap(([, , ,cmd,sink],i)=>[
    resistor(`R${20+2*i}`,'1k',cmd,`BASE${i+1}`),
    resistor(`R${21+2*i}`,'10k',`BASE${i+1}`,'GND'),
    comp(`Q${2+i}`,'BC337 · 1C/2B/3E',packageType.to92,
      [pin(sink,'C','passive','right'),input(`BASE${i+1}`,'B'),pin('GND','E')]),
  ]),
  header('J13','Boia limpa · fecha OK',['CLEAN_SW_N','GND']),
  header('J14','Boia dreno · fecha OK',['DRAIN_SW_N','GND']),
  resistor('R28','4.7k','3V3','CLEAN_SW_N'),
  resistor('R29','4.7k','3V3','DRAIN_SW_N'),
  capacitor('C14','100n','CLEAN_SW_N'),
  capacitor('C15','100n','DRAIN_SW_N'),
  header('J15','Módulo externo K0 · sinais 3V3', [
    'GND','3V3','CLEAN_SW_N','DRAIN_SW_N','K0_REQ_OUT','PUMP_GATE_FB_N','CHANNEL_DIAG_N',
  ]),
  resistor('R30','1k','DOSE_GATE_REQ','K0_REQ_OUT'),
  resistor('R31','10k','K0_REQ_OUT','GND'),
  resistor('R32','4.7k','3V3','PUMP_GATE_FB_N'),
  resistor('R33','4.7k','3V3','CHANNEL_DIAG_N'),
  test('TP9','K0_REQ_OUT'),
  test('TP10','PUMP_GATE_FB_N'),
];

export const sections = [
  { title:'1  Alimentação e sequenciamento', components:power },
  { title:'2  DevKit e barramentos I2C', components:digital },
  { title:'3  Quatro canais analógicos', components:analog },
  { title:'4  Relés e interface do corte físico', components:outputs },
];

export const components = sections.flatMap(({components})=>components);
export const dimensions = { width:100, height:80, thickness:1.6, holes:[[4,4],[96,4],[4,76],[96,76]] };
export const reserves = [
  { name:'DevKit N8R2', x:8, y:2, w:33, h:66 },
  { name:'Alimentação', x:46, y:8, w:46, h:16 },
  { name:'ADC e filtros', x:46, y:27, w:46, h:17 },
  { name:'J8–J11 · sensores analógicos', x:46, y:46, w:46, h:10 },
  { name:'I2C e boias', x:8, y:69, w:38, h:7 },
  { name:'Drivers e J12–J15', x:49, y:59, w:43, h:15 },
];
