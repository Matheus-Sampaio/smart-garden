# Smart Garden V1.0

Horta residencial de três vasos de 5 L para manjericão basilicão, orégano e cebolinha, com prioridade agronômica para o manjericão. O desenvolvimento ocorre em fases. Esta revisão, **Fase 1 · r0.1 · 1 de dezembro de 2026**, estabelece a arquitetura e os ensaios que antecedem a liberação para fabricação.

O ESP32-S3 executará a irrigação e a iluminação localmente. Um novo contêiner LXC no Proxmox hospedará o dashboard, o histórico e o broker MQTT. O OpenClaw receberá eventos como `WATER_LOW` para avisar o usuário.

## Placa atual no KiCad

A revisão **R03** mede 100 × 100 mm e usa componentes com terminais para solda manual. Tem duas faces de cobre e quatro conectores de sensores alinhados na lateral esquerda. O ERC e o DRC passaram com zero violações reportadas, zero ligações abertas e zero divergências entre placa e esquema. O pacote destina-se à cotação. A liberação de fabricação depende dos encaixes e ensaios de bancada. [Projeto KiCad](electronics/kicad/SmartGarden-R03/SmartGarden-R03.kicad_pro) · [Guia da R03](electronics/kicad/SmartGarden-R03/README.md) · [ZIP para cotação](manufacturing/SmartGarden-R03-cotacao/SmartGarden-R03-COTACAO-Gerbers-e-furacao.zip)

## Arquivos da Fase 1

| Entregável | Arquivo |
|---|---|
| Requisitos e rastreabilidade | [Matriz de requisitos](requirements/traceability.json) |
| Arquitetura funcional, física e lógica | [Arquitetura](system_architecture/architecture.md) |
| Revisão elétrica e interfaces | [Eletrônica](electronics/schematics/electrical-review.md) · [Pinagem preliminar](electronics/schematics/pinout.json) · [Documentação primária](electronics/datasheets/sources.md) · [Carrier KiCad e cotação](electronics/kicad/carrier-quote/README.md) |
| Materiais e compras | [Registro do BOM](electronics/bom/bom.json) · [BOM para leitura](electronics/bom/bom.md) · [Conferência do carrinho](electronics/bom/cart-review.md) |
| Conceito industrial | [Conceito mecânico](mechanical/drawings/concept.md) · [Visual](mechanical/renders/concept.png) · [Arte vetorial](mechanical/renders/concept.svg) · [Montagem OpenSCAD](mechanical/parametric/assembly.scad) · [Parâmetros](mechanical/parametric/dimensions.json) |
| Supervisão | [Arquitetura do LXC e do OpenClaw](supervision/deployment-design.md) · [Contrato MQTT](supervision/mqtt-contract.json) |
| Riscos, integração e critérios | [FMEA](verification/fmea.md) · [Plano de verificação](verification/plan.md) |
| Decisões e dados de bancada | [Registro de engenharia](documentation/decisions.md) · [Ficha de medições](documentation/measurements.md) |

## Reprodução

Com Node.js 24 e Rust via rustup, na raiz:

```powershell
node tools/generate.mjs
node tools/verify.mjs
```

O gerador Node atualiza o OpenSCAD e o SVG. Para gerar o BOM em Markdown a partir do JSON, use Bash ou PowerShell 7.4+:

```text
cargo run --locked -- render electronics/bom/bom.json > bom.generated.md
```

Depois de conferir o arquivo gerado, use-o para atualizar `electronics/bom/bom.md`. O comando `check` retorna erro se o Markdown divergir da fonte. A [rotina de verificação](.cursor/skills/verify-smart-garden/SKILL.md) exercita o executável e registra evidências. Os ensaios de bancada estão no [plano de verificação](verification/plan.md).

O [árbitro de irrigação](crates/irrigation/) é um núcleo Rust `no_std` que pode ser testado no PC. A [verificação de conformidade](verification/formal/README.md) compara as transições da implementação com o modelo TLA+.

A camada de persistência grava o débito antes de liberar a partida e mantém as saídas desligadas quando a gravação falha. Após uma nova inicialização, o controlador exige leituras seguras e reconhecimento, mesmo se o diário anterior indicar que estava destravado. O [simulador de reinício](.cursor/skills/verify-smart-garden/features/reboot.md) permite observar esse comportamento com um diário local.

O [firmware ESP32-S3](firmware/esp32s3/README.md) liga o árbitro ao NVS e aos GPIOs da R03 para o [plano de ensaios em bancada](verification/esp32s3-bench.md) com cargas fictícias.

Abra `mechanical/parametric/assembly.scad` no OpenSCAD. Os modos `assembly`, `exploded` e `section` servem à revisão de embalagem. Em `dimensions.json`, valores `null` identificam dimensões comerciais pendentes. As reservas de espaço ilustradas são parâmetros de projeto. O modelo e os cálculos desta fase têm uso conceitual. Fabricação depende dos gates em [Plano de verificação](verification/plan.md).

A imagem PNG é uma exportação de `concept.svg`. Para atualizá-la, exportar o SVG a 1280 × 875 px após regenerar os arquivos derivados.
