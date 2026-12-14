import { ConservacaoAcumuladoCard } from "@/components/ConservacaoDashboard/ConservacaoAcumuladoCard";
import { ConservacaoBarCard } from "@/components/ConservacaoDashboard/ConservacaoBarCard";
import { ConservacaoBigNumbers } from "@/components/ConservacaoDashboard/ConservacaoBigNumbers";
import type { ConservacaoCardProps } from "@/components/ConservacaoDashboard/conservacaoCardProps";
import { ConservacaoPlanoCard } from "@/components/ConservacaoDashboard/ConservacaoPlanoCard";
import {
  CONSERVACAO_CARD_INFO,
  CONSERVACAO_CARD_TITLES,
} from "@/components/ConservacaoDashboard/conservacaoTexts";
import { CONSERVACAO_COLORS } from "@/components/ConservacaoDashboard/conservacaoTheme";
import {
  PROTO_CARD_CLASS,
  ProtoCardNotice,
} from "@/components/ProtoPanel/ProtoCard";
import { PROTO_GAP } from "@/components/ProtoPanel/protoStyles";
import type { ConservacaoCardStates } from "@/features/panels/conservacao/conservacaoCardState";
import {
  CONSERVACAO_DEFAULT_FILTERS,
  describeConservacaoYears,
} from "@/features/panels/conservacao/conservacaoFilters";
import { describeConservacaoPlaceYear } from "@/features/panels/conservacao/conservacaoPlace";
import { areaLabel } from "@/features/panels/territorialOptions";

type ConservacaoLayoutProps = Omit<ConservacaoCardProps, "state"> & {
  states: ConservacaoCardStates;
};

// Dois cards lado a lado (Figma: "Linha C"), uma coluna abaixo de 1000 px.
const PAIR_GRID = `grid grid-cols-2 items-stretch max-[1000px]:grid-cols-1 ${PROTO_GAP}`;

// Nomes de UC chegam a 70 letras ("Área de Proteção Ambiental Dunas e
// Veredas do Baixo Médio São Francisco"): no desktop, uma linha de 340 px
// cortada com "…" (Figma); no celular, duas linhas.
const MAIORES_LABEL_WIDTH = { wide: 340, narrow: 150 } as const;

// "Reserva de Desenvolvimento Sustentável" inteiro numa linha no desktop.
const GRUPO_LABEL_WIDTH = { wide: 250, narrow: 120 } as const;

/**
 * Subtítulo dos cards de barras: a unidade sai do título e vai para a linha de
 * baixo, como no Acumulado (Doc de revisão, seção 20).
 *
 * @example hectaresSubtitle("Nordeste", undefined) // "Nordeste · em hectares · todos os anos"
 */
export const hectaresSubtitle = (
  place: string,
  anos: readonly number[] | undefined,
): string => describeConservacaoPlaceYear(`${place} · em hectares`, anos);

const GrupoCards = ({
  data,
  place,
  states,
  onRetry,
}: ConservacaoLayoutProps) => {
  const subtitle = hectaresSubtitle(place, data.filters.anos);
  const grupo = (key: "integral" | "sustentavel") => (
    <ConservacaoBarCard
      title={CONSERVACAO_CARD_TITLES[key].title}
      subtitle={subtitle}
      info={CONSERVACAO_CARD_INFO[key]}
      bars={data[key]}
      color={CONSERVACAO_COLORS.grupos}
      labelWidth={GRUPO_LABEL_WIDTH}
      state={states[key]}
      onRetry={onRetry}
    />
  );

  return (
    <div className={PAIR_GRID}>
      {grupo("integral")}
      {grupo("sustentavel")}
    </div>
  );
};

/**
 * Grade da Visão geral (Figma): os dois números; o acumulado; as maiores UCs e
 * o plano de manejo lado a lado; os dois grupos de manejo lado a lado.
 *
 * @example <ConservacaoGrids data={panel} place="Nordeste" states={states} onRetry={retry} />
 */
export const ConservacaoGrids = (props: ConservacaoLayoutProps) => {
  const { data, place, states, onRetry } = props;
  const card = { data, place, onRetry };

  return (
    <div className={`flex flex-col ${PROTO_GAP}`}>
      <ConservacaoBigNumbers {...card} state={states.bigNumbers} />
      <ConservacaoAcumuladoCard {...card} state={states.acumulado} />
      <div className={PAIR_GRID}>
        <ConservacaoBarCard
          title={CONSERVACAO_CARD_TITLES.maiores.title}
          mobileTitle={CONSERVACAO_CARD_TITLES.maiores.mobile}
          subtitle={hectaresSubtitle(place, data.filters.anos)}
          info={CONSERVACAO_CARD_INFO.maiores}
          bars={data.maiores}
          color={CONSERVACAO_COLORS.maiores}
          labelWidth={MAIORES_LABEL_WIDTH}
          scroll
          state={states.maiores}
          onRetry={onRetry}
        />
        <ConservacaoPlanoCard {...card} state={states.plano} />
      </div>
      <GrupoCards {...props} />
    </div>
  );
};

const DEFAULT_LABEL = `Ver ${areaLabel(CONSERVACAO_DEFAULT_FILTERS.area)} · ${describeConservacaoYears(CONSERVACAO_DEFAULT_FILTERS.anos)}`;

/**
 * O "Todos" do Ano desmarcou a lista inteira: o aviso com o atalho para
 * marcar todos os anos de novo (o resto dos filtros fica).
 *
 * @example <ConservacaoNoYearsNotice onSelectAll={selectAll} />
 */
export const ConservacaoNoYearsNotice = ({
  onSelectAll,
}: {
  onSelectAll: () => void;
}) => (
  <article className={PROTO_CARD_CLASS}>
    <ProtoCardNotice
      tone="warn"
      action={{ label: "Marcar todos os anos", onClick: onSelectAll }}
    >
      <b>ATENÇÃO:</b> Nenhum ano selecionado. Marque ao menos um ano no filtro.
    </ProtoCardNotice>
  </article>
);

/**
 * Sem UC no recorte (município sem UC, ou Esfera e Ano que zeram): o aviso
 * com o atalho para o padrão do painel.
 *
 * @example <ConservacaoEmptyNotice place="Recife (PE)" anos={[2010]} onReset={reset} />
 */
export const ConservacaoEmptyNotice = ({
  place,
  anos,
  onReset,
}: {
  place: string;
  anos?: readonly number[];
  onReset: () => void;
}) => (
  <article className={PROTO_CARD_CLASS}>
    <ProtoCardNotice
      tone="warn"
      action={{ label: DEFAULT_LABEL, onClick: onReset }}
    >
      <b>ATENÇÃO:</b> não há Unidades de Conservação para{" "}
      <b>{describeConservacaoPlaceYear(place, anos)}</b>.
    </ProtoCardNotice>
  </article>
);

type ConservacaoBodyProps = ConservacaoLayoutProps & {
  showEmpty: boolean;
  onReset: () => void;
  onSelectAllYears: () => void;
};

/**
 * O que vai abaixo da barra de filtros: o aviso de nenhum ano marcado, o de
 * recorte sem UC ou a grade de cards.
 *
 * @example <ConservacaoBody data={panel} place="Nordeste" states={states} onRetry={retry} showEmpty={false} onReset={reset} onSelectAllYears={selectAll} />
 */
export const ConservacaoBody = ({
  showEmpty,
  onReset,
  onSelectAllYears,
  ...props
}: ConservacaoBodyProps) => {
  if (!showEmpty) return <ConservacaoGrids {...props} />;
  if (props.data.filters.anos?.length === 0) {
    return <ConservacaoNoYearsNotice onSelectAll={onSelectAllYears} />;
  }

  return (
    <ConservacaoEmptyNotice
      place={props.place}
      anos={props.data.filters.anos}
      onReset={onReset}
    />
  );
};
