# Checar BOM

## Sub-features

Conferir se um BOM já renderizado corresponde à fonte JSON.

## How to get to it (user POV)

Rode `cargo run --locked -- check electronics/bom/bom.json electronics/bom/bom.md`. Código zero indica que a comparação passou.

## Driving it with the verification script

`node tools/verify.mjs` roda o comando com o BOM versionado e com um arquivo desatualizado no diretório temporário.

## Gotchas

Um BOM desatualizado retorna código 1, informa a divergência em stderr e preserva o arquivo original.
