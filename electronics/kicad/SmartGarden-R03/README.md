# Smart Garden R03 · placa de controle para solda manual

Abra `SmartGarden-R03.kicad_pro` no KiCad 10. A placa mede **100 × 100 mm**. Os componentes que você solda têm terminais que atravessam a placa. O ESP32-S3 DevKit e o módulo ADS1115 encaixam em soquetes. Os quatro conectores à esquerda recebem as três sondas de solo e o detector de vazamento. O USB do DevKit fica voltado para a direita. [Vista superior](placa-vista-superior.png) · [Gabarito para imprimir a 100%](gabarito-1-1.svg) · [Lista de componentes](bom-carrier.csv)

## Uma ou duas faces

Com as mesmas peças, posições e larguras de trilha, o ensaio com cobre apenas na face inferior e sem pontes terminou com 29 ligações em aberto após o preenchimento do plano GND. Outro posicionamento ou pontes de fio poderiam viabilizar uma revisão de face simples. A R03 entregue usa duas faces, seis vias metalizadas e zero pontes de fio para completar o roteamento. JP1 é um jumper removível para selecionar a alimentação do DevKit.

| Cotação JLCPCB, cinco placas nuas | Uma face | Duas faces |
|---|---:|---:|
| Preço exibido no site | US$ 5,20 | US$ 5,30 |
| Preço anunciado para o aplicativo | US$ 3,20 | US$ 3,30 |

Comparação de 100 × 100 mm em FR-4, 1,6 mm, cobre de 1 oz e HASL sem chumbo. O lote de duas faces ficou US$ 0,10 mais caro. Frete para Salvador e tributos são valores adicionais. No cotador, selecionar **2 camadas** e **PCB sem montagem**. O ZIP contém sete Gerbers e dois arquivos Excellon, um de furos metalizados e outro dos furos de fixação. [Cotador JLCPCB](https://cart.jlcpcb.com/quote) · [ZIP para cotação](../../../manufacturing/SmartGarden-R03-cotacao/SmartGarden-R03-COTACAO-Gerbers-e-furacao.zip)

## Onde ligar cada cabo

O [mapa interativo de montagem](mapa-montagem.html) abre no navegador. Digite, por exemplo, `BC337` e selecione Q8 para localizar a peça na vista superior. O mapa usa as posições do arquivo de PCB e distingue as posições opcionais.

Leia os pinos a partir da marca de pino 1 da placa. Antes de montar um chicote, confira a função na outra ponta. A ordem do conector comercial pode variar.

| Referência | Ponta externa ou módulo | Funções na ordem dos pinos da placa |
|---|---|---|
| J1, J2, J3 | Solo do manjericão, orégano e cebolinha, respectivamente | 1 = +5 V das sondas, 2 = GND, 3 = sinal. Cada sinal passa por um divisor 18 kΩ / 18 kΩ e filtro até A0, A1 ou A2 do ADS1115. |
| J4 | Vazamento FD10 | 1 = +5 V por pulsos, 2 = GND, 3 = sinal filtrado pela placa até A3 |
| J5 | Módulo ADS1115 de dez pinos | 3,3 V, GND, SCL, SDA, ADDR (GND), ALRT (livre), A0, A1, A2, A3 |
| J6, J7 | ESP32-S3 DevKitC-1 | J6 corresponde à fileira J1 do DevKit e J7 à J3. Duas fileiras de 22 pinos, passo de 2,54 mm, separadas por 25,4 mm. |
| J8 | Entradas do módulo de relés | 5 V, GND, IN1 manjericão, IN2 orégano, IN3 cebolinha, IN4 luz. Os BC337 comandam entradas ativas em nível baixo. |
| J9 | Entrada de alimentação da placa | 1 = +5 V, 2 = GND. O jack P4 com borne do carrinho chega aqui por dois fios. |
| J10, J11 | BH1750 e relógio DS3231 | 3,3 V, GND, SDA (GPIO8), SCL (GPIO9). Compartilham o barramento com o ADS1115. |
| J12 | AHT10 | 3,3 V, GND, SDA (GPIO4), SCL (GPIO5), em barramento próprio |
| J13, J14 | Boias de água limpa e de drenagem | 1 = sinal, 2 = GND. Ambas devem fechar quando há permissão para irrigar. |
| J15 | Corte independente das bombas, módulo K0 externo | GND, 3,3 V de referência, boia limpa, boia dreno, solicitação de dose, retorno do corte, diagnóstico dos canais |

O positivo em J9 passa por F1 e Q5. Dali sai a alimentação para o módulo de relés, para o ESP32 via JP1 e para os sensores via Q6/Q7. O DevKit fornece 3,3 V ao ADC e aos módulos I²C. O supervisor U1 habilita a alimentação das sondas quando a tensão de 3,3 V se estabelece. O detector de vazamento também exige comando do ESP32. As trilhas de alimentação e GND da lógica têm 0,8 mm. Os ramos de sensores e de 3,3 V usam 0,5 mm. O plano superior reforça o retorno GND. No editor use **Realçar rede** sobre o pino para seguir o caminho nas duas faces.

As bombas recebem corrente por uma derivação externa da fonte. O positivo passa pela proteção do chicote, pelo corte geral K0 e pelos contatos COM/NO dos relés 1–3. O negativo de cada bomba volta diretamente à distribuição. O conector J15 leva os sinais do K0. A luminária usa fonte e driver próprios, com o contato do relé 4 disponível após conferir a interface.

## O que comprar para soldar

- **Resistores axiais de ¼ W** com corpo DIN0207 e furos a 7,62 mm. A montagem padrão usa 8 de 18 kΩ a 1%, 7 de 1 kΩ, 9 de 10 kΩ, 4 de 100 kΩ e 4 de 4,7 kΩ.
- **Capacitores de terminais radiais**. São 11 cerâmicos de 100 nF e 2 de 1 µF, com passo de 5,0 mm e espaço para corpo de 5,0 × 2,5 mm. C5 usa 1 eletrolítico polarizado de 470 µF / 16 V, Ø 8 mm, passo de 3,5 mm.
- **Semicondutores**. São 6 BC337 em TO-92 (1 = coletor, 2 = base, 3 = emissor), 3 SUP75P03-07-E3 em TO-220 (1 = gate, 2 = dreno, 3 = fonte) e 1 MCP100-315DI/TO em TO-92, variante de pinagem D (1 = saída de reset ativo baixo, 2 = alimentação, 3 = GND). Verifique o sufixo do supervisor antes de comprar. A aba metálica dos MOSFETs é ligada ao dreno. [Vishay](https://www.vishay.com/docs/71109/supsub75.pdf) · [Microchip](https://ww1.microchip.com/downloads/en/DeviceDoc/11187f.pdf)
- **Conectores e fusível**. Consulte as referências e passos na BOM. Inclua os plugues e terminais dos JST XH, soquetes para os módulos, pinos e ponte removível de JP1, borne J9, suporte TR5 tipo No. 560 de passo 5,08 mm e cartucho compatível. O calibre de F1 depende do consumo do ramo da placa. Os três motores têm proteção própria a dimensionar.
- **Posições opcionais**. D1–D8 (BAT85) e R18–R21 (pull-ups de 4,7 kΩ) ficam vazias na montagem padrão. Medir a tensão das entradas do ADC na queda da alimentação e os pull-ups já instalados nos módulos antes de decidir seu uso. Os pads TP1–TP4 permitem medir com ponta de prova.

## Conferências antes de encomendar ou energizar

1. Imprima o gabarito sem ajuste à página e meça 100 mm entre as bordas. Sobreponha o DevKit e o ADS1115. Confira o sentido dos pinos, o avanço das placas, o espaço da antena, o acesso USB e a folga para encaixar os chicotes e a tampa. Confira também o corpo e o passo de cada capacitor.
2. Em protoboard, confirme a pinagem e os pull-ups dos módulos. Meça a saída máxima das sondas e do FD10 e a tensão nos pinos A0–A3, inclusive quando o 3,3 V sobe ou cai antes do 5 V. Com os dois resistores de 18 kΩ, uma saída de 5,0 V corresponde nominalmente a 2,5 V na entrada do ADS1115. [Ficha do ADS1115](https://www.ti.com/lit/ds/symlink/ads1115.pdf)
3. Confirme se o módulo de relés desliga com IN aberto e liga quando o BC337 leva IN a GND. Meça a corrente de entrada e das bobinas. Com a carga de teste, verifique as saídas durante boot, reset e perda de energia e meça a queda de tensão no DevKit durante a partida de cada bomba. Dimensione fusíveis, fios e supressão junto a cada motor usando essas medidas.
4. O circuito externo de K0 exige projeto e ensaio próprios. Use uma carga de teste para verificar que um contato de bomba mantido fechado é interrompido pelo K0, inclusive nas condições de boia aberta, vazamento e tempo de dose excedido. Registre o tempo de corte. A irrigação autônoma depende desse ensaio e do firmware com os limites calibrados.
5. No primeiro exemplar, confira continuidade com tudo desligado. Alimente inicialmente com limite de corrente e módulos removidos. Confira TP1 (5 V protegido) contra TP3 (GND), depois TP2 (3,3 V) e TP4 (supervisor) com o DevKit. Desligue a alimentação externa e remova JP1 antes de conectar o USB de programação. [Guia do DevKit](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32s3/esp32-s3-devkitc-1/user_guide_v1.1.html)

O KiCad 10.0.8 verificou ERC e DRC incluindo paridade com o esquema. Os relatórios registram zero violações, zero ligações abertas e zero divergências. O script complementar confere as redes de alimentação, os pinos críticos, as larguras de trilha e a posição dos conectores. A revisão continua em cotação até concluir as medições físicas. [ERC](verificacao/erc.json) · [DRC](verificacao/drc.json) · [Verificação complementar](verificacao/conferir.py) · [Resultado do ensaio de camadas](verificacao/comparacao-camadas.json)
