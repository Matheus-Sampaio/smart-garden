# Arbitrar doses

## Sub-features

Reservar orçamento para um vaso, iniciar ou encerrar a dose, interromper em falha e exigir reconhecimento após a causa ser normalizada.

## How to get to it (user POV)

O integrador envia eventos a `Arbiter::apply` no núcleo Rust e observa `phase()` e `interlock()`. O exemplo `cargo run --locked -p garden-irrigation --example state_graph` exercita essa API sem microcontrolador.

## Driving it with the verification script

Rode `node tools/verify-irrigation.mjs CAMINHO_DO_TLA2TOOLS.jar`. O comando usa o TLC para enumerar o modelo, executa o árbitro e compara o estado inicial, os estados alcançáveis e as transições rotuladas que mudam de estado. Procure os grafos e o resumo em `verification/evidence/`.

## Gotchas

A configuração de conformidade tem três plantas e três unidades de orçamento. A execução não comanda GPIO nem comprova persistência ou corte físico após perda de energia.
