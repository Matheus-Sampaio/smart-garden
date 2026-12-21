# Registro de engenharia

| ID | Decisão ou premissa | Justificativa e condição de revisão |
|---|---|---|
| D01 | ESPHome no ESP32-S3 e controle local | Sensores e periféricos reaproveitáveis. FSM e persistência críticas em componente C++ local se YAML dificultar execução determinística e testes. Avaliar PlatformIO independente se a integração ESPHome impedir controle testável ou recuperação. V05–V06. |
| D02 | MQTT no LXC dedicado | Tópicos com versão, baixo acoplamento e operação em LAN. A API nativa é alternativa de diagnóstico futuro; a supervisão definida usa MQTT. V11. |
| D03 | OpenClaw recebe eventos de alerta | Fila local, idempotência e gateway com rota restrita. O canal será confirmado antes de envio real. V11. |
| D04 | Carrier com DevKit, módulos e cargas DC | Menor risco de RF e reaproveitamento dos módulos. Integrar chips na placa só após evidências de custo/espaço. V01–V03 V10. |
| D05 | Usar relés existentes como canais, com corte físico comum | Relé fornece desligamento desenergizado, enquanto K0 limita a energia de falha. Considerar MOSFET por canal se o módulo falhar em corrente, durabilidade ou diagnóstico. V02–V03. |
| D06 | Uma bomba por planta | Cada rota calibra vazão independente e simplifica serviço. Uma bomba com válvulas adicionaria falhas comuns e limpeza do manifold. V04. |
| D07 | Perfis metálicos + acabamento modular FDM | O caminho estrutural e a contenção independem de vedação e fluência de polímero. Avaliar ganho de altura ou profundidade após medir tanques e centragem. V08–V09. |
| D08 | Um BH1750 no piloto | Medição na copa e compensação da barra por altura. Prever extensão de interface se V07 mostrar necessidade de leitura ambiente independente. |
| D09 | RTC a bateria | Preserva calendário após perda total de energia offline, necessário para fotoperíodo e orçamentos. V06. |
| D10 | Limites de dose em volume estimado e duração | Sem aquisição antecipada de balança permanente ou sensor de vazão. Validar a curva por pesagem no comissionamento. V04 V13. |
| D11 | Contenção de 10 L líquidos como piso de projeto | A soma nominal dos tanques é 8 L. A aceitação usa também 1,2× o inventário móvel real, com volumes residuais e deslocamentos. V08. |
| D12 | PETG no acabamento, ASA para exposição específica | Confirmar propriedades do filamento, temperatura real, orientação das camadas e cupons. V07 V09. |
| D13 | AHT10 em barramento I²C dedicado | Cumpre a exigência da Aosong usando o segundo controlador I²C do ESP32-S3. V01 V12. |

## Pendências que condicionam os gates

| ID | Dependência | Gate |
|---|---|---|
| P01 | Etiqueta de fonte, P4, revisão do módulo de relés e topologia de entrada | Energização com cargas, pinagem final e compra da proteção |
| P02 | Faixas e impedâncias das sondas, pull-ups e comportamentos na perda de alimentação | Front-end, pinagem definitiva, esquemático e PCB |
| P03 | Corrente, inrush e curva da bomba, supressão e diagnóstico de falha de contato | Proteção, cronômetro K0, chicote e carrier |
| P04 | Modelo da luminária, espectro, inrush e distribuição medida na copa | Seleção de fonte, chave e geometria |
| P05 | Medidas reais dos tanques, vasos, módulos, boias e mangueiras, mais massa saturada e acesso | CAD, estabilidade, STL/STEP e lista de hardware |
| P06 | Volume móvel, drenagem residual, volume líquido da bacia e ensaio de vias de fuga | Operação desacompanhada |
| P07 | Inventário ao vivo do Proxmox e OpenClaw, suporte do hook e destino autorizado | Implantação e teste de entrega |
| P08 | Calibrações de substratos, curvas hidráulicas, janela luminosa e teste local por 48 h | Piloto integrado |

## Gestão de configuração

Controlar por Git requisitos, fontes, matriz, contratos, parâmetros, scripts, CAD e firmware. Registrar modelo, SKU, lote, revisão e foto dos módulos em cada evidência. Identificar bancada pela revisão do firmware, BOM e parâmetros. Mudanças de magnitude ou polaridade exigem análise dos requisitos e ensaios afetados antes de regenerar entregáveis. Arquivos de fabricação posteriores serão agrupados por revisão e vinculados à aprovação de esquemas, footprints, montagem e parâmetros. Manter credenciais de LAN fora do repositório.
