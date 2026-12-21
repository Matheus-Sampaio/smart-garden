# Documentação primária consultada

Referências consultadas em 1 de dezembro de 2026. Quando o documento está espelhado, a autoria continua sendo do fabricante. A documentação dos CIs fundamenta a interface lógica. Breakouts, módulos e variantes físicas serão auditados individualmente.

| ID | Documento | O que usar na revisão |
|---|---|---|
| E1 | [Espressif · DevKitC-1 v1.1](https://docs.espressif.com/projects/esp-idf/en/v5.2.1/esp32s3/hw-reference/esp32s3/user-guide-devkitc-1.html) | Código N8R2, J1/J3, opções de alimentação mutuamente exclusivas e revisão da placa. |
| E2 | [Espressif · ESP32-S3](https://www.espressif.com/sites/default/files/documentation/esp32-s3_datasheet_en.pdf) | Alimentação, GPIO, straps, USB nativo e limites do chip. |
| E3 | [TI · ADS1115 Rev. E](https://www.ti.com/lit/ds/symlink/ads1115.pdf) | Alimentação, PGA, tensão de entrada, impedância, filtros e endereços. |
| E4 | [ROHM · BH1750FVI, datasheet espelhado](https://cdn.velleman.eu/downloads/29/infosheets/bh1750fvi-e_datasheet.pdf) | Alimentação do CI, endereços 0x23/0x5C, tempos de medição e sensibilidade espectral. |
| E5 | [Aosong · AHT10](https://www.aosong.com/userfiles/files/media/AHT10%E8%A7%84%E6%A0%BC%E4%B9%A6v1_0_181213.pdf#page=6) | Tensão, 0x38, inicialização e exigência de barramento dedicado na seção de interface. |
| E6 | [Songle · SRD, datasheet espelhado](https://docs.baud-dance.com/assets/files/%E7%BB%A7%E7%94%B5%E5%99%A8SRD-5VDC-SL-C-70ce928566405a30bf507703caa472bf.pdf) | Bobina de 5 V, versão L de 0,36 W e contato reversível C. A folha descreve o relé unitário. |
| E7 | [onsemi · BC337](https://www.onsemi.com/download/data-sheet/pdf/bc337-fsc-d.pdf) | Pinagem do componente onsemi, saturação e corrente de base. |
| E8 | [Vishay · 1N4001 a 1N4007](https://www.vishay.com/docs/88503/1n4001.pdf) | Corrente, surto e limites térmicos da família de retificadores. |
| E9 | [Analog Devices · DS3231](https://www.analog.com/media/en/technical-documentation/data-sheets/ds3231.pdf) | Interface 0x68, bateria de respaldo e indicador de oscilador parado. |
| M1 | [Creality · K1C](https://www.creality.com/compare/compare-k1-flagship-series) | Envelope nominal de impressão. |
| S1 | [ESPHome · MQTT](https://esphome.io/components/mqtt/) · [FAQ](https://esphome.io/guides/faq/) · [DS3231](https://esphome.io/components/time/ds3231/) | TLS, disponibilidade, reinicialização por perda de rede e componentes RTC. Fixar versão e compilar na Fase 3. |
| S2 | [Eclipse Mosquitto · configuração](https://mosquitto.org/man/mosquitto-conf-5.html) | ACLs, autenticação, TLS e persistência. |
| S3 | [OpenClaw · webhooks](https://docs.openclaw.ai/automation/cron-jobs/webhooks) · [Referência de hooks](https://docs.openclaw.ai/gateway/config-hooks) | Autenticação, entrega, replay e limites da confirmação HTTP. Confirmar compatibilidade com a versão instalada. |
| S4 | [Proxmox VE Administration Guide](https://pve.proxmox.com/pve-docs/pve-admin-guide.pdf) | LXC, contêiner não privilegiado e gestão via `pct`. |
| A1 | [University of Minnesota Extension · manjericão](https://extension.umn.edu/garden-and-home/yard-and-garden/yard-and-garden-problems/growing-basil) · [University of Maryland Extension · ervas em vasos](https://www.extension.umd.edu/resource/growing-herbs-containers-and-indoors) | Drenagem e manejo por espécie. Os limiares serão obtidos no substrato real. |

**Lacunas de identificação.** JT100, CS12-PRO e FD10/HW-038 aparecem como designações comerciais sem documentação primária inequívoca da revisão adquirida. Para cada lote, obter marca, SKU, fabricante e desenho ou datasheet. Medir alimentação, corrente, saída e comportamento relevantes mesmo quando houver ficha de vendedor. As duas boias, o módulo de quatro relés, a fonte, o jack e a luminária também dependem da unidade real.
