# Conceito industrial

Três vasos alinhados sobre uma base de cantos suaves, frente modular em PETG marfim fosco e travessas verde-fosco. Uma barra de luz baixa, apoiada pelas duas colunas traseiras, deixa a área de cultivo aberta. As tampas frontais ocultam água limpa e dreno. A tampa lateral dá acesso ao gabinete seco. A vista de serviço explicita a posição das zonas e a dupla contenção.

![Conceito e elevação](../renders/concept.png)

## Envelope e reservas

| Parâmetro | Proposta inicial |
|---|---|
| Volume exterior | 800 × 300 mm de base. Posição da barra ajustável de 650 a 900 mm em relação ao apoio. Postes no envelope máximo de 900 mm, com altura livre necessária acima e atrás. |
| Base | 242 mm de altura inicial para bandeja, tanques, espaço de retirada, desnível e passagem. Ajustar após medir comerciais. |
| Frente | Quatro segmentos nominais de 190 × 175 × 8 mm. As juntas coincidem com a linha estética da base. Portas e retenção serão detalhadas por vão após seleção dos tanques. |
| Bacia secundária | Reserva interna geométrica 735 × 265 × 62 mm, ~12,08 L brutos. Atravessa a base como peça contínua comercial ou termoformada. Meta ≥10 L líquidos e ≥1,2× inventário móvel; medir com todos os suportes instalados. |
| Calha | Reserva preliminar de caimento de 2% com duas águas ao dreno. O ponto baixo deve coincidir com a tampa do dreno e ter caminho secundário para a bacia. O slot representado é um envelope de descarga. Definir diâmetro útil e folga com o ensaio de drenagem. |
| K1C | 220 × 220 × 250 mm nominais. Envelope interno de projeto de 205 × 205 × 240 mm reservado para margem de fatiamento. |

O modelo OpenSCAD usa sólidos de reserva para verificar embalagem, módulos, alturas e interfaces. `mode="exploded"` afasta frente, vasos, calha e luminária. `mode="section"` permite ver a base sem a fachada. O ajuste disponível depende da altura da folhagem, do mapa de luz e das folgas térmicas. Cotas de fornecedores ficam em `measured` no JSON e começam vazias.

### Montagem e materiais

- Colunas e travessas metálicas absorvem vasos saturados, barra e esforços laterais. O fechamento é segmentado em peças substituíveis. A opção inicial é perfil de alumínio de canal com ajustes por trilho, fixação simétrica, batentes e retenção secundária da luminária. A seção, parafusos, comprimento e ancoragem dependem de massa e ensaio.
- PETG para acabamento, guias e gabinete quando o ensaio térmico permitir. ASA para acabamento com exposição solar relevante. ABS é alternativa em local ventilado e com temperatura de uso qualificada, com atenção ao empenamento. Dissipação e suporte da luminária são metálicos. Furos de acessórios recebem insertos de latão após ensaio de folga e arrancamento. Orientar camadas para carga principal no plano da peça e evitar concentração de tensão.
- A calha e a bacia são removíveis e com superfícies higienizáveis. Passagens de cabo e mangueira no alto deixam a bacia contínua. Nivelar base e prever pequena região de coleta normalmente seca com FD10. Prender descargas a suportes que levem um desprendimento plausível à contenção.
- Na Fase 5, fatiar cada peça na orientação funcional e levantar massa real de filamento, comprimento de perfil e ferragens. Usar cupom antes de encaixes. Os volumes comerciais do conceito são reservas para revisão de encaixe.
- Levantar centro de massa com tanques vazios e com vasos ou tanques removidos. Para força horizontal no topo, comparar o momento de tombamento `F × h` ao momento resistente `massa × g × distância horizontal ao pé`. O caso de maior altura pode requerer ancoragem mesmo quando o conjunto cheio é estável.

[Parâmetros](../parametric/dimensions.json) · [Montagem paramétrica](../parametric/assembly.scad) · [Ficha de medições](../../documentation/measurements.md)
