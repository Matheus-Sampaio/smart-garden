# Arquitetura do sistema

```mermaid
flowchart LR
  Sensors[Substrato, luz, clima, boias, vazamento] --> C[ESP32-S3 · controle local]
  RTC[RTC com bateria] --> C
  C --> I[Árbitro de irrigação]
  I --> B[Bombas 1–3]
  C --> L[Iluminação DC]
  S[Boias + limite físico de dose] -. corta .-> B
  C <-->|Wi-Fi LAN · MQTT| CT[LXC Smart Garden · aplicação, SQLite, Mosquitto]
  CT --> D[Dashboard no navegador]
  D --> CT
  CT -->|Webhook restrito| O[OpenClaw · avisos]
```

## Arquitetura física

| Zona | Elementos | Interface |
|---|---|---|
| Cultivo | Três vasos removíveis idênticos, um sensor capacitivo e uma saída de água por vaso | Guias separadas para sonda e mangueira, acessíveis pela frente. Vasos comerciais drenam para calha removível inclinada. |
| Base molhada | Reservatório limpo ~5 L, três bombas, reservatório de dreno ~3 L e boias | Abastecimento/retirada pela frente, linhas independentes, mangueiras fixadas, depósitos opacos ventilados. Buchas e passagens acima do nível de transbordamento. |
| Contenção | Bandeja contínua e estanque, passiva e ventilada, com sonda no ponto mais baixo | Captura vazamentos de tanques e calha. Ensaiar por ponto de fuga, incluindo mangueira solta e vaso entupido. Contenção em bancada horizontal e com todo o conjunto montado. |
| Gabinete seco | Carrier, DevKit, módulo de relés e conectores | Barreira rígida, gabinete elevado, prensa-cabos com laço de gotejamento e conectores fora da zona de derrame. Tampa acessível pela lateral. Antena longe de água e metal. |
| Estrutura | Perfis metálicos, submódulos estéticos impressos, luminária ajustável | Colunas traseiras com ajuste travável e batentes. Cabos e tubos em rotas distintas com guias removíveis. |
| Supervisão | LXC dedicado, navegador local e OpenClaw no ambiente existente | MQTT entre ESP32 e LXC. HTTPS para usuários e repasse de alertas ao OpenClaw. |

### Interface hidráulica

```text
Limpo → três bombas em paralelo → três linhas independentes → saídas livres acima do nível máximo do limpo
Cada vaso → calha inclinada removível → dreno ventilado com boia alta
Falhas ou transbordamentos → contenção contínua → único ponto baixo monitorado
```

A saída fixa de cada linha fica acima do máximo de abastecimento do tanque limpo em toda posição de serviço. Manter também separação física do substrato e de água acumulável no vaso, inclusive em vaso obstruído. A descarga no dreno é livre, com respiro e sem submersão na condição máxima. Uma válvula de retenção, se necessária para reduzir desescorvamento, será avaliada como componente auxiliar. Reservatórios removíveis com conectores codificados, fecho e apoio para assentamento. Refil, limpeza ou remoção requer modo manutenção com corte físico e confirmação após reinstalação.

A boia baixa deve atuar acima da submersão mínima da bomba, com margem para inclinação e histerese. A boia alta reserva volume suficiente para drenagem que continua após o corte, última dose em curso e variação do nível. Estimar e depois medir volumes de linhas, calha e vasos. A capacidade nominal de 3 L é ajustável se a drenagem residual exceder a reserva. Calibrar cada bomba por massa/volume recolhido sob a altura e mangueira instaladas, com água no nível mínimo e máximo de serviço. Registrar perdas de escorva, variação e dispersão de pelo menos dez doses por combinação.

## Controle embarcado

- **Irrigação.** Uma FSM por vaso segue monitorar → confirmar seco → aguardar árbitro → dose temporizada → absorver → reler → monitorar ou emitir falha. Confirmar persistência com amostras válidas e frescas. Usar mediana curta e filtragem independente por planta, registrando contagem ADC, volts e índice relativo. Histerese, umidade inicial, volume e duração da dose, intervalo, teto por ciclo/dia e janela de absorção são específicos da planta. O árbitro verifica permissivas e libera uma bomba de cada vez. Priorizar manjericão quando duas solicitações vencem simultaneamente e limitar a espera das demais.
- **Calibração.** Identificar sentido e repetibilidade da leitura em pelo menos três pontos do substrato real por vaso. Registrar tensão bruta/filtrada, referência por pesagem e recuperação após cada dose. Estabelecer envelope plausível da instalação. Manjericão começa com substrato aerado de retenção moderada e secagem limitada. Orégano demanda mistura mais drenante e secagem maior entre pulsos. Cebolinha usa mistura drenante com umidade mais estável. A aprovação dos limiares usa resposta de cada vaso, sem interpretar índice relativo como teor volumétrico. [Referências de cultivo](../electronics/datasheets/sources.md)
- **Orçamento de água.** Registrar reserva conservadora do volume da dose na memória persistente antes de armar a saída. Se reiniciar durante uma dose, manter o débito reservado, desligar as bombas e avaliar a condição antes de retomar. Registrar solicitação, tempo energizado e volume estimado. Falha de gravação bloqueia nova dose, incluindo manual. Bloqueios críticos travam localmente, sobrevivem a reset quando aplicável e exigem causa normalizada e reconhecimento explícito. Acionamento manual segue o mesmo árbitro, intertravamento, limites e validação de leitura. Watchdog de execução permanece ativo.
- **Hora local.** Usar RTC com bateria em UTC e calendário `America/Bahia`. Aceitar SNTP opcional em LAN com verificação de salto. Acúmulo diário e virada do dia sobrevivem a reinícios. Se a hora for inválida ou recuar de forma suspeita, manter luz desligada e impedir reabertura de orçamento por data. Com referência persistente íntegra e uptime contínuo, pode-se usar orçamento móvel conservador. Sem referência suficiente, bloquear doses e emitir falha de relógio até recuperação. Ensaiar RTC sem rede após perda total de energia. Escolher breakout sem carregamento de pilha primária ou seguir a química homologada.
- **Iluminação.** Posicionar BH1750 em plano representativo da copa, evitando sombras recorrentes e água. Definir janela diária, mínimo aceso/apagado e escuridão protegida, inclusive no modo manual. Para evitar feedback da própria luminária, medir contribuição da barra no sensor em comissionamento por altura e usar a estimativa subtraída com histerese quando acesa. Perto dos limiares, confirmar luz ambiente com leitura durante janela apagada autorizada pelo tempo mínimo. Invalidar a compensação ao mudar geometria. Registrar lux·h, tempo ligado e saturação/obstrução. Adicionar segundo sensor só se a geometria variável ou o erro de compensação impedir os critérios. DLI só como aproximação documentada com calibração espectral ou por medição PPFD. A janela começa a ser ajustada em campo, com referência inicial de 12–14 h de janela e especial atenção ao manjericão.
- **Clima.** AHT10 em suporte ventilado, protegido de spray, fontes de calor e luz direta. Calcular VPD do ar em kPa como `0,6108 × exp(17,27 × T/(T+237,3)) × (1 − RH/100)`, T em °C, omitindo cálculo se amostra indisponível. VPD foliar exigiria temperatura da folha. Horário, frescor, qualidade e unidade acompanham as amostras.
- **Wi-Fi e histórico.** Controle e watchdog sem dependência de conexão. Desativar `reboot_timeout` por indisponibilidade no Wi-Fi e MQTT. Persistir localmente eventos críticos e contadores em fila limitada com deduplicação, política de desgaste e prioridade sobre amostras periódicas. Ao voltar, reenviar os eventos preservados e marcar explicitamente lacunas de telemetria. [Contrato](../supervision/mqtt-contract.json)

## Expansão

Reservar passagem e pontos de fixação para sonda de temperatura do substrato, sensores de luz e display. Pontuar GPIOs livres e limites de cabo na revisão da carrier para DS18B20 ou HX711. Se houver pesagem futura, o suporte estrutural deverá ter caminho de carga dedicado. Módulos de cultivo extras exigirão validação da contenção, do orçamento elétrico e do árbitro. O namespace MQTT por dispositivo permite uma estação ESP8266 futura e aquisição analítica no LXC. Câmera, análise de produtividade e fertirrigação permanecem módulos futuros com requisitos próprios. Nenhuma destas interfaces requer povoar componentes extras na montagem V1.
