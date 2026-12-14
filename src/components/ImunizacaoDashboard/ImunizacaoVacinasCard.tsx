"use client";

import type { ImunizacaoCardProps } from "@/components/ImunizacaoDashboard/imunizacaoCardProps";
import {
  IMUNIZACAO_CARD_TITLES,
  IMUNIZACAO_INFO,
} from "@/components/ImunizacaoDashboard/imunizacaoTexts";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoHBarChart } from "@/components/ProtoPanel/ProtoHBarChart";
import { formatPercent } from "@/features/panels/format";
import type { HBarRow } from "@/features/panels/hbarChart";
import type { CoberturaVacina } from "@/features/panels/imunizacao/imunizacaoPanel";

const TITLE = IMUNIZACAO_CARD_TITLES.vacinas;

// Rosa das barras do Figma ("Rectangle" #FD6C76).
const BAR_COLOR = "#FD6C76";

// O Figma dá 157 px aos nomes ("Tríplice viral · 1ª dose") e cerca de 115 px
// ao valor com a meta ("102,86% (Meta: 90%)"). IMPORTANT: medido no
// navegador, o maior nome do banco ("Polio Injetável (VIP)(Reforço)") tem
// ~171 px e o valor com a meta ("115,18% (Meta: 95%)") ~129 px, mais 6 de
// folga; abaixo disso o texto sai do SVG e a imagem baixada o corta. Os 192
// px são os 30 caracteres desse nome na estimativa de `fitHBarLabel` (6,4 px
// cada), para ele não ganhar "…"; no celular, os nomes curtos têm até 18.
const LABEL_WIDTH = { wide: 192, narrow: 118 } as const;
const VALUE_ROOM = 140;

const formatCobertura = (value: number) => formatPercent(value, 2);

// IMPORTANT: sem a linha de 100% (feedback dos painéis, 12/2026), a escala
// ainda vai até 100%. Sem o piso, num recorte com todas as vacinas abaixo
// disso a maior barra encheria o trilho e pareceria cobertura completa.
const SCALE_FLOOR = 100;

// Nomes curtos para o celular, pelo nome exato da vacina no banco (conferidos
// em 01/12/2026, 2024 e 2025). Vacina nova ou renomeada mostra o nome inteiro.
const SHORT_LABELS: Record<string, string> = {
  "Polio Injetável (VIP)(Reforço)": "VIP (reforço)",
  "Tríplice Viral - 1° Dose": "Tríplice viral 1ª",
  "Tríplice Viral - 2° Dose": "Tríplice viral 2ª",
  "Meningo C (1° Reforço)": "Meningo C (ref.)",
  "Pneumo 10 (1° Reforço)": "Pneumo 10 (ref.)",
  "Hepatite B (<= 2 dias)": "Hep. B (≤ 2 dias)",
  "Hepatite B (< 30 Dias)": "Hep. B (< 30 dias)",
  "Hepatite B (<= 1 dia)": "Hep. B (≤ 1 dia)",
  "Polio Injetável (VIP)": "VIP",
  "Penta (DTP/HepB/Hib)": "Penta",
  "Polio Oral Bivalente": "VOP",
  "Hepatite A Infantil": "Hepatite A",
  "DTP (1° Reforço)": "DTP (reforço)",
};

const vacinaRows = (vacinas: CoberturaVacina[]): HBarRow[] =>
  vacinas.map(({ vacina, cobertura }) => ({
    label: vacina,
    shortLabel: SHORT_LABELS[vacina],
    value: cobertura,
    color: BAR_COLOR,
  }));

// "(Meta: 95%)" depois do valor; vacina sem meta no banco fica sem nota (o
// Figma mostra "(Meta: %)" nesse caso).
const metaNote = (vacinas: CoberturaVacina[]) => {
  const metas = new Map(vacinas.map(({ vacina, meta }) => [vacina, meta]));

  return (row: HBarRow) => {
    const meta = metas.get(row.label);

    return meta == null ? null : `(Meta: ${formatPercent(meta, 0)})`;
  };
};

/**
 * Card "Cobertura vacinal por tipo de vacina": uma barra por vacina, da maior
 * cobertura para a menor, com a meta ao lado do valor. Sem a linha tracejada
 * em 100%, que confundia o leitor (feedback dos painéis, 12/2026).
 *
 * @example <ImunizacaoVacinasCard data={panel} place="Nordeste · 2025" state="ok" onRetry={retry} />
 */
export const ImunizacaoVacinasCard = ({
  data,
  place,
  ...status
}: ImunizacaoCardProps) => {
  const chart = useSvgChart();

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={place}
      kind="rank"
      actions={
        <>
          <ProtoCardInfo title={TITLE} text={IMUNIZACAO_INFO.vacinas} />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      <ProtoHBarChart
        label={TITLE}
        rows={vacinaRows(data.vacinas)}
        valueLabel="Cobertura vacinal"
        formatValue={formatCobertura}
        note={metaNote(data.vacinas)}
        valueRoom={VALUE_ROOM}
        labelWidth={LABEL_WIDTH}
        scaleFloor={SCALE_FLOOR}
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};
