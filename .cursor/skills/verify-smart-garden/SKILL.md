---
name: verify-smart-garden
description: Execute a CLI do BOM, confira o árbitro Rust contra TLA+ e teste a persistência do Smart Garden em processos separados.
---

# Verificar o Smart Garden

## Launch

Na raiz do repositório, com Node.js 24 e rustup, rode `cargo build --locked`. A ferramenta é um processo curto, sem servidor.

## Doctor

Rode `cargo run --locked --quiet -- --version`. A saída começa com `garden-bom` e o processo termina com código zero.

## Drive

Rode `node tools/verify.mjs`. O script usa os comandos reais `render` e `check`, confere a saída com o BOM do projeto e exercita o caminho de erro em arquivos isolados. Use o [mapa de funcionalidades](features/README.md) para revisar os cenários.

## Evidence

Abra `verification/evidence/verification.json` para ver o comando, seu código de saída, stdout e stderr. Em caso de erro, leia o registro da última execução e a falha que o script imprimiu. A verificação de bancada usa o plano em `verification/plan.md`; esta rotina verifica o software local.

## Cleanup

O script remove os arquivos temporários que criou e conserva a evidência. Cada execução grava um novo relatório no checkout que a iniciou.

## Helpers

Use `node tools/verify.mjs` para repetir os mesmos passos com a CLI e os testes de engenharia. Para mudanças no árbitro, rode também `node tools/verify-irrigation.mjs CAMINHO_DO_TLA2TOOLS.jar` conforme o [modelo formal](../../../verification/formal/README.md). Confira os grafos e o resumo em `verification/evidence/`. Atualize a skill e o mapa junto com cada mudança no comportamento exposto.
