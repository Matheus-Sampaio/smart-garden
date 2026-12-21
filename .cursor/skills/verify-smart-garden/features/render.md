# Gerar BOM

## Sub-features

Gerar a tabela, separar os estados de aquisição e rejeitar dados inválidos.

## How to get to it (user POV)

Na raiz, rode `cargo run --locked -- render electronics/bom/bom.json` para receber o Markdown no terminal.

## Driving it with the verification script

`node tools/verify.mjs` captura a saída da CLI, compara com o BOM versionado e tenta renderizar duas fontes inválidas.

## Gotchas

A comparação ignora apenas a diferença entre LF e CRLF. IDs duplicados e quantidades zero devem terminar com status 1.
