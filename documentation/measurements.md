# Ficha de identificação e medições

Fotos frente e verso com uma régua na mesma imagem ajudam a preparar os envelopes. Medir mecânica em mm, massa em g e água em mL. Enviar links de compra, marcações e revisão. Anotar modelo do instrumento, precisão, unidade e condição, inclusive quando um item ainda estiver em compra.

## Prioridade para abrir a bancada

| Item | Identificação e medidas necessárias | Registro |
|---|---|---|
| Fonte e plugue | Foto da etiqueta, tensão/corrente nominais, diâmetro interno/externo, centro positivo ou negativo e polaridade medida. | ___ |
| Módulo 4 relés | Fotos e marcações VCC/GND/IN/JD-VCC/jumper, dimensões C×L×A, coordenadas e diâmetro dos furos, saída do chicote. | ___ |
| DevKit | Código do módulo, revisão da placa, pin headers, distância entre fileiras, envelope dos USB e altura com conector. | ___ |
| Sondas CS12-PRO | Marca, SKU, pinout, comprimento da área sensora, cabo/comprimento, profundidade útil e indicação de submersão. | ___ |
| ADS1115, BH1750, AHT10 e RTC | Fotos e SKU, medidas, posição de headers e fixação, identificação de regulador/resistores, opção de alimentação. | ___ |
| FD10/HW-038 | Foto das duas faces, pinout, dimensão, eletrodos, distância ao eletrônico, chicote e tensão de alimentação. | ___ |
| JT100 × 3 | SKU, corpo, posição da captação, bocal OD/ID, cabo e profundidade mínima declarada. | ___ |
| Boias × 2 | Rosca, vedação, alcance, comprimento do cabo, dimensões internas/externas e posição do cursor nos estados. | ___ |

## Antes de fechar a estrutura

| Item | Medir e anotar | Registro |
|---|---|---|
| Vasos comerciais | Diâmetro superior/inferior, diâmetro do pé, altura, borda, furação de dreno, capacidade real e massa de cada vaso saturado. | ___ |
| Tanques | Envelope externo total incluindo tampa/pegador, bocal, posição de dreno, volume útil até nível de disparo, curso frontal, área plana para boia. | ___ |
| Mangueiras e conexões | ID/OD, raio mínimo de curva, comprimento, seção do engate e curso para encaixe. | ___ |
| Espaço no apartamento | C×P×A livres, abertura frontal/lateral, bancada e capacidade conhecida, posição da tomada, janela e incidência solar durante o dia. | ___ |
| Luminária | Modelo, ficha elétrica, comprimento, altura, furação, massa, dissipador, posição/raio do cabo. | ___ |
| Perfis e PCB montada | Seção real, canal e fixações, furação, altura de conectores e margem para antena e manutenção. | ___ |

## Medições instrumentadas da Fase 2

- Corrente da fonte e cada bomba em partida e regime, tensão nos trilhos e transientes, com tensão/corrente limitadas conforme o componente.
- Tensão analógica mínima e máxima por unidade e sequência de energização. Comparar leituras com e sem carga de 36 kΩ e avaliar transientes com osciloscópio.
- Continuidade das duas boias em posição permissiva, inversão/orientação e cabo aberto. Latência, tensão e corrente de entrada dos relés com simulador isolado de GPIO.
- Vazão por bomba em nível mínimo/máximo, altura até a saída, primeira dose, repetibilidade e volume residual após corte. Substituir valor anunciado pela curva medida.
- Volume de dreno após corte, volume útil dos reservatórios, água móvel extra em calha e vasos, e volume líquido da contenção montada.
