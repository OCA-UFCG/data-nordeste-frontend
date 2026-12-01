"use client";

import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import { ProtoCardMenu } from "@/components/ProtoPanel/ProtoCardMenu";
import type { RuaCardProps } from "@/components/RuaDashboard/ruaCardProps";
import { formatRuaPessoasCompact } from "@/components/RuaDashboard/ruaFormat";
import {
  RUA_CARD_INFO,
  RUA_CARD_TITLES,
} from "@/components/RuaDashboard/ruaTexts";
import type { RuaPanelData } from "@/features/panels/rua/ruaPanel";
import { withYear } from "@/features/panels/territorialFilters";
import { describeSelectedTerritory } from "@/features/panels/territorialOptions";
import {
  describeTerritorialPlace,
  dropSelectedMunicipios,
} from "@/features/panels/territorialPlace";

const TITLE = RUA_CARD_TITLES.ranking;

// Classes da tabela `.ru-top` do protótipo: cabeçalho cinza, linhas de 40 px
// zebradas e o total do recorte no rodapé, com a borda mais grossa.
const CELL = "h-10 px-3 text-left whitespace-nowrap";
const HEAD_CELL = "h-9 px-3 text-left font-medium whitespace-nowrap";
const NUMBER = "[font-variant-numeric:tabular-nums]";

const RankingHead = () => (
  <thead>
    <tr className="border-b border-[#DCDBDC] text-grey-800">
      <th scope="col" className={`${HEAD_CELL} w-[22%]`}>
        Posição
      </th>
      <th scope="col" className={HEAD_CELL}>
        Município
      </th>
      <th
        scope="col"
        aria-sort="descending"
        className={`${HEAD_CELL} w-[30%] text-grey-1100`}
      >
        Pessoas <span aria-hidden="true">↓</span>
      </th>
    </tr>
  </thead>
);

const RankingRows = ({ data }: { data: RuaPanelData }) => (
  <tbody>
    {data.ranking.top.map((municipio, index) => (
      <tr
        key={municipio.cdMun}
        className="border-b border-[#EFEFEF] even:bg-[#F4F3F4]"
      >
        <td className={CELL}>{index + 1}º</td>
        <th scope="row" className={`${CELL} truncate font-normal`}>
          {municipio.nome}
        </th>
        <td className={`${CELL} ${NUMBER}`}>
          {formatRuaPessoasCompact(municipio.pessoas)}
        </td>
      </tr>
    ))}
  </tbody>
);

const RankingTotal = ({
  recorte,
  total,
}: {
  recorte: string;
  total: number;
}) => (
  <tfoot>
    <tr className="border-t-2 border-[#DCDBDC] font-medium">
      <th scope="row" colSpan={2} className={`${CELL} font-medium`}>
        {recorte}
      </th>
      <td className={`${CELL} ${NUMBER}`}>{formatRuaPessoasCompact(total)}</td>
    </tr>
  </tfoot>
);

/**
 * Card "Top 5 cidades com mais pessoas em situação de rua" (`.ru-top` do
 * protótipo): os cinco municípios do estado ou da área e, no rodapé, o total
 * do recorte. Ignora o Município do filtro, por isso o subtítulo não o nomeia.
 *
 * @example <RuaRankingCard data={panel} state="ok" onRetry={retry} />
 */
export const RuaRankingCard = ({
  data,
  ...status
}: Omit<RuaCardProps, "place">) => {
  const recorte = dropSelectedMunicipios(data);
  const subtitle = withYear(
    describeTerritorialPlace(recorte),
    data.filters.ano,
  );

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={subtitle}
      kind="rank"
      actions={
        <>
          <ProtoCardInfo title={TITLE} text={RUA_CARD_INFO.ranking} />
          <ProtoCardMenu title={TITLE} />
        </>
      }
    >
      <table className="w-full table-fixed border-collapse text-xs leading-4 text-[#292829]">
        <caption className="sr-only">{`${TITLE} · ${subtitle}`}</caption>
        <RankingHead />
        <RankingRows data={data} />
        <RankingTotal
          recorte={describeSelectedTerritory(recorte)}
          total={data.ranking.total}
        />
      </table>
    </ProtoCard>
  );
};
