# Conferência do carrinho da Usinainfo

O print registra 12 linhas, com **R$ 405,25 em produtos** e **R$ 384,98 pela soma dos subtotais Pix/boleto exibidos**. Ambos os valores excluem frete. Códigos e quantidades foram reconciliados com o [BOM](bom.md). Os itens continuam pendentes de aquisição.

| Código no print | Item | Qtd. | Parecer |
|---|---|---:|---|
| 10092 | ESP32-S3 DevKitC-1 N8R2 USB-C | 1 | Configuração de memória prevista. A loja anuncia headers para soldar. Usar cabo de dados e conferir o pinout da unidade. [Anúncio](https://www.usinainfo.com.br/esp32/esp32-s3-devkitc-1-n8r2-8mb-flash-com-wifi-e-bluetooth-com-usb-c-8679.html) |
| 06939 | BH1750FVI GY-30 | 1 | Compatível com o plano de bancada. Conferir tensão no CI e pull-ups para 3,3 V. |
| 08807 | AHT10 | 1 | Usar barramento I²C dedicado e conferir o breakout. [Aosong](https://www.aosong.com/userfiles/files/media/AHT10%E8%A7%84%E6%A0%BC%E4%B9%A6v1_0_181213.pdf#page=6) |
| 08003 | JT100 | 3 | Uma por vaso. A loja anuncia bocal externo ~7,5 mm, cabo de 15 cm, ~200 mA em máxima eficiência e 1 m de elevação máxima. Medir encaixe, vazão sob carga e corrente de partida. Planejar extensão de cabo com emenda fora da zona molhada. [Anúncio](https://www.usinainfo.com.br/bombinha-de-agua-e-ar/mini-bomba-de-agua-submersa-3v-5v-jt100-15lmin-4927.html) |
| 06732 | FD10/HW-038 | 1 | Candidato de bancada. A loja informa 10–30 °C e operação sem condensação. A aceitação final depende da temperatura real da base, do teste com lâmina rasa, da detecção de cabo aberto e da corrosão. Se o ambiente ultrapassar a faixa anunciada, selecionar detector com faixa compatível. [Anúncio](https://www.usinainfo.com.br/sensor-de-nivel/sensor-de-nivel-de-agua-fd10-3426.html) |
| 10635 | CS12-PRO | 3 | O código confirma a variante encapsulada em resina. A loja informa 5 V, saída analógica e proteção contra respingos sem IP certificado. A faixa máxima de saída continua pendente de medição. Manter o divisor em cada entrada de solo antes de ligar ao ADS1115. [Anúncio](https://www.usinainfo.com.br/sensor-de-solo/sensor-de-umidade-de-solo-capacitivo-5v-encapsulado-em-resina-jumper-9397.html) |
| 08629 | Boia horizontal BH100 | 2 | Uma por reservatório. Antes de furar, conferir o furo anunciado de 12 mm, a vedação e o contato fechado na condição permissiva para as duas montagens. Usar em sinal de intertravamento. [Anúncio](https://www.usinainfo.com.br/sensor-de-nivel/sensor-de-nivel-de-agua-horizontal-tipo-boia-5515.html) |
| 06114 | Jack P4 fêmea de borne | 1 | Compra condicional ao plugue existente, 2,1 × 5,5 mm, e à polaridade. A capacidade de corrente para a alimentação principal precisa de especificação. Sem esse dado, usar apenas para bancada com corrente limitada ou selecionar conector com corrente nominal publicada. [Anúncio](https://www.usinainfo.com.br/conectores-e-adaptadores/jack-p4-femea-com-borne-a-parafuso-21x55mm-2843.html) |
| 09548 | ADS1115 | 1 | Alimentar a 3,3 V. Os quatro canais cobrem três sondas de solo e o FD10. Header fornecido para soldar. [Anúncio](https://www.usinainfo.com.br/conversor-ad-da-arduino/conversor-analogico-digital-ads1115-16-bits-4-canais-adc-8069.html) · [TI](https://www.ti.com/lit/ds/symlink/ads1115.pdf) |
| 06331 | 470 µF / 16 V | 1 kit de 10 | A R03 usa uma unidade em C5. Conferir corpo radial de Ø 8 mm, passo de 3,50 mm e polaridade. |
| 06276 | BC337 | 1 kit de 5 | A R03 usa seis. Falta uma unidade. Conferir a ordem dos terminais do fabricante contra os furos 1 coletor, 2 base, 3 emissor. |
| 06252 | 10 kΩ / ¼ W | 1 kit de 10 | A R03 usa nove. O kit atende em quantidade. Conferir corpo axial DIN0207, cerca de 6,3 × 2,5 mm. |

**Compra para a placa R03.** Os resistores são axiais de ¼ W, e os capacitores cerâmicos têm terminais radiais com passo de 5 mm. São necessários 11 cerâmicos de 100 nF só para a placa e dois de 1 µF. Além dos transistores, fusível e soquete do fusível, prever soquetes dos módulos e conectores com seus chicotes. DNP indica posição prevista para ficar vazia na montagem padrão. [Quantidades e encapsulamentos da R03](../kicad/SmartGarden-R03/bom-carrier.csv) · [Guia de montagem e compra](../kicad/SmartGarden-R03/README.md)

Para a rede do ESP32, usar como referência Wi-Fi **2,4 GHz 802.11 b/g/n**. A página do vendedor mistura essa placa com recursos de outras famílias, incluindo Wi-Fi 6 e IEEE 802.15.4. [Espressif](https://www.espressif.com/products/socs/esp32-s3) · [Anúncio](https://www.usinainfo.com.br/esp32/esp32-s3-devkitc-1-n8r2-8mb-flash-com-wifi-e-bluetooth-com-usb-c-8679.html)

## O que falta para a bancada

| Acrescentar | Quantidade de compra sugerida | Aplicação |
|---|---|---|
| Resistores de 18 kΩ, 1%, axiais | Pelo menos 8, idealmente um kit de 10 | Quatro divisores de 18 kΩ + 18 kΩ conforme a revisão Q01. |
| Capacitores cerâmicos de 100 nF / 50 V (104), radiais de passo 5 mm | 11 para a carrier, mais unidades para os ensaios | Se o kit vier com dez, comprar dois kits cobre a carrier e os ensaios de supressão dos motores. |
| Resistores de 1 kΩ / ¼ W | 1 kit de 10 | Para os drivers candidatos com BC337. [Usinainfo, cód. 06251](https://www.usinainfo.com.br/resistor-14-watt/resistor-1k-14w-kit-com-10-unidades-2974.html) |
| Diodos 1N4007 | 1 kit, com pelo menos 3 unidades | Candidatos a flyback das bombas. Fechar a escolha sob ensaio. [Usinainfo](https://www.usinainfo.com.br/diodo-retificador/diodo-retificador-1n4007-kit-com-10-unidades-3008.html) |
| RTC DS3231 e pilha compatível | 1 módulo e 1 pilha | Teste de autonomia após falta de energia. Conferir se a pilha acompanha e compatibilidade com o circuito de recarga. [Exemplo de módulo com documentação](https://www.adafruit.com/product/3013) |
| Cabo USB-C de dados e meios de soldar headers | Conforme disponibilidade | O ESP32 e o ADS1115 têm headers fornecidos para soldagem. |

Para ensaiar água, reservar mangueira flexível e abraçadeiras compatíveis com o bocal medido, recipientes provisórios, fio e bornes para as bombas. Fonte de 5 V / 3 A, módulo de quatro relés, protoboard e jumpers já estão no inventário.

A especificação dos fusíveis e conectores de potência, do corte independente K0 e do acionamento da luminária, bem como as dimensões da mangueira permanente, dos reservatórios e da estrutura, fecham após os ensaios. A compra de bancada cobre o protótipo. A implantação permanente requer esses itens e os ensaios registrados no [plano de verificação](../../verification/plan.md).
