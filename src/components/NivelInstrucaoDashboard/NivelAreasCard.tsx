"use client";

import type { NivelEtapaCardProps } from "@/components/NivelInstrucaoDashboard/nivelEtapaCardProps";
import { NivelSemEtapaNotice } from "@/components/NivelInstrucaoDashboard/NivelEmptyNotice";
import {
  NIVEL_AREAS_TEXTS,
  NIVEL_ETAPA_TEXTS,
} from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTexts";
import { NIVEL_AREAS_COLOR } from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTheme";
import { ProtoCard, ProtoCardNotice } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import {
  ProtoHBarChart,
  type HBarLabelWidth,
  type HBarValueRoom,
} from "@/components/ProtoPanel/ProtoHBarChart";
import { protoInfoContent } from "@/components/ProtoPanel/ProtoRichParagraphs";
import type { HBarRow, HBarSize } from "@/features/panels/hbarChart";
import { formatAdultosEscala } from "@/features/panels/nivelInstrucao/nivelInstrucaoFormat";
import type { NivelInstrucaoSuperiorData } from "@/features/panels/nivelInstrucao/nivelInstrucaoSuperior";
import { withYear } from "@/features/panels/territorialFilters";

const TITLE = NIVEL_AREAS_TEXTS.title;

// Os nomes do Censo são longos ("Computação e Tecnologias da Informação e
// Comunicação (TIC)"): coluna larga e duas linhas, como no Figma.
const LABEL_WIDTH: HBarLabelWidth = { wide: 200, narrow: 120 };

// "1,32 Mi" passa dos 52 px padrão à direita da barra mais longa.
const VALUE_ROOM: HBarValueRoom = { wide: 60, narrow: 56 };

// Figma (`68:6655`): barra de 20 px a cada 30 px, 330 px para as 11 áreas.
// Com a linha padrão (34 px) o card crescia 44 px e, com ele, o mapa ao lado.
// Os nomes em duas linhas (2 × 14 px) ainda cabem nos 30 px.
const AREAS_SIZE: HBarSize = { row: 30, bar: 20 };

/**
 * Uma barra por área de formação, na ordem do banco (da maior para a menor).
 *
 * @example nivelAreasRows(superior)[0].label // "Negócios, administração e direito"
 */
export const nivelAreasRows = ({
  areas,
}: NivelInstrucaoSuperiorData): HBarRow[] =>
  areas.map((item) => ({
    label: item.area,
    value: item.total,
    color: NIVEL_AREAS_COLOR,
  }));

// INTENTIONAL: município sem a amostra do Censo por área de formação vem sem
// linhas; o card avisa em vez de desenhar um gráfico vazio. Sem ninguém com
// superior completo no recorte (`semSuperior`), o aviso diz isso, que é o
// motivo real, e não a falta de amostra.
const AreasEmpty = ({
  place,
  semSuperior,
}: {
  place: string;
  semSuperior: boolean;
}) =>
  semSuperior ? (
    <NivelSemEtapaNotice nivel="sup" placeYear={place} />
  ) : (
    <ProtoCardNotice tone="warn">
      Não há dados de áreas de formação para <b>{place}</b>.
    </ProtoCardNotice>
  );

/**
 * Card "Áreas de formação": adultos com superior completo em cada área, em
 * barras com os nomes em até duas linhas e os valores na escala da maior
 * ("1,32 Mi", "0,87 Mi").
 *
 * @example <NivelAreasCard data={superior} place="Nordeste" state="ok" onRetry={retry} />
 */
export const NivelAreasCard = ({
  data,
  place,
  ...status
}: Omit<NivelEtapaCardProps<NivelInstrucaoSuperiorData>, "nivel">) => {
  const chart = useSvgChart();
  const subtitle = withYear(place, data.filters.ano);
  const rows = nivelAreasRows(data);
  const maior = Math.max(0, ...rows.map((row) => row.value));

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={subtitle}
      kind="rank"
      bodyClassName="flex flex-col justify-center"
      actions={
        <>
          <ProtoCardInfo
            title={TITLE}
            text={protoInfoContent(NIVEL_AREAS_TEXTS.info)}
          />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      {rows.length ? (
        <ProtoHBarChart
          label={TITLE}
          rows={rows}
          valueLabel={NIVEL_ETAPA_TEXTS.sup.valueLabel}
          formatValue={(value) => formatAdultosEscala(value, maior, 2)}
          labelWidth={LABEL_WIDTH}
          valueRoom={VALUE_ROOM}
          size={AREAS_SIZE}
          wrapLabels
          svgRef={chart.ref}
        />
      ) : (
        <AreasEmpty place={subtitle} semSuperior={data.resumo?.adultos === 0} />
      )}
    </ProtoCard>
  );
};
