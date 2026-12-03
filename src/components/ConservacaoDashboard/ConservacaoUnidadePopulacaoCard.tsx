"use client";

import { ProtoCard, ProtoCardNotice } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoHBarChart } from "@/components/ProtoPanel/ProtoHBarChart";
import type { ConservacaoUnidadeCardProps } from "@/components/ConservacaoDashboard/conservacaoUnidadeCardProps";
import {
  UC_CARD_INFO,
  UC_CARD_TITLES,
  UC_NOTICES,
} from "@/components/ConservacaoDashboard/conservacaoUnidadeTexts";
import { formatPessoas } from "@/features/panels/format";
import {
  UC_POPULACAO_TAMANHO,
  ucPopulacaoFaltante,
  ucPopulacaoRows,
} from "@/features/panels/conservacao/conservacaoUnidadeFormat";
import { ucLegenda } from "@/features/panels/conservacao/conservacaoUnidadeNome";
import {
  UC_CENSO_ANO,
  type UcUnidade,
} from "@/features/panels/conservacao/conservacaoUnidadePanel";

const TITLE = UC_CARD_TITLES.populacao;

const PopulacaoChart = ({
  unidade,
  chart,
}: {
  unidade: UcUnidade;
  chart: ReturnType<typeof useSvgChart>;
}) => {
  const faltante = ucPopulacaoFaltante(unidade);

  return (
    <>
      <ProtoHBarChart
        label={TITLE}
        rows={ucPopulacaoRows(unidade)}
        valueLabel="Pessoas"
        formatValue={formatPessoas}
        size={UC_POPULACAO_TAMANHO}
        svgRef={chart.ref}
      />
      {faltante ? (
        <p className="mt-2 text-xs leading-4 text-grey-800">{faltante}</p>
      ) : null}
    </>
  );
};

/**
 * Linha C, à direita: a população residente na UC no Censo 2022. Sem o
 * total, o gráfico dá lugar a um aviso e o menu não oferece imagem.
 *
 * @example <ConservacaoUnidadePopulacaoCard unidade={aldeia} state="ok" onRetry={retry} />
 */
export const ConservacaoUnidadePopulacaoCard = ({
  unidade,
  state,
  onRetry,
}: ConservacaoUnidadeCardProps) => {
  const chart = useSvgChart();
  const semDado = unidade.popTotal === null;

  return (
    <ProtoCard
      title={TITLE}
      subtitle={unidade.nome}
      mobileSubtitle={ucLegenda(unidade, `Censo ${UC_CENSO_ANO}`)}
      actions={
        <>
          <ProtoCardInfo title={TITLE} text={UC_CARD_INFO.populacao} />
          <ProtoCardMenu title={TITLE} chart={semDado ? undefined : chart} />
        </>
      }
      state={state}
      kind="rank"
      onRetry={onRetry}
    >
      {semDado ? (
        <ProtoCardNotice tone="warn">{UC_NOTICES.populacao}</ProtoCardNotice>
      ) : (
        <PopulacaoChart unidade={unidade} chart={chart} />
      )}
    </ProtoCard>
  );
};
