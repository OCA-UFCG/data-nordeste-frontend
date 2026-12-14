"use client";

import type { FneCardProps } from "@/components/FneDashboard/FneChartCards";
import { FNE_CARD_INFO } from "@/components/FneDashboard/fneCardInfo";
import {
  FNE_CARD_TITLES,
  FNE_NO_CONTRACTS,
} from "@/components/FneDashboard/fneCardTexts";
import {
  ProtoCard,
  ProtoInlineNotice,
} from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import { ProtoCardMenu } from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoStatCards } from "@/components/ProtoPanel/ProtoStatCards";
import type { FneVisao } from "@/features/panels/fne/fneFilters";
import {
  FNE_FORMATTERS,
  FNE_TOTAL_FORMATTERS,
} from "@/features/panels/fne/fneLabels";
import type { FneHighlight } from "@/features/panels/fne/fnePanel";
import { describeFneSelection } from "@/features/panels/fne/fneSelection";

/**
 * Card "Total de contratações": o número inteiro da aba, com o recorte
 * embaixo.
 *
 * @example <FneTotalCard data={panel} visao="valor" state="ok" onRetry={retry} />
 */
export const FneTotalCard = ({ data, visao, state, onRetry }: FneCardProps) => {
  const title = FNE_CARD_TITLES[visao].total;

  return (
    <ProtoStatCards
      label={title}
      variant="hero"
      cells={[
        {
          icon: "fneGrowth",
          label: title,
          value: FNE_TOTAL_FORMATTERS[visao](data.totais[visao]),
          caption: describeFneSelection(data),
          info: FNE_CARD_INFO[visao].total,
        },
      ]}
      state={state}
      onRetry={onRetry}
    />
  );
};

// Tabela `.ru-top` do Rua, com a 2ª linha de cabeçalho "Destaque para".
const CELL = "px-2 py-2 text-left align-middle";
const HEAD = "px-2 py-2 text-left font-medium whitespace-nowrap";
const NUMBER =
  "text-right [font-variant-numeric:tabular-nums] whitespace-nowrap";

const DESTAQUE_LABEL: Record<FneVisao, string> = {
  quantidade: "Quant.",
  valor: "Valor",
};

const RankingHead = ({ visao }: { visao: FneVisao }) => (
  <thead className="sticky top-0 z-[1] bg-white">
    <tr>
      <td colSpan={2} />
      <th
        scope="colgroup"
        colSpan={4}
        className={`${HEAD} bg-[#F4F3F4] text-center text-grey-1100`}
      >
        Destaque para
      </th>
    </tr>
    <tr className="border-b border-[#DCDBDC] text-grey-800">
      <th scope="col" className={`${HEAD} w-[30%]`}>
        Município
      </th>
      <th
        scope="col"
        aria-sort="descending"
        className={`${HEAD} text-right text-grey-1100`}
      >
        Total <span aria-hidden="true">↓</span>
      </th>
      <th scope="col" className={HEAD}>
        Setor
      </th>
      <th scope="col" className={HEAD}>
        Finalidade
      </th>
      <th scope="col" className={HEAD}>
        Programa
      </th>
      <th scope="col" className={`${HEAD} text-right`}>
        {DESTAQUE_LABEL[visao]}
      </th>
    </tr>
  </thead>
);

const RankingRow = ({
  item,
  rank,
  visao,
}: {
  item: FneHighlight;
  rank: number;
  visao: FneVisao;
}) => (
  <tr className="border-b border-[#EFEFEF]">
    <th scope="row" className={`${CELL} font-normal`}>
      <span className="flex gap-2">
        <span className="w-5 flex-none">{rank}º</span>
        <span>
          <b className="block font-semibold">{`${item.nome}-${item.uf}`}</b>
          <span className="text-grey-800">{item.cdMun}</span>
        </span>
      </span>
    </th>
    <td className={`${CELL} ${NUMBER} font-semibold`}>
      {FNE_FORMATTERS[visao](item.total)}
    </td>
    <td className={CELL}>{item.setor}</td>
    <td className={CELL}>{item.finalidade}</td>
    <td className={CELL}>{item.programa}</td>
    <td className={`${CELL} ${NUMBER}`}>
      {FNE_FORMATTERS[visao](item.destaque)}
    </td>
  </tr>
);

const RankingTable = ({
  items,
  visao,
  caption,
}: {
  items: FneHighlight[];
  visao: FneVisao;
  caption: string;
}) => (
  <>
    {/* INTENTIONAL: no computador a coluna acaba com o mapa e a tabela rola
        dentro dela; no celular, a altura é fixa. */}
    <div
      tabIndex={0}
      aria-label={`${caption}: role para ver a tabela inteira`}
      className="min-h-0 flex-1 overflow-auto focus-visible:outline-2 focus-visible:outline-(--proto-accent) max-[1000px]:max-h-[28rem]"
    >
      <table className="w-full border-collapse max-[700px]:min-w-[560px] text-xs leading-4 text-[#292829]">
        <caption className="sr-only">{caption}</caption>
        <RankingHead visao={visao} />
        <tbody>
          {items.map((item, index) => (
            <RankingRow
              key={item.cdMun}
              item={item}
              rank={index + 1}
              visao={visao}
            />
          ))}
        </tbody>
      </table>
    </div>
    <p className="mt-3 text-xs text-grey-800 min-[701px]:hidden">
      Deslize a tabela para o lado para ver o destaque →
    </p>
  </>
);

/**
 * Card do top 20 ("20 municípios com mais operações..." ou "...com maior
 * valor total...", conforme a aba): os 20 maiores do recorte e, em
 * "Destaque para", a combinação de setor, finalidade e programa que mais
 * pesa em cada um.
 *
 * @example <FneRankingCard data={panel} visao="quantidade" state="ok" onRetry={retry} />
 */
export const FneRankingCard = ({ data, visao, ...status }: FneCardProps) => {
  const title = FNE_CARD_TITLES[visao].ranking;
  const subtitle = describeFneSelection(data);
  const items = data.destaques[visao];

  return (
    <ProtoCard
      {...status}
      title={title}
      subtitle={subtitle}
      kind="rank"
      bodyClassName="flex min-h-0 flex-col"
      actions={
        <>
          <ProtoCardInfo title={title} text={FNE_CARD_INFO[visao].ranking} />
          <ProtoCardMenu title={title} />
        </>
      }
    >
      {items.length ? (
        <RankingTable
          items={items}
          visao={visao}
          caption={`${title} · ${subtitle}`}
        />
      ) : (
        <ProtoInlineNotice>{FNE_NO_CONTRACTS}</ProtoInlineNotice>
      )}
    </ProtoCard>
  );
};
