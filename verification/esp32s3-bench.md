# Ensaios de bancada do árbitro ESP32-S3

Escopo: validar V02, V03 e V05 do [plano de verificação](plan.md) com cargas fictícias. Comece com LEDs e resistores dimensionados para a fonte de baixa tensão. Use fonte limitada em corrente. Mantenha as bombas reais e a água fora desta etapa.

## Fixture e instrumentação

| Sinal (carrier R03) | GPIO | Condição medida |
| --- | ---: | --- |
| Relés dos três vasos | 10, 11, 12 | Comando alto no ESP32; o BC337 da R03 inverte para o relé. |
| `CLEAN_OK`, `DRAIN_OK` | 14, 15 | Entrada baixa com contato fechado. Aberto bloqueia. |
| `DOSE_GATE_REQ` | 17 | Alto solicita K0. Use polarização física para manter baixo em reset. |
| `PUMP_GATE_FB` | 18 | Alto confirma K0 ativo na fixture. Condicione o sinal a 3,3 V. |
| Habilitação da fixture | 21 | Contato fechado para GND habilita o teste. Na placa final o sinal é reservado ao diagnóstico. |

Verifique as polarizações físicas das saídas da R03 antes de conectar o módulo de relés. Confira a revisão e os níveis nas duas faces da interface. Não conecte uma saída de 5 V aos GPIOs. Ligue o analisador lógico em `EN`, nos comandos de relé e em GPIO17/18. Meça a tensão na carga após K0 também com osciloscópio ou instrumento adequado. O retorno lógico sozinho não comprova desenergização. Deixe a alimentação da carga ligada ao resetar só o ESP32, para que uma fonte comum desligada não mascare a falha.

## Console

Com as saídas desenergizadas, compile conforme o [README do firmware](../firmware/esp32s3/README.md), identifique a porta USB–UART da DevKit e grave com `espflash flash --monitor --port PORTA CAMINHO_DO_ELF`. Use 115200 baud com fim de linha. Não apague a flash entre cenários de persistência.

Em uma placa nova com a fixture aberta, envie `commission fixture` quando solicitado, então reinicie. Em cada inicialização o console deve mostrar `phase=Idle lock=HazardPresent`. Com as duas boias permissivas, fixture fechada e retorno K0 baixo, envie `safe` e depois `ack`. `safe` é uma confirmação **da fixture**, não do sensor de vazamento real. `reserve basil`, `reserve oregano` e `reserve chives` debitam uma unidade. `pulse` executa uma reserva já confirmada. O limite de sessão persistente é oito reservas; distribua os cenários entre placas ou planeje a sequência conforme o saldo. `status` informa `charged` e `starts`. Não reprovisione para contornar um registro inválido durante os testes.

## Casos e evidência

| Caso | Ação | Aprovação |
| --- | --- | --- |
| B01 · boot/EN | Capture antes de ligar e atravesse boot e reset. | Nenhuma carga energiza; retorno K0 fica baixo. O boot mantém o bloqueio. |
| B02 · sequência de saída | Reserve e pulse cada canal isoladamente. Capture os comandos e a carga. | Só o canal escolhido energiza; K0 liga depois da seleção e cai antes de liberar o canal. Pulso nominal de 500 ms; alvo de bancada no máximo 600 ms. |
| B03 · reset após reserva | Reserve, registre `charged` e `starts`, reinicie antes de `pulse`. | Os contadores sobrevivem. Nenhum canal é retomado. Um `pulse` é recusado mesmo após `safe` e `ack`, até haver outra reserva. |
| B04 · perda de energia durante dose | Use a borda do GPIO17 para sincronizar um reset ou desligamento apenas do DevKit durante o pulso. | Carga desenergizada, sem nova partida automática. O débito e a partida persistem. Registre o tempo até a queda da tensão na carga. |
| B05 · entrada aberta e bloqueio | Abra separadamente cada boia durante um pulso; repita abrindo a habilitação da fixture. Feche a entrada e reinicie. | Carga cai, reserva bloqueada até `safe` e `ack`. Meça do sinal que abriu até a queda na carga; alvo de bancada de 100 ms, sujeito a validação do circuito. |
| B06 · retorno K0 inválido | Inicie com o retorno alto enquanto a carga está desligada. Em ensaios separados, impeça o retorno alto no pulso e simule retorno preso em alto após o corte. | Retorno alto em repouso impede a partida. Ausência de retorno no pulso aciona o corte. Retorno alto persistente após o comando OFF trava o árbitro em até uma janela de 100 ms, mais a latência de amostragem. Registre também a queda física. |
| B07 · K0 independente | Com carga fictícia e o DevKit isolado do circuito de comando, aplique um comando mantido apenas na fixture, conforme o esquema do módulo K0. Outra captura com contato de canal simulado fechado. | O limite físico termina no prazo medido e a boia aberta interrompe a carga mesmo sob comando mantido. Sem rearmar até o comando voltar a baixo. |
| B08 · NVS | Após provisionar, corte a alimentação em momentos diferentes da reserva e do pulso. Faça o ensaio de registro ausente só com placa de teste ainda sem provisionamento. | A inicialização fica desligada, preserva o último registro válido ou recusa operar. Uma gravação sem confirmação nunca autoriza uma saída. |

### Checagens após reiniciar

- B03: anote `charged=C` e `starts=S` em `status` antes da reserva. Após `reserve basil`, confirme `C+1` e `S`. Após reset, confira os mesmos valores e `phase=Idle lock=HazardPresent` na primeira linha de estado. Envie `ack`, que deve ser recusado. Depois de `safe` e `ack`, envie `pulse` e espere `ERROR Policy(NoReservation)`, sem alteração dos contadores ou tensão na carga.
- B04: faça uma captura com reset por `EN` e outra com perda de alimentação do DevKit, cada uma com uma reserva nova. Confirme na captura que a carga estava energizada antes do corte e mantenha sua fonte ligada. Após cada reinício, os contadores devem mostrar `C+1` e `S+1` em relação ao início da tentativa, com `phase=Idle lock=HazardPresent`, sem novo pulso na carga. Registre o tempo do reset ou perda de alimentação até a queda da tensão na carga.
- B05: após cada abertura, registre o bloqueio no console e a queda de tensão na carga. Com as entradas novamente permissivas, reinicie. Confirme que `reserve basil` é recusado no boot e continua recusado depois de `safe`. Somente `ack` libera o intertravamento. Um `pulse` antes de uma nova reserva deve continuar recusado. Use o mesmo saldo como referência ao conferir todos os comandos recusados.
- B08: se o corte ocorreu antes da resposta serial, registre a tentativa como gravação sem confirmação. Use o que o console e a captura mostraram para comparar o registro recuperado com o anterior à tentativa. Registre o instante do corte em relação à transmissão do comando ou à borda do GPIO17. A captura externa por si só não determina em qual ponto a escrita interna do NVS foi interrompida.

B02 a B05 consomem pelo menos nove reservas (3 + 1 + 2 + 3). Planeje B03 a B05 juntos em uma placa provisionada com pelo menos seis reservas livres. Use outra placa de teste para B02 e para as repetições de B06 e B08 conforme o saldo. Preserve o mesmo NVS até concluir as comparações antes e depois de cada reinício.

### Registro

Para cada caso registre commit, hash SHA-256 do ELF gravado, revisão da DevKit e da fixture, fonte, carga, canais do instrumento, sequência do console, contadores antes/depois, tempos medidos e resultado. Anexe o log serial e a captura original. Falha de polaridade, pulso durante boot, carga ligada após corte, NVS ambíguo com operação liberada ou evidência ausente impede passar à bancada com bombas.
