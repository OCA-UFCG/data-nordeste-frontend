"use client";

import { type Ref, useState } from "react";
import {
  CagedBarras,
  CagedChartCard,
  CagedSemMovimentacao,
} from "@/components/CagedDashboard/CagedChartCard";
import {
  CAGED_CARD_TITLES,
  CAGED_INFO,
  CAGED_SERIES_LABELS,
  CAGED_SETOR_HINT,
  CAGED_SETOR_VOLTAR,
  CAGED_VALUE_LABEL,
  setorAbreviado,
} from "@/components/CagedDashboard/cagedTexts";
import {
  CAGED_COLORS,
  corDoSaldo,
} from "@/components/CagedDashboard/cagedTheme";
import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import { ProtoColumnChart } from "@/components/ProtoPanel/ProtoColumnChart";
import { ProtoIcon } from "@/components/ProtoPanel/ProtoIcon";
import { useElementWidth } from "@/components/ProtoPanel/useElementWidth";
import type {
  CagedOcupacao,
  CagedSetor,
} from "@/features/panels/caged/cagedSetor";
import {
  COLUMN_NARROW_WIDTH,
  type ColumnChartLook,
} from "@/features/panels/columnChart";
import { formatNumber, formatNumberAxis } from "@/features/panels/format";

export type CagedSetorCardProps = {
  setores: readonly CagedSetor[];
  subtitle: string;
  state: ProtoCardState;
  onRetry: () => void;
};

// Altura das colunas: o Figma dá 300 px ao gráfico dos setores.
const COLUMN_HEIGHT = 280;

// No celular, os seis setores em colunas agrupadas não cabem com o eixo: ele
// sai, os rótulos encolhem e os nomes viram abreviações.
const FLUXO_LOOK: ColumnChartLook = {
  narrow: { hideValueAxis: true, valueFontSize: 9, groupFontSize: 10 },
};

const formatContagem = (value: number) => formatNumber(value);

// O desligamento é desenhado para baixo (negativo); o balão mostra a
// contagem, sem o sinal.
const formatVinculos = (value: number) => formatNumber(Math.abs(value));

const saldoRows = (itens: readonly { nome: string; saldo: number }[]) =>
  itens.map((item) => ({
    label: item.nome,
    value: item.saldo,
    color: corDoSaldo(item.saldo),
  }));

const SetorHint = ({ narrow }: { narrow: boolean }) => (
  <p className="mb-3 flex items-center gap-1.5 rounded-[4px] bg-(--proto-accent-chip) px-2.5 py-[7px] text-xs font-semibold text-(--proto-accent-strong)">
    <ProtoIcon name="info" size={16} stroke={1.5} />
    {narrow ? CAGED_SETOR_HINT.narrow : CAGED_SETOR_HINT.wide}
  </p>
);

const VoltarButton = ({ onClick }: { onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className="mb-3 inline-flex items-center gap-1 self-start text-sm font-semibold text-(--proto-accent-strong) hover:underline"
  >
    <ProtoIcon name="chevronLeft" size={16} />
    {CAGED_SETOR_VOLTAR}
  </button>
);

type SetoresChartProps = {
  setores: readonly CagedSetor[];
  narrow: boolean;
  onSelect: (nome: string) => void;
  svgRef: Ref<SVGSVGElement>;
};

const describeSetor = (nome: string) => `${nome}: ver as atividades do setor`;

// Desktop: uma coluna por setor (Figma); celular: uma barra por setor.
const SetoresChart = ({
  setores,
  narrow,
  onSelect,
  svgRef,
}: SetoresChartProps) => {
  const title = CAGED_CARD_TITLES.setores;
  if (narrow) {
    return (
      <CagedBarras
        label={title}
        rows={saldoRows(setores)}
        valueLabel={CAGED_VALUE_LABEL}
        formatValue={formatContagem}
        onSelectRow={onSelect}
        describeSelect={(row) => describeSetor(row.label)}
        svgRef={svgRef}
      />
    );
  }

  return (
    <ProtoColumnChart
      label={title}
      groups={setores.map((setor) => ({
        label: setor.nome,
        values: [setor.saldo],
        color: corDoSaldo(setor.saldo),
      }))}
      series={[
        {
          key: "saldo",
          label: CAGED_VALUE_LABEL,
          color: CAGED_COLORS.positivo,
        },
      ]}
      valueLabel={CAGED_VALUE_LABEL}
      formatValue={formatContagem}
      formatTick={formatNumberAxis}
      showValues
      height={COLUMN_HEIGHT}
      onSelectGroup={(index) => onSelect(setores[index].nome)}
      describeSelect={(group) => describeSetor(group.label)}
      svgRef={svgRef}
    />
  );
};

// O setor escolhido some quando um novo filtro não o traz: volta a todos.
const useSetorEscolhido = (setores: readonly CagedSetor[]) => {
  const [nome, setNome] = useState<string | null>(null);

  return {
    setor: setores.find((setor) => setor.nome === nome) ?? null,
    escolher: setNome,
    voltar: () => setNome(null),
  };
};

const SecoesDoSetor = ({
  setor,
  onBack,
  svgRef,
}: {
  setor: CagedSetor;
  onBack: () => void;
  svgRef: Ref<SVGSVGElement>;
}) => (
  <div className="flex flex-col">
    <VoltarButton onClick={onBack} />
    <CagedBarras
      label={`${CAGED_CARD_TITLES.setores} · ${setor.nome}`}
      rows={saldoRows(setor.secoes)}
      valueLabel={CAGED_VALUE_LABEL}
      formatValue={formatContagem}
      labelWidth={{ wide: 260, narrow: 120 }}
      svgRef={svgRef}
    />
  </div>
);

const SetoresBody = ({
  setores,
  escolha,
  svgRef,
}: {
  setores: readonly CagedSetor[];
  escolha: ReturnType<typeof useSetorEscolhido>;
  svgRef: Ref<SVGSVGElement>;
}) => {
  const { ref, width } = useElementWidth();
  const narrow = width > 0 && width < COLUMN_NARROW_WIDTH;
  if (!setores.length) return <CagedSemMovimentacao />;

  return (
    <div ref={ref} className="flex min-w-0 flex-col">
      {escolha.setor ? (
        <SecoesDoSetor
          setor={escolha.setor}
          onBack={escolha.voltar}
          svgRef={svgRef}
        />
      ) : (
        <>
          <SetorHint narrow={narrow} />
          <SetoresChart
            setores={setores}
            narrow={narrow}
            onSelect={escolha.escolher}
            svgRef={svgRef}
          />
        </>
      )}
    </div>
  );
};

/**
 * Card "Saldo de empregos por setor econômico": uma coluna por setor (barra
 * no celular). Clicar num setor troca o gráfico pelas seções CNAE dele, com
 * o botão de voltar; o subtítulo ganha o nome do setor.
 *
 * @example <CagedSetoresCard setores={panel.setor.setores} subtitle="Nordeste · agosto de 2026" state="ok" onRetry={retry} />
 */
export const CagedSetoresCard = ({
  setores,
  subtitle,
  ...status
}: CagedSetorCardProps) => {
  const escolha = useSetorEscolhido(setores);

  return (
    <CagedChartCard
      {...status}
      title={CAGED_CARD_TITLES.setores}
      subtitle={
        escolha.setor ? `${subtitle} · ${escolha.setor.nome}` : subtitle
      }
      info={CAGED_INFO.setores}
    >
      {(svgRef) => (
        <SetoresBody setores={setores} escolha={escolha} svgRef={svgRef} />
      )}
    </CagedChartCard>
  );
};

/**
 * Card "Admissões e desligamentos por setor econômico": duas colunas por
 * setor, as admissões para cima e os desligamentos para baixo.
 *
 * @example <CagedFluxoSetoresCard setores={panel.setor.setores} subtitle="Nordeste · agosto de 2026" state="ok" onRetry={retry} />
 */
export const CagedFluxoSetoresCard = ({
  setores,
  subtitle,
  ...status
}: CagedSetorCardProps) => {
  const title = CAGED_CARD_TITLES.fluxoSetores;

  return (
    <CagedChartCard
      {...status}
      title={title}
      subtitle={subtitle}
      info={CAGED_INFO.fluxoSetores}
      kind="line"
    >
      {(svgRef) =>
        setores.length ? (
          <ProtoColumnChart
            label={title}
            groups={setores.map((setor) => ({
              label: setor.nome,
              shortLabel: setorAbreviado(setor.nome),
              values: [setor.admissoes, -setor.desligamentos],
            }))}
            series={[
              {
                key: "admissoes",
                label: CAGED_SERIES_LABELS.admissoes,
                color: CAGED_COLORS.admissoes,
              },
              {
                key: "desligamentos",
                label: CAGED_SERIES_LABELS.desligamentos,
                color: CAGED_COLORS.desligamentos,
              },
            ]}
            valueLabel={CAGED_SERIES_LABELS.vinculos}
            formatValue={formatVinculos}
            formatLabel={formatContagem}
            formatTick={formatNumberAxis}
            showValues
            look={FLUXO_LOOK}
            height={COLUMN_HEIGHT}
            svgRef={svgRef}
          />
        ) : (
          <CagedSemMovimentacao />
        )
      }
    </CagedChartCard>
  );
};

/**
 * Card "Ranking das ocupações com maior saldo de empregos": as dez ocupações
 * (CBO) de maior saldo no mês. Nomes longos encurtam com "…"; o balão traz o
 * nome inteiro.
 *
 * @example <CagedOcupacoesCard ocupacoes={panel.setor.ocupacoes} subtitle="Nordeste · agosto de 2026" state="ok" onRetry={retry} />
 */
export const CagedOcupacoesCard = ({
  ocupacoes,
  subtitle,
  ...status
}: Omit<CagedSetorCardProps, "setores"> & {
  ocupacoes: readonly CagedOcupacao[];
}) => {
  const title = CAGED_CARD_TITLES.ocupacoes;

  return (
    <CagedChartCard
      {...status}
      title={title}
      subtitle={subtitle}
      info={CAGED_INFO.ocupacoes}
    >
      {(svgRef) => (
        <CagedBarras
          label={title}
          rows={ocupacoes.map((ocupacao) => ({
            label: ocupacao.nome,
            value: ocupacao.saldo,
            color: corDoSaldo(ocupacao.saldo, CAGED_COLORS.saldo),
          }))}
          valueLabel={CAGED_VALUE_LABEL}
          formatValue={formatContagem}
          labelWidth={{ wide: 200, narrow: 120 }}
          svgRef={svgRef}
        />
      )}
    </CagedChartCard>
  );
};
