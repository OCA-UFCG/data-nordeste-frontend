"use client";

import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import { ProtoCardMenu } from "@/components/ProtoPanel/ProtoCardMenu";
import type { ConservacaoUnidadeCardProps } from "@/components/ConservacaoDashboard/conservacaoUnidadeCardProps";
import {
  UC_CARD_INFO,
  UC_CARD_TITLES,
} from "@/components/ConservacaoDashboard/conservacaoUnidadeTexts";
import { ucLegenda } from "@/features/panels/conservacao/conservacaoUnidadeNome";
import {
  UC_CNUC_EDICAO,
  type UcUnidade,
} from "@/features/panels/conservacao/conservacaoUnidadePanel";

const TITLE = UC_CARD_TITLES.instrumentos;

// As quatro linhas na ordem do Figma, que é a alfabética decrescente (a seta
// do cabeçalho). INTENTIONAL: os valores vêm como o CNUC os dá, inclusive o
// tipo repetido do `ppgiri` ("Projeto Projeto…"), que o time de dados corrige.
const INSTRUMENTOS: readonly {
  label: string;
  value: (uc: UcUnidade) => string;
}[] = [
  {
    label: "Programa Projeto Gestão Integrada e Reconhecimento Internacional",
    value: (uc) => uc.ppgiri,
  },
  { label: "Plano de Manejo", value: (uc) => uc.planoManejo },
  { label: "Lei de Criação", value: (uc) => uc.atoLegal },
  { label: "Formação do Conselho Gestor", value: (uc) => uc.conselhoGestor },
];

// Tabela do Figma (`UC · Instrumentos de gestão`): 12/16, colunas de 333 e
// 261 px em 594, cabeçalho com borda #dcdbdc e linhas zebradas de 56 px.
const HEAD_CELL = "px-3 py-1 text-left text-xs leading-4 font-medium";
const CELL = "px-3 py-1 text-left align-middle text-xs leading-4 font-normal";

const InstrumentosHead = () => (
  <thead>
    <tr className="h-9 border-b border-[#dcdbdc]">
      <th
        scope="col"
        aria-sort="descending"
        className={`${HEAD_CELL} w-[56%] text-[#292829]`}
      >
        Instrumento de Gestão <span aria-hidden="true">↓</span>
      </th>
      <th scope="col" className={`${HEAD_CELL} text-[#595557]`}>
        Ato Legal
      </th>
    </tr>
  </thead>
);

const InstrumentosRows = ({ unidade }: { unidade: UcUnidade }) => (
  <tbody>
    {INSTRUMENTOS.map(({ label, value }, index) => (
      <tr
        key={label}
        className={`h-14 border-b border-[#efefef] ${index % 2 ? "bg-[#f4f3f4]" : ""}`}
      >
        <th scope="row" className={CELL}>
          {label}
        </th>
        <td className={CELL}>{value(unidade)}</td>
      </tr>
    ))}
  </tbody>
);

/**
 * Linha C, à esquerda: os instrumentos de gestão da UC. Tabela em HTML, então
 * o menu só compartilha e abre o catálogo, como no ranking da população de
 * rua.
 *
 * @example <ConservacaoUnidadeInstrumentosCard unidade={aldeia} state="ok" onRetry={retry} />
 */
export const ConservacaoUnidadeInstrumentosCard = ({
  unidade,
  state,
  onRetry,
}: ConservacaoUnidadeCardProps) => (
  <ProtoCard
    title={TITLE}
    subtitle={unidade.nome}
    mobileSubtitle={ucLegenda(unidade, `CNUC ${UC_CNUC_EDICAO}`)}
    actions={
      <>
        <ProtoCardInfo title={TITLE} text={UC_CARD_INFO.instrumentos} />
        <ProtoCardMenu title={TITLE} />
      </>
    }
    state={state}
    kind="rank"
    onRetry={onRetry}
  >
    <table className="w-full table-fixed border-collapse text-[#292829]">
      <InstrumentosHead />
      <InstrumentosRows unidade={unidade} />
    </table>
  </ProtoCard>
);
