# ESP32-S3 em bancada

## Sub-features

Gravar o ledger em NVS, manter as saídas desligadas no boot e medir o corte K0.

## How to get to it (user POV)

Compile o [firmware de bancada](../../../../firmware/esp32s3/README.md) e abra seu console USB–UART conforme o [plano](../../../../verification/esp32s3-bench.md).

## Driving it with the bench fixture

Execute os casos B01 a B08 e guarde a saída serial e as capturas acompanhadas da revisão física, do commit e do hash SHA-256 do ELF gravado. Compare os contadores e as recusas de comando antes e depois do reset. Confirme níveis de comando, realimentação e tensão real da carga.

## Gotchas

O teste no PC cobre a máquina lógica e a ordem de comandos da interface. Ele não mede tensão, transientes de boot, os contatos de K0 nem a sobrevivência do NVS a cortes físicos.
