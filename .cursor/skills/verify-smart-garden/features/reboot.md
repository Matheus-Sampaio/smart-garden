# Recuperar após reinício

## Sub-features

Restaurar débito sem retomar a dose, recuperar com o bloqueio fechado, cortar saídas em falha de gravação e recusar um registro ausente ou incompleto.

## How to get to it (user POV)

Inicialize um diário descartável com `cargo run --locked -p garden-irrigation --example reboot_sim -- init CAMINHO`. Use `run CAMINHO` no lugar de `init CAMINHO` para abrir o simulador. Envie uma linha por comando, por exemplo `safe`, `ack`, `reserve basil`, `start`, `trip` ou `power-cut`. Um novo processo usa o mesmo diário.

## Driving it with the verification script

Rode `node tools/verify.mjs`. A rotina inicia processos separados, injeta falhas antes da escrita, no meio da escrita e depois da sincronização, e confere o diário e as saídas observáveis. Também esgota o saldo do simulador com três reservas separadas por reinícios e confirma que nenhuma é retomada, que uma quarta reserva é recusada e que a bomba permanece desligada. O relatório `verification/evidence/verification.json` contém a entrada e a saída de cada processo. A rotina limpa os diários descartáveis.

## Gotchas

`safe` representa uma leitura nova que confirmou os sensores. O exemplo usa arquivos do PC e não comanda GPIO. O TLC verifica o núcleo lógico separado; os testes do simulador verificam a camada de persistência.

Ao falhar a gravação de uma partida já reservada, a saída simulada fica desligada. No próximo processo, uma falha antes da escrita conserva o débito sem incrementar `starts`; uma falha após sincronizar conserva também a partida contabilizada. Um registro truncado é recusado no boot. Nos registros válidos, o boot restaura o bloqueio e exige nova reserva mesmo após `safe` e `ack`.
