# BOM da versão econômica com ESP8266

Revisão de compras de 11 de dezembro de 2026. Base para três vasos com três sensores e três bombas, reaproveitando NodeMCU ESP8266, DHT22, módulo de quatro relés, fonte de 5 V / 3 A, protoboard e jumpers informados pelo usuário. As aquisições anteriores continuam sem confirmação. [BOM editável em CSV](esp8266-economico.csv)

A montagem prevista usa módulos comerciais e placa perfurada soldada. O controle local executará doses temporizadas, intervalo de absorção, limites por vaso e acionamento de uma bomba por vez. O dashboard em contêiner e os avisos do OpenClaw ficam ligados por MQTT. O funcionamento local deve continuar durante perda da rede.

## Itens existentes

| Item | Quantidade | Conferência necessária |
|---|---:|---|
| NodeMCU ESP8266 | 1 | Modelo, regulador, pinagem e fileiras reais |
| DHT22 | 1 | Sensor avulso ou módulo com resistor instalado |
| Módulo de quatro relés | 1 | Alimentação de bobinas e entradas, nível ativo e estado com entrada aberta |
| Fonte 5 V / 3 A | 1 | Plugue, polaridade e queda de tensão na partida |
| Protoboard e jumpers | 1 conjunto | Estado e quantidade disponíveis |

## Compra de eletrônica para os três vasos

| Item | Quantidade utilizada | Compra prática | Função |
|---|---:|---|---|
| Sonda capacitiva de solo encapsulada, CS12-PRO 5 V analógico ou equivalente qualificado | 3 | 3 unidades | Uma por vaso, com referências de calibração próprias |
| Bomba submersível JT100 3–5 V DC ou equivalente qualificado | 3 | 3 unidades | Uma linha independente por vaso |
| Módulo ADS1115 montado, com quatro canais e headers | 1 | 1 unidade | Converte os três sinais analógicos e comunica por I²C |
| Resistores 18 kΩ, 1%, ¼ W, axiais | 6 | Kit de 10 | Três divisores com dois resistores iguais |
| BC337 TO-92 | 3, condicionados à interface dos relés | Kit de 5 | Comando por coletor aberto das entradas ativas em nível baixo |
| Resistores 1 kΩ, ¼ W, axiais | 3 | Kit de 10 | Bases dos BC337 |
| Resistores 10 kΩ, ¼ W, axiais | 3 | Kit de 10 | Polarização base–emissor dos BC337 |
| Resistores 4,7 kΩ, ¼ W, axiais | Até 3 | Kit de 10 | Um pull-up do DHT22 se ausente e reserva de dois para I²C conforme os módulos |
| Diodos 1N5819, DO-41, 40 V / 1 A | 3 | Kit de 5 ou 10 | Supressão junto aos motores, sujeita à corrente medida |
| Capacitores cerâmicos 100 nF / 50 V, com pernas, preferencialmente X7R | 9 | Kit de 10 | Três filtros ADC, três supressores junto aos motores e três desacoplamentos |
| Capacitores eletrolíticos 470 µF / 16 V ou superior | 2 | Duas unidades ou kit | Reserva local de energia dos ramos lógico e de motores |
| Porta-fusível comercial com fios | 1 | Uma unidade | Proteção da entrada DC |
| Fusível compatível com o suporte | 1 | Calibre a fechar após medir | Proteção compatível com os fios, a partida e a fonte |
| Adaptador do plugue real da fonte para borne | Até 1 | Conferir a fonte antes | Ligação à distribuição DC |

A sonda encapsulada e a JT100 mantêm os candidatos já pesquisados. O anúncio da sonda informa alimentação de 5 V e saída analógica. A bomba anuncia elevação máxima de 1 m, condição que precisa ser considerada ao definir a posição dos vasos. Meça a vazão na altura real. [Sonda candidata](https://www.usinainfo.com.br/sensor-de-solo/sensor-de-umidade-de-solo-capacitivo-5v-encapsulado-em-resina-jumper-9397.html) · [Bomba candidata](https://www.usinainfo.com.br/bombinha-de-agua-e-ar/mini-bomba-de-agua-submersa-3v-5v-jt100-15lmin-4927.html)

O ADS1115 será alimentado em 3,3 V. Os divisores de 18 kΩ + 18 kΩ reduzem nominalmente 5 V para 2,5 V. Sua utilização depende de medir a saída real da sonda, incluindo transições ao energizar e desligar. A seleção de ganho do ADC deve abranger essa tensão. Os pull-ups I²C precisam terminar em 3,3 V. O módulo escolhido deve oferecer acesso a A0, A1 e A2. [Texas Instruments ADS1115](https://www.ti.com/lit/ds/symlink/ads1115.pdf)

O DHT22 utiliza sinal digital com pull-up para 3,3 V. O resistor pode estar instalado no módulo recebido. [ESPHome DHT](https://esphome.io/components/sensor/dht/)

O circuito com BC337 considera entradas de relé ativas em nível baixo e corrente de entrada compatível. Conferir a pinagem do fabricante de cada transistor e caracterizar o módulo existente antes da soldagem. Se o módulo tiver outra interface, revisar essa linha do BOM. Usar três contatos COM/NO. A fonte alimenta as bombas pela distribuição externa, com negativos comuns e ramos separados para sinais e potência.

O 1N5819 é um candidato axial de 1 A para supressão. Medir a corrente do motor no instante de desligamento e verificar o regime repetitivo antes de aprovar. O cátodo, marcado por faixa, fica no positivo do motor. [Vishay 1N5819](https://www.vishay.com/docs/88525/1n5817.pdf)

## Montagem e hidráulica

| Item | Reserva de compra | Observação |
|---|---|---|
| Placa perfurada com ilhas, passo 2,54 mm | 1, cerca de 100 × 150 mm | Conferir a disposição dos módulos antes de comprar |
| Bornes de distribuição e ligação | 1 conjunto | Pelo menos oito pontos para alimentação e seis para as três bombas. Contar os bornes já presentes nos relés |
| Fio flexível de cobre 0,5 mm² | 4 m provisórios | Alimentação e bombas em percursos curtos, com queda de tensão a conferir |
| Fio de sinal 24–26 AWG | 4 m provisórios | Sensores e controle, mantendo o I²C curto no gabinete |
| Soquetes e barras de pinos de 2,54 mm | Conforme módulos | Conferir número de pinos e afastamento das fileiras do NodeMCU |
| Solda, termorretrátil e abraçadeiras | Conforme disponibilidade | Conferir também ferro de solda, multímetro e cabo USB de dados |
| Mangueira apropriada para água | 3 m provisórios | Três linhas. Diâmetro interno depende do bocal medido |
| Fixadores das mangueiras | 6, ou kit de 10 | Três junto às bombas e três junto aos vasos |
| Reservatório limpo opaco com tampa | 1, cerca de 5 L | Reaproveitar recipiente comercial adequado se disponível |
| Vasos com drenagem | 3, cerca de 5 L | Substratos e mudas conforme o plano de cultivo |
| Bandeja contínua e recipiente de drenagem | 1 conjunto, recipiente de cerca de 3 L | Acesso para esvaziamento e limpeza |
| Contenção secundária contínua | 1 | Dimensionar considerando a água que pode escapar dos reservatórios e vasos |

As metragens de fios e mangueiras são reservas provisórias para três vasos próximos. As dimensões dos recipientes e do local de instalação ainda precisam ser medidas. Posicionar as saídas acima do nível máximo do tanque, com descarga livre acima do substrato, e testar ausência de sifonamento com a energia cortada. Evitar emendas de mangueira e de cabo sobre a eletrônica. Fazer a distribuição de corrente das bombas por fios e bornes dimensionados.

## Complementos para operação autônoma

| Item | Quantidade | Situação |
|---|---:|---|
| Boia de nível mínimo do tanque limpo | 1 | Recomendada antes de deixar irrigação sem supervisão |
| Boia de nível máximo da drenagem | 1 | Recomendada antes de deixar irrigação sem supervisão |
| Detector de vazamento | 1 conjunto | Interface a selecionar, preferindo contato seco para simplificar |
| Corte independente e temporizado das bombas | 1 conjunto | Circuito e peças a definir para interromper bomba mesmo com relé de canal colado |
| Gabinete seco com fixação e alívio de tração | 1 | Para a montagem permanente, podendo ser impresso |

A compra básica permite ensaios supervisionados de sensores e doses nos três vasos. O estágio de operação autônoma exige fechar esses complementos e seus testes. As boias e o detector devem entrar no planejamento de GPIOs do ESP8266. Uma boia comum deve atuar em circuito de sinal com capacidade elétrica compatível. A interface de corte de potência exige projeto próprio.

## Decisões e pendências desta versão

- A lista de compras considera sondas encapsuladas de 5 V. Uma alternativa mais barata pode ser avaliada comparando faixa de alimentação, saída e durabilidade. Toda substituição deve atualizar o condicionamento e a calibração.
- A montagem básica usa três canais do módulo de relés. O planejamento atual cobre irrigação e ambiente. A iluminação e seu acionamento dependem de seleção posterior.
- O projeto KiCad R03 corresponde à arquitetura anterior com ESP32-S3. Este BOM define outra montagem em módulos e placa perfurada. Cada montagem terá documentação de interconexão própria.
- Conferir estado dos relés com entrada aberta, durante boot, reset e atualização. Aplicar polarização de hardware e configuração de partida coerentes. O desligamento por software precisa ser ensaiado com o hardware recebido. [ESPHome ESP8266](https://esphome.io/components/esp8266/)
- Medir consumo e corrente de partida de cada bomba com Wi-Fi ativo e carga hidráulica real. A fonte existente continua como candidata até esses testes.
- Medir as entradas do ADS1115 nas transições de 5 V e 3,3 V para avaliar alimentação indevida pelas sondas. Fechar a sequência de alimentação ou condicionamento antes da operação permanente.
- Este BOM registra quantidades e especificações. Preços, fretes e estoque dependem de nova cotação. A coluna de compra sugerida admite kits e sobras, com quantidade utilizada separada no CSV.
