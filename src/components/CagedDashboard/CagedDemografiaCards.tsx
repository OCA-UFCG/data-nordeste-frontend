"use client";

import {
  CagedBarras,
  CagedChartCard,
} from "@/components/CagedDashboard/CagedChartCard";
import { CAGED_CHART_INFO } from "@/components/CagedDashboard/cagedInfo";
import {
  CAGED_CARD_TITLES,
  CAGED_INFO,
  CAGED_TITLE,
  CAGED_VALUE_LABEL,
} from "@/components/CagedDashboard/cagedTexts";
import {
  CAGED_COLORS,
  corDoSaldo,
} from "@/components/CagedDashboard/cagedTheme";
import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import {
  ProtoStatCards,
  type ProtoStatCell,
} from "@/components/ProtoPanel/ProtoStatCards";
import type {
  CagedCategoria,
  CagedPerfil,
  CagedSexo,
} from "@/features/panels/caged/cagedDemografia";
import { formatNumber } from "@/features/panels/format";

// Chip do ícone no tom do painel, como nos números da Visão Geral.
const ICON_CLASS = "bg-(--proto-accent-chip) text-(--proto-accent-strong)";

const formatSaldo = (value: number) => formatNumber(value);

const SEXOS = ["feminino", "masculino"] as const;

/**
 * Os dois números da Demografia: o saldo das mulheres e o dos homens. Sem o
 * sexo no recorte, o valor fica vazio ("—").
 *
 * @example cagedSexoNumbers({ feminino: 19196, masculino: 40160 }, "Nordeste · agosto de 2026")[0].value // "19.196"
 */
export const cagedSexoNumbers = (
  sexo: CagedSexo,
  caption: string,
): ProtoStatCell[] =>
  SEXOS.map((chave) => ({
    icon: "cagedSaldo",
    label: CAGED_CARD_TITLES[chave],
    value: sexo[chave] === null ? null : formatSaldo(sexo[chave]),
    caption,
    info: CAGED_INFO[chave],
  }));

type CagedStatusProps = { state: ProtoCardState; onRetry: () => void };

/**
 * Par de números do saldo por sexo (carrossel no celular).
 *
 * @example <CagedSexoNumbers sexo={perfil.sexo} caption="Nordeste · agosto de 2026" state="ok" onRetry={retry} />
 */
export const CagedSexoNumbers = ({
  sexo,
  caption,
  ...status
}: CagedStatusProps & { sexo: CagedSexo; caption: string }) => (
  <ProtoStatCards
    {...status}
    label={CAGED_TITLE}
    variant="pair"
    iconClassName={ICON_CLASS}
    cells={cagedSexoNumbers(sexo, caption)}
  />
);

type PerfilKey = "escolaridade" | "faixaEtaria" | "racaCor";

// Cores das barras do Figma: escolaridade no laranja das barras, faixa
// etária e raça ou cor no terracota; negativas sempre no terracota escuro.
const PERFIL_COLORS: Record<PerfilKey, string> = {
  escolaridade: CAGED_COLORS.positivo,
  faixaEtaria: CAGED_COLORS.perfil,
  racaCor: CAGED_COLORS.perfil,
};

const categoriaRows = (categorias: readonly CagedCategoria[], color: string) =>
  categorias.map((categoria) => ({
    label: categoria.nome,
    value: categoria.saldo,
    color: corDoSaldo(categoria.saldo, color),
  }));

/**
 * Card de barras de uma dimensão do perfil (escolaridade, faixa etária, raça
 * ou cor), com o saldo de cada categoria no mês.
 *
 * @example <CagedPerfilCard perfil={panel.demografia.perfil} dimensao="faixaEtaria" subtitle="Nordeste · agosto de 2026" state="ok" onRetry={retry} />
 */
export const CagedPerfilCard = ({
  perfil,
  dimensao,
  subtitle,
  ...status
}: CagedStatusProps & {
  perfil: CagedPerfil;
  dimensao: PerfilKey;
  subtitle: string;
}) => {
  const title = CAGED_CARD_TITLES[dimensao];

  return (
    <CagedChartCard
      {...status}
      title={title}
      subtitle={subtitle}
      info={CAGED_CHART_INFO[dimensao]}
    >
      {(svgRef) => (
        <CagedBarras
          label={title}
          rows={categoriaRows(perfil[dimensao], PERFIL_COLORS[dimensao])}
          valueLabel={CAGED_VALUE_LABEL}
          formatValue={formatSaldo}
          labelWidth={{ wide: 150, narrow: 104 }}
          svgRef={svgRef}
        />
      )}
    </CagedChartCard>
  );
};
