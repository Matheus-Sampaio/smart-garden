# Modelo formal do árbitro de irrigação

O modelo TLA+ cobre a arbitragem descrita na [arquitetura](../../system_architecture/architecture.md) e as propriedades dos requisitos F01, F05 e N02 da [matriz](../../requirements/traceability.json). Pedidos automáticos e manuais passam pela mesma ação de reserva. Cada reserva consome uma unidade do orçamento antes que uma saída possa ser armada.

O TLC explora todas as sequências alcançáveis da configuração com três plantas e três unidades de orçamento. As propriedades verificadas são a exclusão mútua das bombas, a ausência de saída ou reserva com falha ativa ou travada, a existência de uma reserva para cada partida e a impossibilidade de recuperar orçamento ao reiniciar ou cancelar uma dose. Uma falha cancelada exige normalização da causa e reconhecimento explícito. O reinício desliga as saídas e descarta reservas pendentes, preservando o débito e o bloqueio.

Use Java 21, Node.js 24 e o executável [TLC 1.8.0](https://github.com/tlaplus/tlaplus/releases/tag/v1.8.0):

```text
node tools/verify-irrigation.mjs /caminho/tla2tools.jar
```

O script também compila e executa um explorador que chama a API pública do árbitro Rust. Ele compara o estado inicial, o conjunto de estados alcançáveis e as transições rotuladas dos dois grafos. A comparação exclui transições que mantêm o mesmo estado e falha se existir uma transição presente em apenas um dos lados. O explorador também confere que eventos rejeitados deixam o árbitro intacto.

As evidências ficam em `verification/evidence/`: relatório do TLC, grafo DOT do modelo, grafo TSV de Rust e resumo em `irrigation-conformance.txt`.

O modelo abstrai relógio, sensores, concorrência de interrupções, duração da dose, desgaste físico, prioridade, reinício diário e falhas de persistência. O evento `Restart` representa um reinício lógico e preserva o débito em memória. O [simulador de persistência](../../.cursor/skills/verify-smart-garden/features/reboot.md) usa processos separados para testar o controlador que envolve o núcleo e aplica regras adicionais de segurança na inicialização. A ligação com a placa ainda requer um armazenamento que sobreviva a cortes de energia e ensaios físicos de GPIO e intertravamento.
