"use client";

import type { ReactNode } from "react";
import { CagedBigNumbers } from "@/components/CagedDashboard/CagedBigNumbers";
import {
  CagedPerfilCard,
  CagedSexoNumbers,
} from "@/components/CagedDashboard/CagedDemografiaCards";
import { CagedEstadosCards } from "@/components/CagedDashboard/CagedEstadosCards";
import { CagedMapaCard } from "@/components/CagedDashboard/CagedMapaCard";
import {
  CagedFluxoCard,
  CagedSaldoMensalCard,
} from "@/components/CagedDashboard/CagedSeriesCards";
import {
  CagedFluxoSetoresCard,
  CagedOcupacoesCard,
  CagedSetoresCard,
} from "@/components/CagedDashboard/CagedSetorCards";
import { PROTO_GAP } from "@/components/ProtoPanel/protoStyles";
import type { CagedCardStates } from "@/features/panels/caged/cagedCardState";
import { cagedNumeros } from "@/features/panels/caged/cagedIndicadores";
import type { CagedPanelData } from "@/features/panels/caged/cagedPanel";
import { describeMesAno } from "@/features/panels/periodoMensal";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { describeTerritorialPlace } from "@/features/panels/territorialPlace";

export type CagedGeralViewProps = {
  data: CagedPanelData;
  states: CagedCardStates;
  onRetry: () => void;
};

// Linhas de dois cards do Figma; uma coluna só até 1100 px, como os rankings
// dos estados da Visão Geral.
const ROW = `grid grid-cols-2 ${PROTO_GAP} max-[1100px]:grid-cols-1`;

const Column = ({ children }: { children: ReactNode }) => (
  <div className={`flex flex-col ${PROTO_GAP}`}>{children}</div>
);

/**
 * Subtítulo dos cards do mês: "<lugar> · <mês> de <ano>".
 *
 * @example cagedSubtitleDoMes(panel) // "Nordeste · agosto de 2026"
 */
export const cagedSubtitleDoMes = (data: CagedPanelData): string =>
  `${describeTerritorialPlace(data)} · ${describeMesAno(data.filters.mes, data.filters.ano)}`;

/**
 * Aba Visão Geral: os cinco números, os dois rankings dos estados e as duas
 * séries mensais, na ordem do protótipo (`renderCg`).
 *
 * @example <CagedGeralView data={panel} states={dashboard.states} onRetry={dashboard.retry} />
 */
export const CagedGeralView = ({
  data,
  states,
  onRetry,
}: CagedGeralViewProps) => {
  const caption = cagedSubtitleDoMes(data);

  return (
    <div className={`flex flex-col ${PROTO_GAP}`}>
      <CagedBigNumbers
        numeros={cagedNumeros(data.geral, data.filters.mes)}
        caption={caption}
        state={states.geralNumeros}
        onRetry={onRetry}
      />
      <CagedEstadosCards
        data={data}
        state={states.geralEstados}
        onRetry={onRetry}
      />
      <CagedFluxoCard data={data} state={states.geralSerie} onRetry={onRetry} />
      <CagedSaldoMensalCard
        data={data}
        state={states.geralSerie}
        onRetry={onRetry}
      />
    </div>
  );
};

/**
 * Aba Setor: o saldo por setor econômico (com o detalhamento por seção
 * CNAE), as admissões e os desligamentos por setor e as ocupações de maior
 * saldo, na ordem do Figma.
 *
 * @example <CagedSetorView data={panel} states={dashboard.states} onRetry={dashboard.retry} />
 */
export const CagedSetorView = ({
  data,
  states,
  onRetry,
}: CagedGeralViewProps) => {
  const subtitle = cagedSubtitleDoMes(data);
  const { setores, ocupacoes } = data.setor;
  const setorCard = { setores, subtitle, state: states.setorSetores, onRetry };

  return (
    <Column>
      <CagedSetoresCard {...setorCard} />
      <div className={ROW}>
        <CagedFluxoSetoresCard {...setorCard} />
        <CagedOcupacoesCard
          ocupacoes={ocupacoes}
          subtitle={subtitle}
          state={states.setorOcupacoes}
          onRetry={onRetry}
        />
      </div>
    </Column>
  );
};

export type CagedDemografiaViewProps = CagedGeralViewProps & {
  selection: CagedPanelData["filters"];
  onFiltersChange: (filters: TerritorialFilters) => void;
};

/**
 * Aba Demografia: o saldo por sexo, o mapa do saldo por município ao lado da
 * escolaridade, e a faixa etária ao lado da raça ou cor, como no Figma.
 *
 * @example <CagedDemografiaView data={panel} states={dashboard.states} onRetry={dashboard.retry} selection={dashboard.selection} onFiltersChange={dashboard.changeTerritorial} />
 */
export const CagedDemografiaView = ({
  data,
  states,
  onRetry,
  selection,
  onFiltersChange,
}: CagedDemografiaViewProps) => {
  const subtitle = cagedSubtitleDoMes(data);
  const { perfil, municipios } = data.demografia;
  const perfilCard = {
    perfil,
    subtitle,
    state: states.demografiaPerfil,
    onRetry,
  };

  return (
    <Column>
      <CagedSexoNumbers
        sexo={perfil.sexo}
        caption={subtitle}
        state={states.demografiaPerfil}
        onRetry={onRetry}
      />
      <div className={ROW}>
        <CagedMapaCard
          municipios={municipios}
          periodo={describeMesAno(data.filters.mes, data.filters.ano)}
          selection={selection}
          onFiltersChange={onFiltersChange}
          state={states.demografiaMapa}
          onRetry={onRetry}
        />
        <CagedPerfilCard {...perfilCard} dimensao="escolaridade" />
      </div>
      <div className={ROW}>
        <CagedPerfilCard {...perfilCard} dimensao="faixaEtaria" />
        <CagedPerfilCard {...perfilCard} dimensao="racaCor" />
      </div>
    </Column>
  );
};
