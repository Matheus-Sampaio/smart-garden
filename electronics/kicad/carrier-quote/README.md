# Smart Garden · carrier Q01 para cotação

Esta revisão define o circuito lógico e um envelope de **100 × 80 mm**. O módulo de quatro relés e o chicote das bombas são externos. A alimentação da luminária é independente. O orçamento da PCB é para a placa nua, com montagem, módulos e chicotes orçados à parte.

## PCBWay

Compare primeiro o custo entregue no Brasil de **5 placas de 100 × 80 mm** e depois de **5 placas de 110 × 90 mm**, para conhecer o impacto de eventual folga adicional para conectores. O site calcula preço e frete conforme o destino e as opções. [Cotação padrão PCBWay](https://www.pcbway.com/orderonline.aspx)

| Campo | Valor inicial |
|---|---|
| Tipo | PCB padrão rígida, placa individual, um design |
| Quantidade | 5 |
| Dimensões | 100 × 80 mm |
| Camadas | 2 |
| Material e espessura | FR-4 padrão, 1,6 mm |
| Cobre externo | 1 oz |
| Máscara e serigrafia | Verde nos dois lados, serigrafia branca |
| Acabamento | HASL sem chumbo |
| Furo e roteamento | Via nominal candidata de 0,40 mm, trilha e espaçamento de sinal ≥0,25 mm, sem impedância controlada |
| Montagem | Cotar placa nua primeiro |

Use essas dimensões e opções no formulário de preço. A placa Q01 é um estudo de ocupação, com contorno e reservas mecânicas. A revisão liberada, com trilhas e furação, será usada para fabricação. [Capacidades da PCBWay](https://www.pcbway.com/capabilities.html)

![Ocupação projetada da carrier Q01](ocupacao.svg)

## Arquivos editáveis

| Arquivo | Uso |
|---|---|
| [Projeto KiCad](smart-garden-carrier-q01.kicad_pro) | Abra o projeto com esquema, placa e biblioteca na mesma pasta. |
| [Esquemático KiCad](smart-garden-carrier-q01.kicad_sch) | Alimentação, ESP32-S3, I²C, ADS1115, sondas e interface dos relés. |
| [Esquemático em SVG](esquematico.svg) · [PNG](esquematico.png) | Vista geral com fios e junções. |
| [Alimentação](esquema-alimentacao.png) · [Controle e I²C](esquema-controle.png) · [Entradas analógicas](esquema-analogico.png) · [Relés e boias](esquema-reles.png) | Vistas ampliadas por bloco. |
| [Placa KiCad](smart-garden-carrier-q01.kicad_pcb) | Contorno de orçamento e reservas. Os círculos das fixações estão na camada de desenho. |
| [BOM da carrier](bom-carrier.md) | Valores, referências e nomes candidatos de footprints. DNP indica peça prevista para eventual povoamento. |
| [Redes por pino](netlist.txt) | Tabela textual de conferência, da mesma fonte do esquemático. |
| [Fonte das conexões](circuit.mjs) | Altere aqui para regenerar o esquema e o BOM. Para continuar diretamente no KiCad, faça uma cópia de trabalho antes de regenerar. |

## Interconexão

```mermaid
flowchart LR
    Fonte[Fonte 5 V / 3 A] --> Dist[Derivação DC · retorno comum]
    Dist --> J1[J1 · fusível lógico e proteção contra inversão]
    J1 --> MCU[DevKit · 3V3, I2C e GPIO]
    J1 --> SW[Chaves 5 V com supervisão 3V3]
    SW --> S[Sondas e FD10]
    S --> ADC[4 divisores e ADS1115 a 3V3]
    ADC --> MCU
    MCU --> J12[J12 · drivers BC337]
    J12 --> REL[Módulo existente de 4 relés]
    MCU --> J15[J15 · interface externa de segurança]
    Dist --> Fuse[Proteções do chicote das bombas]
    Fuse --> K0[Corte comum K0 · NO]
    J15 --> K0
    K0 --> NO[COM/NO dos relés 1–3]
    NO --> Pump[Bombas com supressão local]
    REL -. controle .-> NO
```

- **J1 / JP1.** Q1 é o AO4405E, especificado para condução a `VGS = −4,5 V`. F1 de 1 A é candidato para o ramo lógico e bobinas. Validar curva, pico na energização e consumo real. Para programar por USB, abrir JP1 e remover a alimentação de campo. [AO4405E](https://www.aosmd.com/sites/default/files/res/datasheets/AO4405E.pdf) · [DevKitC-1](https://docs.espressif.com/projects/esp-idf/en/v5.2.1/esp32s3/hw-reference/esp32s3/user-guide-devkitc-1.html)
- **J4–J7.** GPIO8/9 atendem BH1750, ADS1115 e RTC. GPIO4/5 atendem o AHT10 em barramento exclusivo. Os pull-ups de 4,7 kΩ na carrier ficam DNP até verificar os dos breakouts. J7 tem ordem de pinos provisória para o ADS1115 do carrinho. [Aosong](https://www.aosong.com/userfiles/files/media/AHT10%E8%A7%84%E6%A0%BC%E4%B9%A6v1_0_181213.pdf#page=6) · [TI ADS1115](https://www.ti.com/lit/ds/symlink/ads1115.pdf)
- **J8–J11.** Divisores de 18 kΩ + 18 kΩ, 1%, e 100 nF. Com 5 V resultam 2,50 V. No pior canto estático com 5,50 V resultam 2,7775 V. TPS3808G33 supervisiona 3V3 e comanda o ramo de solo. O FD10 recebe 5 V com 3V3 válida e GPIO16 habilitado. QOD descarrega os ramos. Os BAT54S ficam DNP até medir transientes e eventual alimentação reversa. Validar as entradas do ADS1115 em energização e na perda abrupta de 3V3. [TPS3808](https://www.ti.com/lit/ds/symlink/tps3808.pdf) · [TPS22918](https://www.ti.com/lit/ds/symlink/tps22918.pdf) · [SN74LVC1G08](https://www.ti.com/lit/ds/symlink/sn74lvc1g08.pdf)
- **J12.** Ligar ao módulo de relés após confirmar entrada **ativa em LOW** e OFF quando em aberto. Cada BC337 drena corrente da entrada do módulo. Usar contatos COM/NO nas bombas. Conferir VCC/JD-VCC, jumper, corrente, ordem dos pinos e estado no boot. O quarto canal fica condicionado ao acionamento da luminária DC. [BC337](https://www.onsemi.com/pdf/datasheet/bc337-fsc-d.pdf)
- **J13–J15.** As boias fecham para GND quando permissivas. Cabo aberto gera nível alto e bloqueia. O circuito externo deve desligar K0 com qualquer boia aberta ou ao exceder o teto da dose, inclusive com solicitação travada. K0, seu driver, supressão e realimentação integram o estágio externo, a detalhar e testar.

### Interface J15

| Pino | Rede | Função |
|---:|---|---|
| 1 | GND | Referência dos sinais. |
| 2 | 3V3 | Referência de baixo consumo. Bobina de K0 com alimentação própria. |
| 3 | CLEAN_SW_N | LOW quando a água limpa permite dosar. |
| 4 | DRAIN_SW_N | LOW quando há espaço para drenar. |
| 5 | K0_REQ_OUT | Solicitação em HIGH, com pull-down na carrier. |
| 6 | PUMP_GATE_FB_N | Retorno em contato seco ou coletor/dreno aberto. LOW indica barramento energizado. |
| 7 | CHANNEL_DIAG_N | Retorno em contato seco ou coletor/dreno aberto. LOW indica diagnóstico permissivo confirmado. |

O estágio externo inicia em OFF, deve exigir rearme após comando baixo e precisa diagnosticar contatos soldados com bombas incapazes de partir durante a verificação. A lógica da dose exige retorno coerente do barramento e do diagnóstico antes de permitir operação em água. A implementação do estágio K0 e do diagnóstico permanece pendente.

## Compras e liberação

- **Bancada:** ESP32-S3, sensores, ADS1115, bombas e boias são os itens do carrinho para fechar as medições. Para o condicionamento, comprar **8 resistores de 18 kΩ, 1%** com terminais para protoboard. Essa escolha substitui a previsão anterior de dois valores. [Revisão do carrinho](../../bom/cart-review.md)
- **Após caracterização:** fecham-se fusíveis e K0, passagem de força, mangueiras, luminária e footprints dos módulos. Cotar os CIs SMD da carrier separadamente. As versões com terminais do carrinho continuam úteis para bancada.

Para comparar com montagem contratada, a Q01 tem **70 referências previstas para povoar**, contando conectores, e oito DNP. Os dez pontos de teste são pads na placa. Os módulos comerciais e seu encaixe são orçados à parte. O roteiro de bancada continua sendo o meio de conferir a necessidade de cada opção de povoamento.

```powershell
node electronics/kicad/carrier-quote/generate.mjs
node electronics/kicad/carrier-quote/generate.mjs --check
node --test electronics/kicad/carrier-quote/quote.test.mjs tools/phase1.test.mjs
```

O KiCad 10.0.8 abriu o esquema e reportou zero violações no ERC. As 44 redes da netlist extraída pelo KiCad coincidem com a fonte das conexões. Antes de fabricar, medir headers dos módulos, conferir footprints e chicotes, rotear, executar DRC da placa montável e exportar Gerbers e furação após aprovação. [Relatório](reports/checks.md)
