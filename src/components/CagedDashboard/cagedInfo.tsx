import type { ReactNode } from "react";
import { CAGED_CHART_TEXTS } from "@/components/CagedDashboard/cagedTexts";
import { protoInfoContent } from "@/components/ProtoPanel/ProtoRichParagraphs";

// ⓘ dos gráficos do CAGED. Em .tsx porque dois deles (itens 6 e 13 do
// documento de feedback dos painéis, 12/2026, CAGED) trazem a lista das três
// situações do saldo, com o nome de cada uma em negrito.

// O balão e a folha do ⓘ espaçam parágrafos (`p + p`), mas o parágrafo depois
// da lista não tem um `p` antes e ficava colado nela: o `mb-2` repõe o "enter"
// (feedback de 14/12/2026), igual ao `mt-2` do balão, sem mexer no
// `ProtoCardInfo` dos outros painéis.
const LIST_CLASS = "mt-1.5 mb-2 list-disc space-y-0.5 pl-4";

const SITUACOES_DO_SALDO = [
  {
    term: "Saldo positivo:",
    rest: " número de admissões superior ao de desligamentos;",
  },
  {
    term: "Saldo negativo:",
    rest: " número de desligamentos superior ao de admissões;",
  },
  {
    term: "Saldo nulo:",
    rest: " número de admissões igual ao de desligamentos.",
  },
] as const;

const SituacoesDoSaldo = () => (
  <ul className={LIST_CLASS}>
    {SITUACOES_DO_SALDO.map(({ term, rest }) => (
      <li key={term}>
        <b>{term}</b>
        {rest}
      </li>
    ))}
  </ul>
);

// INTENTIONAL: no documento, o texto do item 6 inteiro veio em negrito e o
// do item 13, com a mesma lista, só com os nomes das situações. Seguimos o
// item 13 nos dois, para os ⓘ do painel terem o mesmo destaque.
const ESTADOS_ABSOLUTO_INFO = (
  <>
    <p>
      O saldo de emprego é calculado pela diferença entre o número de admissões
      e o número de desligamentos registrados no período, podendo apresentar
      três situações:
    </p>
    <SituacoesDoSaldo />
    <p>
      Os estados são ordenados de forma decrescente pelo saldo de emprego,
      permitindo comparar o desempenho do mercado de trabalho formal entre os
      estados.
    </p>
  </>
);

const SALDO_MENSAL_INFO = (
  <>
    <p>
      Evolução mensal do saldo de emprego formal, considerando o ano e o recorte
      geográfico selecionados. O saldo de emprego é calculado pela diferença
      entre o número de admissões e o número de desligamentos registrados em
      cada mês, podendo apresentar três situações:
    </p>
    <SituacoesDoSaldo />
    <p>
      O gráfico permite acompanhar as variações mensais do saldo de emprego
      formal ao longo do ano, identificando os períodos de expansão ou retração
      do número de postos de trabalho formais. Os valores apresentados
      correspondem ao saldo de cada mês, e não ao saldo acumulado no ano.
    </p>
  </>
);

type CagedChartKey =
  | keyof typeof CAGED_CHART_TEXTS
  | "estadosAbsoluto"
  | "saldoMensal";

/**
 * Corpo do ⓘ de cada gráfico do CAGED, pronto para o `ProtoCardInfo`.
 *
 * @example <ProtoCardInfo title={CAGED_CARD_TITLES.fluxo} text={CAGED_CHART_INFO.fluxo} />
 */
export const CAGED_CHART_INFO: Record<CagedChartKey, ReactNode> = {
  estadosAbsoluto: ESTADOS_ABSOLUTO_INFO,
  saldoMensal: SALDO_MENSAL_INFO,
  estadosPercentual: protoInfoContent(CAGED_CHART_TEXTS.estadosPercentual),
  fluxo: protoInfoContent(CAGED_CHART_TEXTS.fluxo),
  setores: protoInfoContent(CAGED_CHART_TEXTS.setores),
  fluxoSetores: protoInfoContent(CAGED_CHART_TEXTS.fluxoSetores),
  ocupacoes: protoInfoContent(CAGED_CHART_TEXTS.ocupacoes),
  escolaridade: protoInfoContent(CAGED_CHART_TEXTS.escolaridade),
  faixaEtaria: protoInfoContent(CAGED_CHART_TEXTS.faixaEtaria),
  racaCor: protoInfoContent(CAGED_CHART_TEXTS.racaCor),
};
