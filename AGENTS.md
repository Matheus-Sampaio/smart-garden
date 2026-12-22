# Verificação do Smart Garden

Para mudanças de comportamento, use a skill local [verify-smart-garden](.cursor/skills/verify-smart-garden/SKILL.md). Atualize o mapa de funcionalidades e execute o caminho real que mudou. Mantenha a lógica do árbitro no crate sem dependência de GPIO e NVS, e deixe o acesso à placa no firmware.

Execute `node tools/verify.mjs` para o software de host. Para mudanças no árbitro, compare as transições com TLC usando `node tools/verify-irrigation.mjs CAMINHO_DO_JAR`. Mudanças no firmware exigem o build Xtensa; resultados de GPIO e NVS físico exigem as capturas do plano de bancada. Relate os níveis de evidência que efetivamente rodaram.
