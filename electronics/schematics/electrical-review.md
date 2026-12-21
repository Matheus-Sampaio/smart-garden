# Revisão elétrica da Fase 1

## Arquitetura de alimentação

```mermaid
flowchart LR
  F[Fonte externa 5 V] --> P[Fusível de entrada e proteção contra inversão]
  P --> L[Ramo lógico 5 V e 3V3]
  P --> R[Ramo de bobinas 5 V]
  P --> M[Ramo bombas com fusíveis]
  M --> K[Corte K0 normalmente aberto]
  K --> C[Relés 1–3 em contato NO]
  C --> B[Bombas e supressão local]
  L --> E[ESP32-S3]
  L --> S[ADS1115, sensores, RTC]
  E --> D[Drivers do módulo]
  D --> C
  R --> D
  T[Boias e temporizador físico] --> K
  G[Fonte externa da luminária] --> H[Estágio DC dedicado]
  E --> H
  H --> J[Barra LED]
```

O barramento de bombas é separado da alimentação lógica após a proteção de entrada. Retornos dos motores e bobinas seguem diretamente à distribuição de potência e se unem ao retorno lógico em ponto controlado. Montagem de bancada com bornes e chicote para potência. Usar a protoboard para sinais. Alimentar o DevKit pelo USB **ou** pelo pino 5V com 5 V protegido. Durante programação em USB, desconectar o 5V do header e manter as bombas desabilitadas por hardware. Verificar retorno de alimentação pelos sinais. Dimensionar o 3V3 do DevKit pela revisão real e corrente medida. Usar regulador dedicado se a margem for insuficiente.

| Item | Recomendação e condição para fechar |
|---|---|
| Fonte e proteção | 5 V/3 A é alvo inicial de bancada, condicionado à etiqueta e à resposta dinâmica da fonte existente. Medir carga lógica durante WLAN, sensores, placa de relés e K0, partida de cada bomba e falhas credíveis. Considerar uma bomba normal e combinações com contato soldado ou curto. Definir fusível de entrada e ramo por bomba ou proteção seletiva equivalente, pela curva tempo–corrente, capacidade dos condutores e limite real da fonte. Medir queda no jack, cabos e trilhas. Trocar o P4 por conector polarizado travável se a corrente nominal/rastreabilidade ou retenção forem insuficientes. Proteção candidata por MOSFET de baixa queda, com seleção posterior a partir de corrente e falhas. |
| Capacitores | 100 nF junto aos CIs e 470 µF no ponto de distribuição como valor inicial. Um degrau de 1 A por 1 ms produziria cerca de 2,1 V de queda em 470 µF ideal se o capacitor suprisse toda a corrente. A fonte e o chicote dominam a resposta. Medir com osciloscópio nos terminais da carga, pinos 5V/3V3 e terra analógico. |
| Módulo de relés | A bobina L de 5 V consome ~71–72 mA por relé. Quatro bobinas somam ~0,29 A, antes de LEDs e demais eletrônicos. Validar revisão, VCC/JD-VCC, jumper, topologia, polaridade, corrente de entrada, tensão em aberto, continuidade COM/NO e estado sem comando. A marca Songle identifica o cubo. A capacidade do módulo depende também de bornes, trilhas e carga DC. |
| BC337 | Se o módulo confirmar entrada ativa em LOW e OFF em aberto, ensaiar coletor aberto com emissor ao GND, R de 1 kΩ em série com a base e 10 kΩ base–emissor. Corrente de base nominal ~2,5 mA a 3,3 V, antes de tolerâncias. Serve para drenar a **entrada** caracterizada do módulo. Validar `VOL`, corrente e margens nos piores casos. Se a entrada for ativa em HIGH, requer outro estágio com OFF garantido. Validar pinagem do BC337 efetivamente comprado. |
| Bombas JT100 | Verificar tecnologia interna, polaridade, modelo, corrente em operação/partida e vazão sob carga. Para motor DC com escovas, avaliar diodo paralelo com cátodo no positivo, rente à carga ou ao conector mais próximo. O 1N4007 é candidato apenas se corrente de recirculação, repetição, temperatura e transientes medidos estiverem dentro dos limites. Para outra tecnologia, seguir o fabricante. Avaliar 100 nF junto ao motor, par trançado e roteamento. Usar só terminações vedadas adequadas na área molhada. |
| Iluminação | Preferir barra branca 24 V DC com fonte externa compatível e documentada. 30–50 W em 24 V representam 1,25–2,08 A nominais antes do inrush. Preferir entrada enable ou estágio de potência DC dimensionado para pico e dissipação. Canal 4 pode comandar entrada compatível ou comutar DC se ambos módulo e carga passarem no ensaio. Uma luminária AC exige dispositivo externo certificado adequado à carga. A carrier trabalha em baixa tensão DC. |

## Entradas analógicas e I²C

- ADS1115 em 3,3 V, ADDR a GND, faixa inicial ±4,096 V, entradas simples A0–A3. O PGA define escala de conversão. A operação deve manter o pino entre GND e VDD, com limites absolutos de −0,3 V a VDD + 0,3 V. O absoluto serve à integridade do CI.
- Na revisão Q01, ensaiar 18 kΩ em série e 18 kΩ a GND, ambos 1%, com 100 nF a GND. Uma entrada nominal de 5 V gera 2,50 V. No pior canto de resistores com entrada de **5,50 V como hipótese de estresse**, o divisor produz 2,7775 V e carrega a saída com ~36 kΩ. O valor comum simplifica a compra e aumenta a margem estática em relação ao divisor inicialmente proposto. Comparar com o 3V3 mínimo medido e aferir erro de carga, assentamento após multiplexação, cabos e ruído. Rever valores, buffer ou faixa do PGA se a amplitude real justificar. Medir sobretensões, perda de terra e sequenciamento.
- Sensores de 5 V poderão permanecer energizados durante uma queda do 3V3. Projetar habilitação do ramo analógico por power-good ou isolação adequada, mais proteção de entrada selecionada a partir do limite de corrente e das formas de onda. Evitar realimentar a linha de 3,3 V pelo clamp. Tratar solo desconectado pela faixa medida e, se necessário, polarização diagnóstica. Um sensor preso em valor plausível exige detecção de ausência de resposta e limites de água. FD10 seco e aberto podem produzir leituras indistinguíveis. Requer diagnóstico de continuidade com elemento no terminal apropriado ou detector alternativo supervisionado antes da operação desacompanhada.
- Para o FD10, prever chave high-side 5 V com OFF em reset, terra comum e tempo de estabilização medido. Medir antes de cada dose e durante a operação em regime compatível com a latência de corte. Irrigação fica bloqueada se a leitura está inválida ou atrasada. Comparar corrosão e confiabilidade do sensor com sonda comercial substituível. Na simulação de condensação registrar falsos alarmes.
- Usar os dois controladores I²C do ESP32-S3. **A Aosong especifica AHT10 sozinho em seu barramento**, mesmo com endereços diferentes. Dedicar GPIO4/5 ao AHT10 (0x38). No principal GPIO8/9, GY-30 em 0x23 com ADDR baixo, alternativa 0x5C, ADS1115 em 0x48 e DS3231 em 0x68. Ambos começam em 100 kHz, exclusivamente referenciados a 3,3 V. Verificar pull-ups, tensão de repouso, tempos de subida e níveis baixos no fio mais distante. Inspecionar reguladores e pull-ups com placas desenergizadas. No GY-30 e AHT10 medir a tensão no próprio CI, pois reguladores de breakout podem impedir alimentação adequada ao colocar 3,3 V em VIN. Usar conectores locais e cabo curto. [Aosong · AHT10](https://www.aosong.com/userfiles/files/media/AHT10%E8%A7%84%E6%A0%BC%E4%B9%A6v1_0_181213.pdf#page=6) · [ESPHome · múltiplos barramentos](https://esphome.io/components/i2c/#multiple-i2c-buses)
- Boia limpa e boia de dreno com circuito fechado em condição permissiva, entrada 3,3 V polarizada e filtrada para diagnóstico e indicação. A abertura do cabo bloqueia bombas. Um curto capaz de simular estado permissivo exige inspeção e contenção passiva, e pode motivar supervisão de linha. Validar orientação e níveis de comutação. Conectar ao corte físico por interface de corrente compatível com as boias. Evitar passar corrente de motor pela boia.

## Desligamento independente e comissionamento

O contato de K0, em série com o positivo comum das bombas, fica aberto sem energia. Sua permissão depende das duas boias, do sinal de dose e de um temporizador monoestável independente, não redisparável durante a janela, com OFF por padrão e rearme exigindo comando baixo. Assim um GPIO travado ou um relé de canal soldado não mantém o barramento ligado indefinidamente. Selecionar K0, temporizador e drivers na Fase 2. Monitorar tensão a jusante ou corrente conforme ensaio de diagnóstico. Um contato soldado de canal ainda pode ligar a bomba errada durante uma janela futura de K0. Antes de armar cada janela, confirmar estado dos canais por diagnóstico de tensão com barramento de teste limitado em corrente, ou realimentação dedicada de contatos, e travar em falha. A Fase 2 deverá escolher e demonstrar esse diagnóstico. Soldagem simultânea de K0 e canal continua um risco residual limitado pela hidráulica e contenção.

O vazamento analógico provoca corte pelo controlador. Avaliar um comparador ou detector supervisionado independente se o ensaio mostrar latência/integridade insuficientes. Boot, brownout, reset, OTA e modo seguro deixam drivers e K0 desarmados. Ensaiar primeiro com LED ou carga resistiva no lugar de bombas. Para a carrier, prever conector polarizado por grupo, identificação, furação, ponto de teste em cada alimentação e saída crítica, zona livre de metal na antena, alívio mecânico e encaixe conferido no módulo real.

A pinagem é uma proposta para DevKitC-1 v1.1. Evitar GPIO0/3/45/46 de strap, 19/20 de USB, 43/44 de UART de bancada, RGB da revisão e região da memória. A confirmação física dos pinos e níveis durante boot antecede energizar cargas. [Pinagem](pinout.json) · [Fontes](../datasheets/sources.md)
