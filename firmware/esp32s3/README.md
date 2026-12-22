# Firmware de bancada ESP32-S3

Alvo ESP32-S3 DevKitC-1 v1.1 com a pinagem da carrier R03. Usa o árbitro Rust compartilhado e persiste o débito e o bloqueio num único registro NVS, com versão de formato. A inicialização do NVS desabilita a limpeza automática em caso de erro. Cada reserva e cada partida são gravadas antes de armar a saída.

Este firmware só executa pulsos manuais curtos em carga fictícia. Ele não implementa leitura do FD10 no ADS1115, orçamento em volume ou diagnóstico real dos contatos. O GPIO21 é uma entrada de habilitação da fixture de bancada. A placa final ainda precisa de uma implementação para o diagnóstico de canais, sensores validados, limite físico independente e ensaios de corte.

## Compilar

Instale a toolchain Xtensa 1.100.0.0 com [espup](https://github.com/esp-rs/espup) e o linker `ldproxy` conforme o [guia esp-rs](https://github.com/esp-rs/esp-idf-template#prerequisites). Em Windows, inclua as ferramentas C++/MSVC para os build scripts. Carregue o ambiente que o espup gera. Na pasta deste firmware, execute:

```text
cargo +esp build --locked --release
```

Se usar um ambiente ESP-IDF ativado, use a versão 5.4.4 e mantenha o GCC que acompanha o SDK antes do GCC do espup no PATH. O espup fornece aqui a toolchain Rust e as bibliotecas Clang.

O executável ELF fica em `target/xtensa-esp32s3-espidf/release/smart-garden-esp32s3-bench` quando se usa o diretório padrão. O procedimento de flash e as capturas estão no [plano de bancada](../../verification/esp32s3-bench.md).
