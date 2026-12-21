# Verificação da revisão Q01

Quinze verificações passaram, seis do pacote de cotação e nove da Fase 1. A Q01 redesenhada mantém 88 referências e 44 redes. As vistas por bloco mostram as ligações entre componentes com fios e junções.

- **ERC nativo no KiCad 10.0.8:** zero erros e zero avisos no [relatório do esquema](erc-kicad.json). O fusível candidato F1 teve seu encapsulamento alterado para o footprint 1206 existente na biblioteca. A corrente nominal candidata continua em 1 A, a confirmar em bancada.
- **Integridade elétrica:** conjuntos de pinos das 44 redes com mais de um terminal no [XML extraído pelo KiCad](netlist-kicad.xml) coincidem com os do [registro de projeto](../netlist.txt). O teste lê o esquema gerado e recompõe a conectividade geométrica dos fios, os rótulos entre blocos e as marcas de desconexão.
- **Placa de cotação:** duas camadas e contorno de 100 × 80 mm. O [DRC nativo do contorno](drc-contorno-kicad.json) teve zero violações, pois verifica apenas a geometria presente. A revisão de footprints contra peças físicas e o DRC de roteamento seguem para a liberação.
- A ferramenta CLI emitiu avisos de acesso ao registro HKCU do Windows. Os comandos concluíram e os relatórios foram gravados.
- O estágio externo que corta a potência das bombas e diagnostica contatos de relé permanece em aberto. Testar esse estágio junto à placa antes de operação em água.
