# FMEA preliminar

Severidade qualitativa: **alta** inclui dano por água, superaquecimento ou tombamento. **Média** inclui degradação do cultivo, perda parcial de função ou de evidência. Ocorrência e detectabilidade serão classificadas após bancada e piloto.

| Modo de falha | Efeito | Severidade | Mitigação, detecção e risco residual | Ensaio |
|---|---|---|---|---|
| Bomba travada mecanicamente | Sobrecorrente, aquecimento, falta de água | Alta | Proteção seletiva, tempo máximo, monitorar corrente/evolução hídrica. Sem sensor de vazão, ausência de dose é inferida. | V02 V04 V05 |
| Bomba permanentemente comandada | Excesso de água, tanque seco | Alta | Corte K0 temporizado e permissivas físicas, fusível, vazamento e contenção. | V03 V08 |
| Contato de canal ou K0 soldado | Bomba errada ou mantida ligada | Alta | Diagnóstico do canal antes de dosar, K0 independente, monitorar retorno e trava. Falha dupla permanece no cenário de contenção. | V03 V08 |
| Sonda de solo defeituosa | Dose errada, proteção degradada | Alta | Detectar leitura inválida, ausência de resposta, teto de volume, duração, logs e inspeção. | V01 V05 |
| Tanque perfurado ou vazando | Danos ao móvel e eletrônica | Alta | Bacia contínua calculada e ensaiada, sonda no ponto baixo, gabinete elevado. | V08 |
| Mangueira desconectada | Água fora do vaso | Alta | Retenção mecânica, saída capturada pela bandeja, limite físico e teste também na posição de manutenção. | V03 V08 |
| Sifonamento | Fluxo sustentado após desligar | Alta | Descargas livres acima do nível máximo, fixação e ensaio de fluxo residual. | V04 V08 |
| Transbordamento/obstrução do dreno | Vazamento do conjunto | Alta | Boia alta, reserva para água residual, caminho passivo para bacia e limpeza. | V03 V08 |
| Fonte insuficiente ou queda de trilho | Reset, relés instáveis, aquecimento | Alta | Inrush medido, separação de retornos, fonte protegida e desligamento em brownout. | V02 |
| Reinicialização do ESP32 | Irrigação repetida ou pulso de boot | Alta | Drivers OFF, reserva persistente antes da dose, RTC e ensaio de watchdog/OTA. | V02 V05 V06 |
| Perda de Wi-Fi/servidor | Dashboard, alertas e amostras atrasados | Média | Controle local, fila crítica limitada, indicação de desatualização e reenvio deduplicado. | V06 V11 |
| Superaquecimento | Deformação, falha elétrica ou dano à planta | Alta | Dissipador metálico, limite de carga, respiro em zona seca, medição com iluminação na pior altura. | V02 V07 V09 |
| Falha de iluminação ou BH1750 saturado | Déficit/excesso de luz e dados inválidos | Média | Analisar lux antes/depois do acionamento, janela máxima e alarme de resposta. | V07 V12 |
| Erro de calibração | Irrigação cronicamente inadequada | Média | Versão por vaso, confirmação de parâmetros e validação em níveis diferentes. | V04 V05 V13 |
| Corrosão ou desconexão da sonda molhada | Vazamento invisível ou falsos alarmes | Alta | Excitação intermitente, diagnóstico de circuito aberto, ensaio de condensação e revisão periódica. | V01 V03 V08 |
| Peça impressa falha ou conjunto tomba | Queda da barra/vasos e derrame | Alta | Caminho estrutural metálico, batentes, retenções, carga e teste lateral. | V09 |
| Falha do RTC, armazenamento ou salto de data | Ciclo de luz ou orçamento incorreto | Alta | Validar relógio e persistência, manter limites conservadores e falhar seguro quando inválidos. | V05 V06 |
| Aviso ao OpenClaw falha ou duplica | Ação de manutenção atrasada ou repetida | Média | Fila transacional, idempotência dentro da janela, confirmação distinguida e estado no dashboard. | V11 |
