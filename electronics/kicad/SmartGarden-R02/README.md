# Smart Garden · carrier R02

Revisão elétrica e mecânica para avaliação antes da compra. Abra `SmartGarden-R02.kicad_pro` e, no editor de PCB, use **Realçar rede** sobre o pino desejado. As camadas F.Cu e B.Cu contêm cobre. O comando de exibição de zonas mostra o retorno GND. O projeto Q01 foi a base elétrica desta revisão. A numeração dos conectores acompanha a do projeto desenhado no editor até J8.

## Conexões da R02

[Mapa das trilhas de alimentação](alimentacao-e-conectores.png) · [Vista superior no KiCad](placa-vista-superior.png) · [Gabarito em escala natural](gabarito-1-1.svg) · [Lista de materiais da carrier](bom-carrier.csv)

O KiCad 10.0.8 reportou zero violações no ERC e no DRC, zero itens desconectados e zero divergências entre a PCB e o esquemático. Uma segunda conferência checou os pinos, a separação entre alimentações, os dois barramentos I²C e as quatro saídas. Execute `verificacao/conferir.py` com o Python do KiCad depois de atualizar os relatórios. [ERC](verificacao/erc.json) · [DRC e paridade](verificacao/drc.json)

J9–F1 usa trilha de 0,80 mm. No trecho entre F1 e Q5 há larguras locais de 0,25, 0,40 e 0,80 mm. O ramo lógico protegido usa 0,80 mm com saídas locais de 0,32 mm. O trilho de 3,3 V usa 0,40 e 0,25 mm. As bombas têm distribuição externa. A corrente nominal de 3 A da fonte não é uma especificação de corrente da carrier. A aceitação térmica e a queda de tensão dependem do consumo medido, incluindo as bobinas e a partida na fonte compartilhada.

Vista de cima, com J1 no alto à esquerda. Os números abaixo identificam ilhas da carrier. O cabo precisa casar função com função na outra extremidade. As cores e a ordem do conector do módulo comercial precisam ser verificadas antes de crimpar.

| Conector | Dispositivo | Função dos pinos, a partir de 1 |
|---|---|---|
| J1 | Manjericão, CS12-PRO | 5 V das sondas, GND, sinal bruto |
| J2 | Orégano, CS12-PRO | 5 V das sondas, GND, sinal bruto |
| J3 | Cebolinha, CS12-PRO | 5 V das sondas, GND, sinal bruto |
| J4 | Detecção de vazamento, FD10 | 5 V intermitente, GND, sinal bruto |
| J5 | ADS1115 | 3,3 V, GND, SCL, SDA, ADDR ligado a GND, ALRT livre, A0–A3 |
| J6 e J7 | Duas fileiras do mesmo ESP32-S3 | J6 recebe a fileira J1 do DevKit, J7 recebe a fileira J3. A antena fica para cima no desenho. USB fica para o recorte inferior. |
| J8 | Entrada do módulo de quatro relés | 5 V protegido, GND, IN1 manjericão, IN2 orégano, IN3 cebolinha, IN4 iluminação |
| J9 | Entrada da carrier, após derivação da fonte | **1 positivo 5 V, 2 negativo**. O jack P4 do carrinho liga por dois fios ao borne. |
| J10 | Luz BH1750 | 3,3 V, GND, SDA GPIO8, SCL GPIO9 |
| J11 | Relógio DS3231 previsto na arquitetura | 3,3 V, GND, SDA GPIO8, SCL GPIO9. Conferir módulo, bateria e pull-ups. |
| J12 | Temperatura e umidade, AHT10 | 3,3 V, GND, SDA GPIO4, SCL GPIO5 |
| J13 e J14 | Boias de água limpa e dreno, respectivamente | 1 entrada, 2 GND. Contato fechado em condição permissiva. |
| J15 | Interface de segurança externa | GND, 3,3 V de referência, boia limpa, boia dreno, solicitação de dose, retorno do corte, diagnóstico dos canais |

J1–J4 usam o corpo candidato JST XH de três vias em ângulo, passo 2,50 mm. A placa exige os plugues e terminais correspondentes, ou chicotes prontos. A entrada da sonda, o retorno GND e a alimentação são independentes por cabo. A corrente dos motores circula no chicote externo. O positivo das bombas passa pelo fusível do chicote, pelo corte K0 e pelos contatos COM/NO dos relés 1–3. Cada negativo retorna à distribuição da fonte. A luminária usa seu próprio driver e fonte DC. Confirmar a entrada de comando e a corrente de partida antes de usar o canal 4.

## Alimentação e montagem

O positivo entra em J9.1, passa por F1 e pelo MOSFET de proteção Q5. Desse barramento partem JP1 para o DevKit, J8.1 para o módulo de relés e U2/U4 para as sondas. O regulador do DevKit fornece 3,3 V a J5, J10, J11 e J12. Os pads TP1, TP2 e TP3 permitem medir 5 V protegido, 3,3 V e GND, respectivamente. A seleção física de alimentação do DevKit deve impedir uso simultâneo de alimentação externa e USB. Desenergizar o campo e abrir JP1 antes de conectar o USB. [Guia Espressif](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32s3/esp32-s3-devkitc-1/user_guide_v1.1.html)

A PCB nua exige soldar componentes SMD, soquetes, borne e conectores. Os capacitores cerâmicos com pernas e resistores axiais do carrinho servem para bancada. Os passivos previstos na carrier usam principalmente encapsulamento 0805. Os BJTs usam TO-92 com terminais afastados. Conferir o coletor, a base e o emissor dos componentes recebidos. Os oito componentes marcados DNP dependem das medidas em bancada. Pontos de teste são ilhas de cobre.

## Registro para liberar o primeiro protótipo

| Verificação | Evidência e aprovação |
|---|---|
| Escala e encaixe | Imprimir o gabarito SVG a 100%, conferir a largura externa de 120 mm com régua e sobrepor as peças. Registrar número de pinos, distância entre fileiras, passo, pinagem, lados da antena/USB, alcance do cabo USB, orientação e avanço do ADS1115 sobre a placa. A distância candidata entre J6 e J7 é 25,40 mm. |
| Acesso no gabinete | Registrar a entrada lateral dos quatro cabos, espaço para puxar o plugue pela carcaça, folga dos espaçadores M3, tampa, raio de dobra, acesso à chave de fenda e separação da região molhada. Medir espaço livre da antena com os módulos e gabinete montados. |
| Qualificação da interface | Medir o sinal máximo de cada CS12-PRO e FD10 em bancada. Verificar com osciloscópio as quatro entradas do ADS1115 no ligar, desligar e remover 3,3 V. Atender à faixa operacional do ADC durante uso e aos limites de tensão/corrente durante transições. Confirmar pull-ups dos barramentos em 3,3 V e pinagem real dos breakouts. [TI ADS1115](https://www.ti.com/lit/ds/symlink/ads1115.pdf) |
| Relés e fonte | Medir corrente e polaridade de cada IN, retorno ao estado OFF com entrada aberta e após reset, função de VCC/JD-VCC, corrente das bobinas e partida de cada bomba sob a altura de trabalho. Medir tensão no DevKit e no módulo durante bombeamento com Wi-Fi ativo. Dimensionar F1, proteção de cada ramo, bitola e supressão com esses resultados. |
| Proteção hidráulica | Finalizar o circuito externo de K0. Em ensaio supervisionado com carga de teste, simular contato colado, comando contínuo, boia aberta, cabo aberto e vazamento. Exigir corte independente da bomba, tempo máximo medido, bloqueio e rearme conforme o projeto. Confirmar ausência de sifão e capacidade de contenção. |
| Liberação dos arquivos | Incorporar correções de bancada, executar ERC e DRC com paridade, comparar a netlist e conferir polaridades, pinagem e envelopes na impressão 1:1. Revisar Gerbers e furação após essas verificações. |
| Primeiro exemplar | Com a placa desligada, medir continuidade e ausência de curto franco entre os trilhos. Energizar com fonte de bancada limitada em corrente e cargas desligadas. Medir TP1 e depois TP2 com DevKit, validar saídas OFF em boot e reset, testar um sensor e uma carga por vez. Programar o firmware e calibrar cada vaso/bomba antes da operação em água. |

O contorno candidato é de 120 × 85 mm para dar passagem aos cabos e acesso de manutenção. Confirmar a nova dimensão no gabinete e na cotação. A montagem e o desempenho físico permanecem por verificar.
