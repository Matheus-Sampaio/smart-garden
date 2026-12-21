# BOM preliminar

Gerado a partir de `bom.json`. “Selecionado” indica modelo ou especificação já escolhida e ainda a comprar. “Faltante” inclui itens a especificar e entregáveis a desenvolver. Quantidades de conjuntos abrangem seus componentes internos.

## Existente

| ID | Área | Qtd | Item | Referência | Cód. no print | Fechamento |
|---|---|---:|---|---|---|---|
| E01 | Eletrônica | 1 | Fonte DC estabilizada | 5 V, 3 A, disponível conforme inventário do usuário | — | Etiqueta, plugue, polaridade, proteção e ensaio dinâmico. |
| E02 | Eletrônica | 1 | Módulo de quatro relés | Songle SRD-05VDC-SL-C como relé unitário | — | Revisão do módulo, VCC/JD-VCC, nível ativo, contatos e bornes. |
| E03 | Eletrônica | 1 | Protoboard | Somente bancada, baixo sinal | — | Inspecionar contatos. |
| E29 | Eletrônica | 1 | Conjunto de jumpers | Bancada, apenas sinais e cargas leves | — | Conferir tipos de terminal, quantidade e continuidade. Usar chicote dimensionado para as bombas. |

## Selecionado

| ID | Área | Qtd | Item | Referência | Cód. no print | Fechamento |
|---|---|---:|---|---|---|---|
| E04 | Eletrônica | 1 | Controlador | ESP32-S3 DevKitC-1 N8R2, 8 MB flash, 2 MB PSRAM, USB-C | 10092 | Conferir marcação, pinagem e revisão reais. Headers acompanham para soldagem. |
| E05 | Eletrônica | 1 | Lux | BH1750FVI GY-30 | 06939 | VDD efetivo, ADDR, pull-ups e pinagem. |
| E06 | Eletrônica | 1 | Temperatura e UR | Breakout AHT10 | 08807 | Marcação, VDD efetivo, pull-ups e pinagem. Barramento dedicado. |
| E07 | Eletrônica | 3 | Bomba submersível | JT100 3–5 V, até 1,5 L/min e elevação máxima anunciada de 1 m | 08003 | Medir altura/vazão instalada, inrush, corrente e bocal da unidade. Bocal OD ~7,5 mm e fio de 15 cm anunciados. |
| E08 | Eletrônica | 3 | Sonda capacitiva de substrato | CS12-PRO 5 V encapsulada em resina | 10635 | Medir faixa de saída, impedância, cabo e dimensões. Proteção contra respingos declarada pelo vendedor, sem IP certificado. |
| E09 | Eletrônica | 1 | ADC I²C | Breakout ADS1115 a 3,3 V | 09548 | Variante, pinagem, ADDR, pull-ups e teste com referência. Soldar header fornecido. |
| E10 | Eletrônica | 2 | Boia horizontal | BH100, contato seco, furo anunciado 12 mm | 08629 | Confirmar montagem que deixe contato fechado em condição permissiva em cada tanque. Conferir vedação e envelope antes de furar. |
| E11 | Eletrônica | 1 | Sensor de vazamento | FD10/HW-038 analógico para bancada | 06732 | Fornecedor informa 10–30 °C. Qualificar temperatura, atuação com lâmina rasa, desconexão e corrosão para uso final. |
| E12 | Eletrônica | 1 | Entrada P4 | 2,1 × 5,5 mm, borne, compra condicional | 06114 | Confirmar plugue e polaridade da fonte. Exigir corrente nominal documentada para uso na alimentação principal. |
| E13 | Eletrônica | 1 | Kit eletrolítico | 10 × 470 µF, 16 V | 06331 | Série, capacitância, ESR, ripple e dimensões. |
| E14 | Eletrônica | 1 | Kit cerâmico | 100 nF 50 V código 104 | — | Dieletrico, tolerância e encapsulamento. |
| E15 | Eletrônica | 1 | Kit retificador | 1N4007 | — | Aprovar após ensaio ou selecionar supressor alternativo. |
| E16 | Eletrônica | 1 | Kit NPN | 5 × BC337 | 06276 | Montar se o módulo estiver caracterizado como active LOW. Verificar pinagem. |
| E17 | Eletrônica | 1 | Kit resistores | 1 kΩ, 1/4 W | — | Base dos drivers candidatos. |
| E18 | Eletrônica | 1 | Kit resistores | 10 × 10 kΩ, 1/4 W | 06252 | Polarização dos drivers e entradas conforme teste. |

## Faltante

| ID | Área | Qtd | Item | Referência | Cód. no print | Fechamento |
|---|---|---:|---|---|---|---|
| E19 | Eletrônica | 4 | Condicionamento analógico por canal | 2 × 18 kΩ, 1%, filtro e proteção | — | Confirmar fontes, sequência e tolerâncias no circuito Q01. |
| E20 | Eletrônica | 1 | Corte independente das bombas | K0 NO, temporizador, intertravamento e monitor de contato | — | Arquitetura, limites e peças após ensaio. |
| E21 | Eletrônica | 1 | RTC com bateria | DS3231, breakout a homologar | — | Endereço, alimentação, química e fluxo de sincronização. |
| E22 | Eletrônica | 1 | Chave high-side do detector | 5 V e OFF em reset | — | Corrente, tempo de estabilização e diagnóstico. |
| E23 | Eletrônica | 1 | Distribuição e proteção DC | Fusíveis, porta-fusíveis, proteção de inversão, chicotes e conectores | — | Bitolas, correntes, curva dos fusíveis, chaves mecânicas e alívio. |
| E24 | Eletrônica | 1 | Barra LED e fonte externa | Branca full spectrum, 30–50 W iniciais, DC preferencialmente 24 V | — | Escolher por geometria, espectro, cobertura, calor e inrush. |
| E25 | Eletrônica | 1 | Interface da luminária | Enable ou chave DC compatível | — | Pode reutilizar canal 4 mediante ensaios. |
| E26 | Eletrônica | 1 | Carrier e montagem | KiCad, headers, terminais e suportes | — | Footprints após medições, ERC e DRC no gate de PCB. |
| M01 | Mecânica | 3 | Vaso comercial idêntico | 5 L, com drenagem | — | Diâmetros, altura, furo, massa saturada. |
| M02 | Mecânica | 1 | Tanque limpo | ~5 L úteis, opaco, com tampa | — | Envelope, volume útil, bocal, boia, remoção. |
| M03 | Mecânica | 1 | Tanque de dreno | ~3 L úteis, opaco e ventilado | — | Envelope, volume de reserva acima da boia e retirada. |
| M04 | Mecânica | 1 | Calha e contenção secundária | Calha contínua removível + bacia comercial/termoformada contínua | — | Medir volume líquido, reforços, caimento e capturas. |
| M05 | Mecânica | 1 | Mangueiras e conexões | Três linhas e um dreno, vedações e abraçadeiras | — | Seções, curvatura, compatibilidade com água, diâmetros e desconexão. |
| M06 | Mecânica | 1 | Estrutura metálica e fixações | Perfis, travessas, batentes, fecho do ajuste, pés | — | Lista de corte e ferragens após carga e envelopes. |
| M07 | Mecânica | 1 | Peças impressas e insertos | PETG no acabamento e gabinetes; ASA onde exposição justificar | — | Cupom, desenho, orientação, fatiamento e massa de filamento na Fase 5. |
| M08 | Mecânica | 3 | Substratos e mudas | Manjericão, orégano e cebolinha | — | Receita/lote do substrato e calibração por vaso. |
| S01 | Supervisão | 1 | LXC Smart Garden | Mosquitto, FastAPI, SQLite, dashboard | — | Provisionar após confirmar rede, CTID, armazenamento e backup. |

## Opcional

| ID | Área | Qtd | Item | Referência | Cód. no print | Fechamento |
|---|---|---:|---|---|---|---|
| E27 | Eletrônica | 1 | NodeMCU ESP8266 | Estação remota futura | — | Fora da montagem V1. |
| E28 | Eletrônica | 1 | Segundo luxímetro, regulador lógico ou detector de vazamento alternativo | Escolher conforme resultados por função | — | Promover o item individual a obrigatório se o ensaio exigir. |
