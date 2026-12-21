import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { components, dimensions, reserves } from './circuit.mjs';
import { sheets } from './drawing.mjs';

export const project = 'smart-garden-carrier-q01';
const stamp = (key) => createHash('sha256').update(`${project}/${key}`).digest('hex')
  .slice(0,32).replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/, '$1-$2-$3-$4-$5');
const q = JSON.stringify;
const n = (number) => +number.toFixed(4);
const grid = (steps) => n(steps * 2.54);
const at = (x,y,rotation = 0) => `(at ${n(x)} ${n(y)} ${rotation})`;
const xy = (x,y) => `(xy ${n(x)} ${n(y)})`;
const effects = (size, justify = '', hidden = false) => `(effects (font (size ${size} ${size}))${justify ? ` (justify ${justify})` : ''}${hidden ? ' hide' : ''})`;
const prop = (name,val,x,y,hide = false) => `(property ${q(name)} ${q(val)} ${at(x,y)} ${effects(1.20,'',hide)})`;
const stroke = '(stroke (width 0.254) (type default))';

const positions = () => sheets.flatMap((sheet)=>sheet.parts);
const xyGrid = ([x,y])=>xy(grid(x),grid(y));
const atGrid = ([x,y],rotation=0)=>at(grid(x),grid(y),rotation);

function art(part) {
  const line = (...points) => ({points});
  const rect = (x,y,w,h) => ({rect:[x,y,w,h]});
  const turn = (part.style==='up'||part.style==='down') ? ([x,y])=>[y,x] : (p)=>p;
  if (part.shape==='box') return [rect(-4,-part.top,8,part.top+part.bottom)];
  if (part.shape==='test') return [{circle:[-.58,0,.37]}];
  if (part.shape==='bipolar') return [
    {circle:[.45,0,1.55]},line([-2,0],[-.28,0]),line([-.28,-.96],[-.28,.96]),
    line([-.28,-.58],[2,-1.8],[2,-2]),line([-.28,.58],[2,1.8],[2,2]),
    line([1.57,1.55],[.82,1.50],[1.28,1.0],[1.57,1.55]),
  ];
  if (part.shape==='diode') {
    return [
      line([-2,0],[0,0]),line([0,-2],[0,-1.25]),line([0,-.45],[0,.65]),line([0,1.45],[0,2]),
      ...[-1.25,.65].flatMap((y)=>[
        line([-.52,y+.8],[.52,y+.8],[0,y],[-.52,y+.8]),
        line([-.53,y+.18],[-.53,y],[.53,y],[.53,y-.18]),
      ])
    ];
  }
  const lines = part.shape==='resistor'
    ? [[[-1,-.33],[1,-.33],[1,.33],[-1,.33],[-1,-.33]]]
    : [[[-1,0],[-.24,0]],[[.24,0],[1,0]],[[-.24,-.65],[-.24,.65]],[[.24,-.65],[.24,.65]]];
  if (part.shape==='electrolytic') lines.push([[-.9,-.58],[-.48,-.58]],[[-.69,-.79],[-.69,-.37]]);
  return lines.map((points)=>line(...points.map(turn)));
}

function body(part) {
  return art(part).map(({points,rect,circle})=>{
    if (rect) {
      const [x,y,w,h]=rect;
      return `(rectangle (start ${grid(x)} ${grid(-y)}) (end ${grid(x+w)} ${grid(-y-h)}) ${stroke} (fill (type background)))`;
    }
    if (circle) {
      const [x,y,r]=circle;
      return `(circle (center ${grid(x)} ${grid(-y)}) (radius ${grid(r)}) ${stroke} (fill (type none)))`;
    }
    return `(polyline (pts ${points.map(([x,y])=>xy(grid(x),grid(-y))).join(' ')}) ${stroke} (fill (type none)))`;
  }).join('\n');
}

function textPlacement(part) {
  if (part.style==='up'||part.style==='down') return [part.x+1.0,part.y+.15,'left'];
  if (part.shape==='bipolar') return [part.x+3.3,part.y+.2,'left'];
  if (part.shape==='diode') return [part.x+1.0,part.y+.5,'left'];
  return [part.x,part.y-part.top-.4,''];
}

function librarySymbol(component, embedded = true) {
  const { ref, value, footprint, pins } = component;
  const id = embedded ? `SG:${ref}` : ref;
  const shownPins = component.shape === 'box';
  const svgPin = (p) => `(pin ${p.type} line ${at(grid(p.dx),grid(-p.dy),p.angle)} (length 2.54)
    (name ${q(p.name)} ${effects(0.95)}) (number ${q(String(p.number))} ${effects(0.85)}))`;
  return `(symbol ${q(id)} ${shownPins?'':'(pin_numbers hide)'} (pin_names (offset 0.75)${shownPins?'':' hide'}) (in_bom yes) (on_board yes)
    ${prop('Reference',ref.replace(/\d+$/,''),0,3)}
    ${prop('Value',value,0,-3)}
    ${prop('Footprint',footprint,0,0,true)}
    ${prop('Datasheet','',0,0,true)}
    (symbol ${q(`${ref}_0_1`)} ${body(component)})
    (symbol ${q(`${ref}_1_1`)} ${pins.map(svgPin).join('\n')})
  )`;
}

function schematic() {
  const placed = positions();
  const root = stamp('root');
  const nodes = placed.map((comp) => {
    const {ref,value,footprint,x,y,pins}=comp;
    const [tx,ty,align]=textPlacement(comp);
    return `(symbol (lib_id ${q(`SG:${ref}`)}) ${atGrid([x,y])} (unit 1) (in_bom yes) (on_board yes)
      (dnp ${value.includes('DNP')?'yes':'no'}) (uuid ${stamp(ref)})
      (property "Reference" ${q(ref)} ${atGrid([tx,ty-.48])} ${effects(1.02,align)})
      (property "Value" ${q(value)} ${atGrid([tx,ty])} ${effects(1.02,align)})
      ${prop('Footprint',footprint,grid(x),grid(y),true)} ${prop('Datasheet','',grid(x),grid(y),true)}
      ${pins.map((p)=>`(pin ${q(String(p.number))} (uuid ${stamp(`${ref}/pin${p.number}`)}))`).join('\n')}
      (instances (project ${q(project)} (path ${q(`/${root}`)} (reference ${q(ref)}) (unit 1))))
    )`;
  });
  const wiring = sheets.map(({name,title,origin,wires,labels,junctions,unconnected,notes})=>[
    `(text ${q(title)} ${atGrid([origin[0]+3,origin[1]])} ${effects(2.6,'left')} (uuid ${stamp(`${name}/heading`)}))`,
    ...notes.map(({p,content},i)=>`(text ${q(content)} ${atGrid(p)} ${effects(1.48,'left')} (uuid ${stamp(`${name}/note/${i}`)}))`),
    ...wires.map(({a,b},i)=>`(wire (pts ${xyGrid(a)} ${xyGrid(b)}) (stroke (width 0) (type default)) (uuid ${stamp(`${name}/wire/${i}`)}))`),
    ...labels.map(({net,p,dir},i)=>`(label ${q(net)} ${atGrid(p,dir==='left'?180:0)} ${effects(1,'left bottom')} (uuid ${stamp(`${name}/label/${i}`)}))`),
    ...junctions.map((p,i)=>`(junction (at ${p.map(grid).join(' ')}) (diameter 0) (color 0 0 0 0) (uuid ${stamp(`${name}/junction/${i}`)}))`),
    ...unconnected.map((p,i)=>`(no_connect (at ${p.map(grid).join(' ')}) (uuid ${stamp(`${name}/nc/${i}`)}))`),
  ].join('\n'));
  return `(kicad_sch (version 20231120) (generator "smart_garden") (uuid ${root})
  (paper "A2")
  (title_block (title "Smart Garden · carrier para cotação") (rev "Q01") (date "2026-12-01")
    (comment 1 "Circuito preliminar e interfaces. Liberação depende de bancada, ERC, footprints e DRC."))
  (lib_symbols
    ${placed.map((part)=>librarySymbol(part)).join('\n')}
  )
  ${wiring.join('\n')}
  ${nodes.join('\n')}
  (sheet_instances (path "/" (page "1")))
)\n`;
}

function board() {
  const {width,height,thickness,holes}=dimensions;
  const originX=40;
  const originY=40;
  const rect=(x1,y1,x2,y2,layer,key)=>`(gr_rect (start ${originX+x1} ${originY+y1}) (end ${originX+x2} ${originY+y2})
    (stroke (width 0.15) (type default)) (fill none) (layer "${layer}") (tstamp ${stamp(key)}))`;
  const label=(text,x,y,layer,key)=>`(gr_text ${q(text)} ${at(originX+x,originY+y)} (layer "${layer}")
    (tstamp ${stamp(key)}) ${effects(1.30)})`;
  return `(kicad_pcb (version 20240108) (generator "smart_garden")
  (general (thickness ${thickness}))
  (paper "A4")
  (title_block (title "Smart Garden · estudo de ocupação") (rev "Q01"))
  (layers (0 "F.Cu" signal) (31 "B.Cu" signal) (36 "B.SilkS" user "b.silkscreen")
    (37 "F.SilkS" user "f.silkscreen") (38 "B.Mask" user) (39 "F.Mask" user)
    (40 "Dwgs.User" user "user.drawings") (41 "Cmts.User" user "user.comments")
    (44 "Edge.Cuts" user) (46 "B.CrtYd" user) (47 "F.CrtYd" user) (48 "B.Fab" user) (49 "F.Fab" user))
  (setup (pad_to_mask_clearance 0) (allow_soldermask_bridges_in_footprints no))
  ${rect(0,0,width,height,'Edge.Cuts','edge')}
  ${label('Q01 · ESTUDO DE OCUPAÇÃO',65,4,'Dwgs.User','title')}
  ${reserves.map(({name,x,y,w,h},i)=>rect(x,y,x+w,y+h,'Dwgs.User',`reserve/${i}`)
    +label(name,x+w/2,y+h/2,'Dwgs.User',`reserve/label/${i}`)).join('\n')}
  ${holes.map(([x,y],i)=>`(gr_circle (center ${originX+x} ${originY+y}) (end ${originX+x+1.6} ${originY+y})
    (stroke (width 0.15) (type default)) (fill none) (layer "Dwgs.User") (tstamp ${stamp(`mount/${i}`)}))`).join('\n')}
)\n`;
}

function table() {
  return '# BOM da carrier Q01\n\n'
    + 'Gerado de `circuit.mjs`. Designações de footprints são candidatas. Os módulos do carrinho se conectam em soquetes ou por chicotes.\n\n'
    + '| Ref. | Componente | Footprint candidato | Fechamento |\n|---|---|---|---|\n'
    + components.map(({ref,value,footprint,comment})=>`| ${ref} | ${value} | \`${footprint}\` | ${comment || '—'} |\n`).join('');
}

function netTable() {
  const nets = new Map();
  for (const comp of components) for (const [i,{net}] of comp.pins.entries()) {
    if (!net) continue;
    if (!nets.has(net)) nets.set(net,[]);
    nets.get(net).push(`${comp.ref}.${i+1}`);
  }
  return ['Rede;Pinos', ...[...nets.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([key,refs])=>`${key};${refs.join(' ')}`),''].join('\n');
}

function floorplanSvg() {
  const escape = (s)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="850" viewBox="0 0 1000 850">
  <title>Carrier Smart Garden Q01: reserva de área</title>
  <rect width="1000" height="850" fill="#f4f4eb"/>
  <g fill="#162f2a" font-family="Arial,sans-serif">
    <text x="70" y="66" font-size="37" font-weight="700">Smart Garden · Carrier Q01</text>
    <text x="70" y="100" font-size="21">Estudo de ocupação · 100 × 80 mm · 2 camadas</text>
  </g>
  <g transform="translate(130 144) scale(7.4)">
    <rect width="${dimensions.width}" height="${dimensions.height}" rx="1.6" fill="#144b3c"/>
    ${reserves.map(({name,x,y,w,h})=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.3" fill="#245d4d" stroke="#93b6a5" stroke-width=".23"/>
      <text x="${x+w/2}" y="${y+h/2+.8}" text-anchor="middle" font-size="2.45" fill="#fff" font-family="Arial,sans-serif">${escape(name)}</text>`).join('\n')}
    ${dimensions.holes.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.6" fill="#dddacb"/>`).join('\n')}
  </g>
  <text x="130" y="793" fill="#284a3e" font-size="20" font-family="Arial,sans-serif">Módulo de relés e circuito de potência no chicote externo.</text>
</svg>\n`;
}

function schematicSvg(selected=sheets) {
  const escape = (text)=>text.replaceAll('&','&amp;').replaceAll('<','&lt;');
  const coords = (points)=>points.map(([x,y])=>`${n(x)},${n(y)}`).join(' ');
  const line = (points,color='#216047',width=.13)=>`<polyline points="${coords(points)}" stroke="${color}" fill="none" stroke-width="${width}"/>`;
  const caption = (x,y,text,size=.78,anchor='start',color='#293b34',weight=400)=>
    `<text x="${n(x)}" y="${n(y)}" font-size="${size}" text-anchor="${anchor}" fill="${color}" font-weight="${weight}">${escape(text)}</text>`;
  function symbol(part) {
    const {x,y,ref,value,shape}=part;
    const marks = art(part).map(({points,rect,circle})=>{
      if (rect) return `<rect x="${rect[0]}" y="${rect[1]}" width="${rect[2]}" height="${rect[3]}" fill="#fff1c9" stroke="#29433a" stroke-width=".15"/>`;
      if (circle) return `<circle cx="${circle[0]}" cy="${circle[1]}" r="${circle[2]}" fill="none" stroke="#29433a" stroke-width=".15"/>`;
      return line(points,'#29433a',.15);
    });
    const tips=part.pins.map(({dx,dy,angle,name,number})=>{
      const delta={0:[1,0],90:[0,-1],180:[-1,0],270:[0,1]}[angle];
      const end=[dx+delta[0],dy+delta[1]];
      const text=shape==='box' ? caption(end[0]+delta[0]*.2,end[1]+.28,`${number} ${name}`,.64,angle===0?'start':'end') : '';
      return line([[dx,dy],end],'#29433a')+text;
    });
    const [tx,ty,align]=textPlacement(part);
    const displayed=part.shape==='bipolar'?'BC337':part.shape==='test'?'':ref==='J7'?'ADS1115':value;
    return `<g transform="translate(${x} ${y})">${marks.join('')}${tips.join('')}</g>`
      +caption(tx,ty,[ref,displayed].filter(Boolean).join('  '),.79,align||'middle','#243b35',600);
  }
  function panel(sheet) {
    const [x,y]=sheet.origin;
    const out=[`<rect x="${x}" y="${y-3}" width="106" height="78" rx="1.3" fill="#fffef8" stroke="#ccd5c8" stroke-width=".2"/>`,
      caption(x+2,y+1.3,sheet.title,1.9,'start','#18372c',700)];
    for (const note of sheet.notes) out.push(caption(...note.p,note.content,1.05,'start','#3e6156',700));
    for (const {a,b} of sheet.wires) out.push(line([a,b]));
    for (const part of sheet.parts) out.push(symbol(part));
    for (const [jx,jy] of sheet.junctions) out.push(`<circle cx="${jx}" cy="${jy}" r=".24" fill="#216047"/>`);
    for (const [a,b] of sheet.unconnected) out.push(line([[a-.24,b-.24],[a+.24,b+.24]],'#a04d43')+line([[a-.24,b+.24],[a+.24,b-.24]],'#a04d43'));
    for (const {net,p:[a,b],dir} of sheet.labels) {
      if (dir==='ground') {
        out.push(line([[a,b],[a,b+.62]]),line([[a-.66,b+.62],[a+.66,b+.62]]),
          line([[a-.42,b+.86],[a+.42,b+.86]]),line([[a-.19,b+1.10],[a+.19,b+1.10]]));
      } else out.push(caption(a+(dir==='left'?-.17:.16),b-.28,net,.79,dir==='left'?'end':'start','#216047',500));
    }
    return out.join('\n');
  }
  const single=selected.length===1;
  const [x,y]=single?[selected[0].origin[0]-2,selected[0].origin[1]-8]:[0,0];
  const [width,height]=single?[110,85]:[228,163];
  const headline=single?'Smart Garden · Carrier Q01':'Smart Garden · Esquemático da carrier Q01';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width*14}" height="${height*14}" viewBox="${x} ${y} ${width} ${height}">
  <title>${headline}</title>
  <rect x="${x}" y="${y}" width="${width}" height="${height}" fill="#edf0e8"/>
  <g font-family="Arial,sans-serif" stroke-linecap="round" stroke-linejoin="round">
    ${caption(x+6,y+4,headline,2.4,'start','#18372c',700)}
    ${selected.map(panel).join('\n')}
  </g>
</svg>\n`;
}

export function outputs() {
  return {
    [`${project}.kicad_pro`]: JSON.stringify({meta:{filename:`${project}.kicad_pro`,version:1}},null,2)+'\n',
    [`${project}.kicad_sch`]: schematic(),
    [`${project}.kicad_pcb`]: board(),
    'carrier.kicad_sym': `(kicad_symbol_lib (version 20231120) (generator "smart_garden")
  ${positions().map((part)=>librarySymbol(part,false)).join('\n')}
)\n`,
    'sym-lib-table': '(sym_lib_table (version 7) (lib (name "SG")(type "KiCad")(uri "${KIPRJMOD}/carrier.kicad_sym")(options "")(descr "Smart Garden Q01")))\n',
    'bom-carrier.md': table(),
    'netlist.txt': netTable(),
    'esquematico.svg': schematicSvg(),
    ...Object.fromEntries(sheets.map((sheet)=>[`esquema-${sheet.name}.svg`,schematicSvg([sheet])])),
    'ocupacao.svg': floorplanSvg(),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  for (const [name, contents] of Object.entries(outputs())) {
    const path = new URL(name, import.meta.url);
    if (check) {
      if (readFileSync(path,'utf8').replaceAll('\r\n','\n') !== contents) throw new Error(`Regenerar ${name}`);
    } else writeFileSync(path,contents,'utf8');
    console.log(name);
  }
}
