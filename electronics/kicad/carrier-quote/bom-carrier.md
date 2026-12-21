# BOM da carrier Q01

Gerado de `circuit.mjs`. Designações de footprints são candidatas. Os módulos do carrinho se conectam em soquetes ou por chicotes.

| Ref. | Componente | Footprint candidato | Fechamento |
|---|---|---|---|
| J1 | Entrada 5 V lógica | `TerminalBlock_Phoenix:TerminalBlock_Phoenix_MKDS-1,5-2-5.08_1x02_P5.08mm_Horizontal` | — |
| F1 | 1 A / 1206 candidato | `Fuse:Fuse_1206_3216Metric` | — |
| Q1 | AO4405E | `Package_SO:SOIC-8_3.9x4.9mm_P1.27mm` | MOSFET P com dreno na entrada e source no lado protegido |
| R1 | 100k | `Resistor_SMD:R_0805_2012Metric` | — |
| C1 | 470u / 16 V | `Capacitor_THT:CP_Radial_D8.0mm_P3.50mm` | — |
| C2 | 100n | `Capacitor_SMD:C_0805_2012Metric` | — |
| JP1 | Remover para programação USB | `Connector_PinHeader_2.54mm:PinHeader_1x02_P2.54mm_Vertical` | — |
| U1 | TPS3808G33DBV | `Package_TO_SOT_SMD:SOT-23-6` | Limiar 3,07 V nominal. CT aberto mantém o atraso fixo do componente. |
| R2 | 10k | `Resistor_SMD:R_0805_2012Metric` | — |
| R3 | 100k | `Resistor_SMD:R_0805_2012Metric` | — |
| C3 | 100n | `Capacitor_SMD:C_0805_2012Metric` | — |
| U2 | TPS22918DBV | `Package_TO_SOT_SMD:SOT-23-6` | — |
| R4 | 1k | `Resistor_SMD:R_0805_2012Metric` | — |
| C4 | 1u | `Capacitor_SMD:C_0805_2012Metric` | — |
| C5 | 100n | `Capacitor_SMD:C_0805_2012Metric` | — |
| U3 | SN74LVC1G08DBV | `Package_TO_SOT_SMD:SOT-23-5` | — |
| R5 | 100k | `Resistor_SMD:R_0805_2012Metric` | — |
| R6 | 100k | `Resistor_SMD:R_0805_2012Metric` | — |
| C6 | 100n | `Capacitor_SMD:C_0805_2012Metric` | — |
| U4 | TPS22918DBV | `Package_TO_SOT_SMD:SOT-23-6` | — |
| R7 | 1k | `Resistor_SMD:R_0805_2012Metric` | — |
| C7 | 1u | `Capacitor_SMD:C_0805_2012Metric` | — |
| C8 | 100n | `Capacitor_SMD:C_0805_2012Metric` | — |
| TP1 | 5V_PROT | `TestPoint:TestPoint_Pad_D1.5mm` | — |
| TP2 | 3V3 | `TestPoint:TestPoint_Pad_D1.5mm` | — |
| TP3 | GND | `TestPoint:TestPoint_Pad_D1.5mm` | — |
| TP4 | ANALOG_PG | `TestPoint:TestPoint_Pad_D1.5mm` | — |
| J2 | DevKit J1 · 22 pinos | `Connector_PinSocket_2.54mm:PinSocket_1x22_P2.54mm_Vertical` | — |
| J3 | DevKit J3 · 22 pinos | `Connector_PinSocket_2.54mm:PinSocket_1x22_P2.54mm_Vertical` | — |
| J4 | BH1750 · I2C principal | `Connector_JST:JST_XH_B4B-XH-A_1x04_P2.50mm_Vertical` | — |
| J5 | DS3231 · I2C principal | `Connector_JST:JST_XH_B4B-XH-A_1x04_P2.50mm_Vertical` | — |
| J6 | AHT10 · I2C exclusivo | `Connector_JST:JST_XH_B4B-XH-A_1x04_P2.50mm_Vertical` | — |
| J7 | Módulo ADS1115 · HDR 10 posições | `Connector_PinSocket_2.54mm:PinSocket_1x10_P2.54mm_Vertical` | Ordem de pinos candidata, conferir o módulo 09548 antes de liberar footprint. |
| R8 | 4.7k DNP | `Resistor_SMD:R_0805_2012Metric` | Montar se faltar pull-up adequado no barramento. |
| R9 | 4.7k DNP | `Resistor_SMD:R_0805_2012Metric` | — |
| R10 | 4.7k DNP | `Resistor_SMD:R_0805_2012Metric` | — |
| R11 | 4.7k DNP | `Resistor_SMD:R_0805_2012Metric` | — |
| C9 | 100n | `Capacitor_SMD:C_0805_2012Metric` | — |
| J8 | BASIL | `Connector_JST:JST_XH_B3B-XH-A_1x03_P2.50mm_Vertical` | — |
| R12 | 18k 1% | `Resistor_SMD:R_0805_2012Metric` | — |
| R13 | 18k 1% | `Resistor_SMD:R_0805_2012Metric` | — |
| C10 | 100n | `Capacitor_SMD:C_0805_2012Metric` | — |
| D1 | BAT54S DNP | `Package_TO_SOT_SMD:SOT-23` | Reserva para proteção, qualificar I-V, transientes e backfeed antes de povoar. |
| TP5 | ADC0 | `TestPoint:TestPoint_Pad_D1.5mm` | — |
| J9 | OREGANO | `Connector_JST:JST_XH_B3B-XH-A_1x03_P2.50mm_Vertical` | — |
| R14 | 18k 1% | `Resistor_SMD:R_0805_2012Metric` | — |
| R15 | 18k 1% | `Resistor_SMD:R_0805_2012Metric` | — |
| C11 | 100n | `Capacitor_SMD:C_0805_2012Metric` | — |
| D2 | BAT54S DNP | `Package_TO_SOT_SMD:SOT-23` | Reserva para proteção, qualificar I-V, transientes e backfeed antes de povoar. |
| TP6 | ADC1 | `TestPoint:TestPoint_Pad_D1.5mm` | — |
| J10 | SCALLION | `Connector_JST:JST_XH_B3B-XH-A_1x03_P2.50mm_Vertical` | — |
| R16 | 18k 1% | `Resistor_SMD:R_0805_2012Metric` | — |
| R17 | 18k 1% | `Resistor_SMD:R_0805_2012Metric` | — |
| C12 | 100n | `Capacitor_SMD:C_0805_2012Metric` | — |
| D3 | BAT54S DNP | `Package_TO_SOT_SMD:SOT-23` | Reserva para proteção, qualificar I-V, transientes e backfeed antes de povoar. |
| TP7 | ADC2 | `TestPoint:TestPoint_Pad_D1.5mm` | — |
| J11 | LEAK | `Connector_JST:JST_XH_B3B-XH-A_1x03_P2.50mm_Vertical` | — |
| R18 | 18k 1% | `Resistor_SMD:R_0805_2012Metric` | — |
| R19 | 18k 1% | `Resistor_SMD:R_0805_2012Metric` | — |
| C13 | 100n | `Capacitor_SMD:C_0805_2012Metric` | — |
| D4 | BAT54S DNP | `Package_TO_SOT_SMD:SOT-23` | Reserva para proteção, qualificar I-V, transientes e backfeed antes de povoar. |
| TP8 | ADC3 | `TestPoint:TestPoint_Pad_D1.5mm` | — |
| J12 | Relés · entrada active LOW | `Connector_JST:JST_XH_B6B-XH-A_1x06_P2.50mm_Vertical` | — |
| R20 | 1k | `Resistor_SMD:R_0805_2012Metric` | — |
| R21 | 10k | `Resistor_SMD:R_0805_2012Metric` | — |
| Q2 | BC337 · 1C/2B/3E | `Package_TO_SOT_THT:TO-92_Inline` | — |
| R22 | 1k | `Resistor_SMD:R_0805_2012Metric` | — |
| R23 | 10k | `Resistor_SMD:R_0805_2012Metric` | — |
| Q3 | BC337 · 1C/2B/3E | `Package_TO_SOT_THT:TO-92_Inline` | — |
| R24 | 1k | `Resistor_SMD:R_0805_2012Metric` | — |
| R25 | 10k | `Resistor_SMD:R_0805_2012Metric` | — |
| Q4 | BC337 · 1C/2B/3E | `Package_TO_SOT_THT:TO-92_Inline` | — |
| R26 | 1k | `Resistor_SMD:R_0805_2012Metric` | — |
| R27 | 10k | `Resistor_SMD:R_0805_2012Metric` | — |
| Q5 | BC337 · 1C/2B/3E | `Package_TO_SOT_THT:TO-92_Inline` | — |
| J13 | Boia limpa · fecha OK | `Connector_JST:JST_XH_B2B-XH-A_1x02_P2.50mm_Vertical` | — |
| J14 | Boia dreno · fecha OK | `Connector_JST:JST_XH_B2B-XH-A_1x02_P2.50mm_Vertical` | — |
| R28 | 4.7k | `Resistor_SMD:R_0805_2012Metric` | — |
| R29 | 4.7k | `Resistor_SMD:R_0805_2012Metric` | — |
| C14 | 100n | `Capacitor_SMD:C_0805_2012Metric` | — |
| C15 | 100n | `Capacitor_SMD:C_0805_2012Metric` | — |
| J15 | Módulo externo K0 · sinais 3V3 | `Connector_JST:JST_XH_B7B-XH-A_1x07_P2.50mm_Vertical` | — |
| R30 | 1k | `Resistor_SMD:R_0805_2012Metric` | — |
| R31 | 10k | `Resistor_SMD:R_0805_2012Metric` | — |
| R32 | 4.7k | `Resistor_SMD:R_0805_2012Metric` | — |
| R33 | 4.7k | `Resistor_SMD:R_0805_2012Metric` | — |
| TP9 | K0_REQ_OUT | `TestPoint:TestPoint_Pad_D1.5mm` | — |
| TP10 | PUMP_GATE_FB_N | `TestPoint:TestPoint_Pad_D1.5mm` | — |
