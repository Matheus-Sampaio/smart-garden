import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
export const read = (name) => readFileSync(new URL(name, root), 'utf8');
export const readJson = (name) => JSON.parse(read(name));
const number = (value) => Number(value.toFixed(2));
const scadValue = (value) => value === null ? 'undef' : JSON.stringify(value);
const capitalized = (name) => name[0].toUpperCase() + name.slice(1);

function scad({ design, measured }) {
  const variables = {
    ...design,
    ...Object.fromEntries(Object.entries(measured).map(([key, value]) => [`measured${capitalized(key)}`, value])),
  };
  return '// Gerado por tools/generate.mjs a partir de dimensions.json.\n'
    + Object.entries(variables).map(([key, value]) => `${key} = ${scadValue(value)};\n`).join('');
}

function bomMarkdown(items) {
  const sections = ['Existente', 'Selecionado', 'Faltante', 'Opcional'];
  return '# BOM preliminar\n\n'
    + 'Gerado a partir de `bom.json`. “Selecionado” indica modelo ou especificação já escolhida e ainda a comprar. “Faltante” inclui itens a especificar e entregáveis a desenvolver. '
    + 'Quantidades de conjuntos abrangem seus componentes internos.\n\n'
    + sections.map((status) => {
      const rows = items.filter((item) => item.status === status).map(
        ({ id, area, qtd, item, referencia, cartCode, fechamento }) => `| ${id} | ${area} | ${qtd} | ${item} | ${referencia} | ${cartCode ?? '—'} | ${fechamento} |`,
      );
      return [`## ${status}`, '', '| ID | Área | Qtd | Item | Referência | Cód. no print | Fechamento |',
        '|---|---|---:|---|---|---|---|', ...rows, ''].join('\n');
    }).join('\n');
}

function conceptSvg({ design: d }) {
  const xml = [];
  const add = (value) => xml.push(value);
  const project = ([x, y, z]) => [number(180 + x * 0.7 + y * 0.38), number(689 + x * 0.12 - y * 0.32 - z * 0.58)];
  const polygon = (points, fill, extra = '') => add(`<polygon points="${points.map(project).join(' ')}" fill="${fill}" ${extra}/>`);
  function cuboid(x, y, z, w, depth, h, colors, radius = 0) {
    const r = Math.min(radius, w / 4, depth / 4);
    const top = [[x+r,y,z+h],[x+w-r,y,z+h],[x+w,y+r,z+h],[x+w,y+depth-r,z+h],
      [x+w-r,y+depth,z+h],[x+r,y+depth,z+h],[x,y+depth-r,z+h],[x,y+r,z+h]];
    polygon(top, colors[0]);
    polygon([[x+w,y+r,z+h],[x+w,y+depth-r,z+h],[x+w,y+depth-r,z],[x+w,y+r,z]], colors[1]);
    polygon([[x+r,y,z+h],[x+w-r,y,z+h],[x+w-r,y,z],[x+r,y,z]], colors[2]);
    if (r) {
      polygon([[x+r,y,z+h],[x,y+r,z+h],[x,y+r,z],[x+r,y,z]], colors[2]);
      polygon([[x+w-r,y,z+h],[x+w,y+r,z+h],[x+w,y+r,z],[x+w-r,y,z]], colors[1]);
    }
  }

  function plant(center, index) {
    const rim = project([center, d.potCenterY, d.baseHeight+d.potReserveHeight]);
    const base = project([center, d.potCenterY, d.baseHeight]);
    const width = d.potReserveTopDiameter * 0.405;
    const baseWidth = d.potReserveBottomDiameter * 0.405;
    add(`<path d="M${rim[0]-width} ${rim[1]} L${base[0]-baseWidth} ${base[1]} Q${base[0]} ${base[1]+35} ${base[0]+baseWidth} ${base[1]} L${rim[0]+width} ${rim[1]}Z" fill="url(#pot)"/>`);
    add(`<ellipse cx="${rim[0]}" cy="${rim[1]}" rx="${width}" ry="27" fill="#f8f6ed"/><ellipse cx="${rim[0]}" cy="${rim[1]}" rx="${width-6}" ry="21" fill="#3d3327"/>`);
    const patterns = [
      [[-69,-67],[-46,-90],[-22,-116],[-1,-131],[16,-118],[43,-99],[63,-71],[-49,-38],[53,-42],[19,-61],[-4,-84]],
      [[-60,-45],[-39,-69],[-15,-85],[9,-77],[35,-82],[47,-60],[56,-31],[-32,-29],[-64,-27],[20,-48]],
      [[-47,-103],[-34,-124],[-23,-143],[-12,-103],[0,-150],[10,-122],[21,-151],[29,-106],[46,-120],[56,-81],[-63,-80]],
    ];
    const palette = [['#285940','#48834f','#65965b','#386f48'], ['#365a43','#54795b','#759368','#68865b'], ['#285743','#3f7359','#638965','#50815a']];
    for (const [i, [dx, dy]] of patterns[index].entries()) {
      const [x, y] = [rim[0]+dx, rim[1]+dy];
      const color = palette[index][i % 4];
      if (index === 2) {
        add(`<path d="M${rim[0]+dx/4} ${rim[1]+9} Q${rim[0]+dx/2} ${y+49} ${x} ${y} Q${x+12} ${y+42} ${rim[0]+dx/4+7} ${rim[1]+10}Z" fill="${color}"/>`);
      } else {
        add(`<path d="M${rim[0]+dx/6} ${rim[1]+6} Q${rim[0]+dx/4} ${y+25} ${x} ${y}" fill="none" stroke="#3c6649" stroke-width="2"/>`);
        const rx = index === 0 ? 20 : 12;
        const ry = index === 0 ? 31 : 16;
        add(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${dx/1.4} ${x} ${y})" fill="${color}"/>`);
      }
    }
  }

  add(`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="875" viewBox="0 0 1280 875" role="img" aria-labelledby="title desc">
<title id="title">Smart Garden V1.0 · conceito industrial</title>
<desc id="desc">Três vasos sobre uma base modular clara, com barra de luz e colunas traseiras. À direita, elevação técnica de serviço com reservatórios, eletrônica e contenção.</desc>
<defs>
  <linearGradient id="bg" x2="0" y2="1"><stop stop-color="#f3f4ec"/><stop offset="1" stop-color="#e3e8da"/></linearGradient>
  <linearGradient id="front" x2="0" y2="1"><stop stop-color="#f1efe6"/><stop offset="1" stop-color="#d2d4c4"/></linearGradient>
  <linearGradient id="pot"><stop stop-color="#e8e8da"/><stop offset=".5" stop-color="#f7f5ed"/><stop offset="1" stop-color="#c2ccba"/></linearGradient>
  <filter id="shadow"><feGaussianBlur stdDeviation="17"/></filter>
  <marker id="arrow" markerWidth="7" markerHeight="7" refX="3.5" refY="3.5" orient="auto-start-reverse"><path d="M0,0 L7,3.5 L0,7 z" fill="#64736a"/></marker>
</defs>
<rect width="1280" height="875" fill="url(#bg)"/>
<rect x="44" y="164" width="856" height="670" rx="26" fill="#eef0e7"/>
<rect x="923" y="164" width="313" height="670" rx="26" fill="#f8f8f0"/>
<g font-family="Arial, sans-serif" fill="#263d34">
<text x="56" y="65" font-size="19" letter-spacing="2">SMART GARDEN V1.0</text>
<text x="52" y="124" font-size="53" font-weight="700">Horta de bancada</text>
<text x="945" y="107" font-size="20" fill="#4d6458">Conceito industrial · Fase 1</text>
</g>
<g transform="translate(45 100) scale(.88)">
<ellipse cx="506" cy="733" rx="352" ry="47" fill="#839483" opacity=".44" filter="url(#shadow)"/>`);

  const metal = ['#53675b', '#283d34', '#40554b'];
  const black = ['#4b6355', '#263e33', '#354e41'];
  for (const left of [d.rearPostInset, d.width - d.rearPostInset - d.profileReserve]) {
    cuboid(left, d.rearPostY, 38, d.profileReserve, d.profileReserve, d.maxHeight-38, metal, 4);
    cuboid(left, d.potCenterY, d.shownHeight-d.lampReserveHeight, d.profileReserve, 140, 16, metal, 3);
  }
  for (const left of [25, d.width-64]) {
    cuboid(left, 28, 0, 39, 27, 30, black, 4);
  }
  cuboid(0, 0, 21, d.width, d.depth, d.baseHeight-21, ['#8b9e87', '#b9c6b5', '#d6dccd'], 19);
  const panelWidth = (d.width - 2*d.panelMargin - (d.facePanels-1)*d.panelGap) / d.facePanels;
  for (let i = 0; i < d.facePanels; i++) {
    const x = d.panelMargin+i*(panelWidth+d.panelGap);
    cuboid(x, -3, 41, panelWidth, 7, d.panelHeight, ['#fcfaf0','#a9b4a0','url(#front)'], 5);
    polygon([[x+panelWidth/2-25,-4,188],[x+panelWidth/2+25,-4,188],
      [x+panelWidth/2+25,-4,183],[x+panelWidth/2-25,-4,183]], '#aab6a2');
  }

  for (const [index, x] of d.potCenters.entries()) plant(x, index);
  cuboid(d.rearPostInset+4, d.potCenterY-d.lampReserveDepth/2+7, d.shownHeight-d.lampReserveHeight-3,
    d.width-2*d.rearPostInset-8, d.lampReserveDepth-12, 4, ['#fff8c8','#e9e1a0','#f5edb2'], 8);
  cuboid(d.rearPostInset, d.potCenterY-d.lampReserveDepth/2, d.shownHeight-d.lampReserveHeight,
    d.width-2*d.rearPostInset, d.lampReserveDepth, d.lampReserveHeight, black, 11);
  add('</g>');

  const miniX = 961;
  const miniY = 513;
  const miniWidth = 232;
  const miniScale = miniWidth / d.width;
  const miniBase = d.baseHeight * miniScale;
  const mini = (x, z) => [miniX + x * miniScale, miniY - z * miniScale];
  function miniRect(x, z, width, height, fill) {
    const [left, top] = mini(x, z+height);
    add(`<rect x="${left}" y="${top}" width="${width*miniScale}" height="${height*miniScale}" rx="3" fill="${fill}"/>`);
  }
  add(`<g font-family="Arial, sans-serif" fill="#263d34">
<text x="950" y="209" font-size="23" font-weight="700">Vista de serviço</text>
<text x="950" y="235" font-size="15" fill="#566a5d">Elevação com frente aberta</text>`);
  miniRect(0, 10, d.width, d.baseHeight, '#dce3d5');
  miniRect(d.rearPostInset, d.baseHeight, d.profileReserve, d.maxHeight-d.baseHeight, '#9baea0');
  miniRect(d.width-d.rearPostInset-d.profileReserve, d.baseHeight, d.profileReserve, d.maxHeight-d.baseHeight, '#9baea0');
  miniRect(0, d.minHeight-10, d.width, 3, '#98ac9e');
  miniRect(0, d.maxHeight-4, d.width, 3, '#98ac9e');
  miniRect(d.rearPostInset, d.shownHeight-d.lampReserveHeight, d.width-2*d.rearPostInset, d.lampReserveHeight, '#324e41');
  for (const x of d.potCenters) miniRect(x-d.potReserveTopDiameter/2, d.baseHeight, d.potReserveTopDiameter, d.potReserveHeight, '#c5d1bb');
  for (const [bay, color] of [[d.cleanBay,'#4b889b'],[d.drainBay,'#9b854e'],[d.dryBay,'#556c5f']]) miniRect(bay[0], bay[2], bay[3], bay[5], color);
  miniRect(d.trayX, d.trayZ, d.trayInner[0]+2*d.trayWall, d.trayInner[2], '#a1bcbb');
  add(`<line x1="${miniX}" y1="546" x2="${miniX+miniWidth}" y2="546" stroke="#64736a" marker-start="url(#arrow)" marker-end="url(#arrow)"/>
<text x="${miniX+miniWidth/2}" y="569" text-anchor="middle" font-size="15">${d.width} × ${d.depth} mm de base</text>
<text x="950" y="603" font-size="15">Barra ajustável: ${d.minHeight}–${d.maxHeight} mm</text>`);
  for (const [index, [fill, label]] of [
    ['#4b889b', `Água limpa · ~${d.tankNominalL[0]} L`], ['#9b854e', `Drenagem · ~${d.tankNominalL[1]} L`],
    ['#556c5f', 'Gabinete seco'], ['#a1bcbb', 'Contenção secundária'],
  ].entries()) {
    const y = 646 + 34 * index;
    add(`<rect x="950" y="${y-13}" width="17" height="17" rx="4" fill="${fill}"/><text x="978" y="${y}" font-size="16">${label}</text>`);
  }
  add(`<text x="72" y="804" font-size="17" fill="#425a4d">Manjericão basilicão · Orégano · Cebolinha</text>
<text x="950" y="801" font-size="13" fill="#566a5d">Reservas dimensionais preliminares</text></g></svg>`);
  return xml.join('\n') + '\n';
}

export function outputs() {
  const dimensions = readJson('mechanical/parametric/dimensions.json');
  return {
    'mechanical/parametric/dimensions.generated.scad': scad(dimensions),
    'mechanical/renders/concept.svg': conceptSvg(dimensions),
    'electronics/bom/bom.md': bomMarkdown(readJson('electronics/bom/bom.json')),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [name, contents] of Object.entries(outputs())) {
    writeFileSync(new URL(name, root), contents, 'utf8');
    console.log(name);
  }
}
