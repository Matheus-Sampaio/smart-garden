# Smart Garden

Projeto de irrigação e iluminação para três vasos residenciais, com prioridade para o manjericão. Esta etapa reúne os [requisitos funcionais, não funcionais e de interface](requirements/traceability.json). A matriz já registra os IDs de verificação previstos para cada requisito.

A [arquitetura do sistema](system_architecture/architecture.md) descreve o controle local da irrigação e da iluminação. O [contrato MQTT](supervision/mqtt-contract.json) descreve os comandos e eventos, e o [conceito mecânico](mechanical/drawings/concept.md) reúne as reservas de espaço e a montagem paramétrica.

A etapa de eletrônica reúne [pinagem e revisão elétrica](electronics/schematics/electrical-review.md), [lista de materiais](electronics/bom/bom.md) e a [placa R03 no KiCad](electronics/kicad/SmartGarden-R03/README.md). A R03 é um pacote para cotação. A liberação para fabricação depende dos ensaios de bancada.
