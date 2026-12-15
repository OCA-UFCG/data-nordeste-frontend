"use client";

import type { ReactNode } from "react";
import { ExportacaoBigNumbers } from "@/components/ExportacaoDashboard/ExportacaoBigNumbers";
import { ExportacaoFatiaCard } from "@/components/ExportacaoDashboard/ExportacaoFatiaCard";
import { ExportacaoMapaCard } from "@/components/ExportacaoDashboard/ExportacaoMapaCard";
import { ExportacaoMundoCard } from "@/components/ExportacaoDashboard/ExportacaoMundoCard";
import { ExportacaoRankingCard } from "@/components/ExportacaoDashboard/ExportacaoRankingCard";
import {
  ExportacaoSerieAnualCard,
  ExportacaoSerieMensalCard,
} from "@/components/ExportacaoDashboard/ExportacaoSeriesCards";
import { protoInfoContent } from "@/components/ProtoPanel/ProtoRichParagraphs";
import {
  EXPORTACAO_CARD_TITLES,
  EXPORTACAO_INFO,
  EXPORTACAO_VALUE_LABELS,
} from "@/components/ExportacaoDashboard/exportacaoTexts";
import {
  EXPORTACAO_COLORS,
  EXPORTACAO_DESTINO_COLORS,
} from "@/components/ExportacaoDashboard/exportacaoTheme";
import { withSecaoSubtitle } from "@/components/ExportacaoDashboard/exportacaoCardProps";
import type { ExportacaoDashboardModel } from "@/components/ExportacaoDashboard/useExportacaoDashboard";
import { PROTO_GAP } from "@/components/ProtoPanel/protoStyles";
import {
  formatDolares,
  formatQuilos,
  formatValorMedio,
} from "@/features/panels/exportacao/exportacaoFormat";
import type { ExportacaoPanelData } from "@/features/panels/exportacao/exportacaoPanel";
import type { ExportacaoGrupo } from "@/features/panels/exportacao/exportacaoRanking";
import type { HBarRow } from "@/features/panels/hbarChart";
import { describeMesAno } from "@/features/panels/periodoMensal";
import { areaLabel } from "@/features/panels/territorialOptions";
import {
  describeTerritorialPlace,
  dropSelectedMunicipios,
} from "@/features/panels/territorialPlace";

export type ExportacaoViewProps = {
  data: ExportacaoPanelData;
  dashboard: ExportacaoDashboardModel;
};

// Célula da grade: o card preenche a altura toda dela.
const Slot = ({ children }: { children: ReactNode }) => (
  <div className="flex min-w-0 flex-col [&>*]:flex-1">{children}</div>
);

// Linhas de dois cards do Figma; uma coluna só até 1000 px, onde as barras
// com nomes longos de seção e produto não cabem lado a lado.
const ROW = `grid grid-cols-2 ${PROTO_GAP} max-[1000px]:grid-cols-1`;

const Column = ({ children }: { children: ReactNode }) => (
  <div className={`flex flex-col ${PROTO_GAP}`}>{children}</div>
);

const fmtDolares = (value: number) => formatDolares(value);

const barras = (
  itens: readonly { nome: string; valor: number }[],
  color: string,
): HBarRow[] =>
  itens.map(({ nome, valor }) => ({ label: nome, value: valor, color }));

const porFob = (grupos: readonly ExportacaoGrupo[], color: string) =>
  barras(
    grupos.map((grupo) => ({ nome: grupo.nome, valor: grupo.fob })),
    color,
  );

const porKg = (grupos: readonly ExportacaoGrupo[], color: string) =>
  barras(
    grupos.map((grupo) => ({ nome: grupo.nome, valor: grupo.kg })),
    color,
  );

// O que todo card recebe: o lugar e o mês já escritos, o retry da carga.
const cardBase = ({ data, dashboard }: ExportacaoViewProps) => {
  const place = describeTerritorialPlace(data);
  const periodo = describeMesAno(data.filters.mes, data.filters.ano);

  return {
    data,
    place,
    periodo,
    subtitle: `${place} · ${periodo}`,
    onRetry: dashboard.retry,
  };
};

const GeralSecoes = (props: ExportacaoViewProps) => {
  const { data, subtitle, onRetry } = cardBase(props);
  const state = props.dashboard.states.geralSecoes;

  return (
    <div className={ROW}>
      <Slot>
        <ExportacaoRankingCard
          title={EXPORTACAO_CARD_TITLES.secoesFob}
          subtitle={subtitle}
          info={protoInfoContent(EXPORTACAO_INFO.secoesFob)}
          rows={porFob(data.geral.secoesFob, EXPORTACAO_COLORS.secoesFob)}
          valueLabel={EXPORTACAO_VALUE_LABELS.fob}
          formatValue={fmtDolares}
          state={state}
          onRetry={onRetry}
        />
      </Slot>
      <Slot>
        <ExportacaoRankingCard
          title={EXPORTACAO_CARD_TITLES.secoesKg}
          subtitle={subtitle}
          info={protoInfoContent(EXPORTACAO_INFO.secoesKg)}
          rows={porKg(data.geral.secoesKg, EXPORTACAO_COLORS.secoesKg)}
          valueLabel={EXPORTACAO_VALUE_LABELS.kg}
          formatValue={formatQuilos}
          state={state}
          onRetry={onRetry}
        />
      </Slot>
    </div>
  );
};

// O ranking dos estados não recorta pelo município: o subtítulo não o nomeia.
const GeralEstados = (props: ExportacaoViewProps) => {
  const { data, periodo, onRetry } = cardBase(props);
  const lugar = describeTerritorialPlace(dropSelectedMunicipios(data));

  return (
    <ExportacaoRankingCard
      title={EXPORTACAO_CARD_TITLES.estados}
      subtitle={`Estados · ${lugar} · ${periodo}`}
      info={protoInfoContent(EXPORTACAO_INFO.estados)}
      rows={barras(
        data.geral.estados.map((estado) => ({
          nome: estado.nome,
          valor: estado.fob,
        })),
        EXPORTACAO_COLORS.estados,
      )}
      valueLabel={EXPORTACAO_VALUE_LABELS.fob}
      formatValue={fmtDolares}
      labelWidth={{ wide: 136, narrow: 104 }}
      state={props.dashboard.states.geralEstados}
      onRetry={onRetry}
    />
  );
};

/**
 * Aba Geral do Figma: os dois números (com o domicílio fiscal), o mapa-múndi
 * dos destinos, a série do mês em cada ano ao lado dos estados e as seções
 * por valor e por peso. A seção do filtro não vale aqui, como no Power BI.
 *
 * @example <ExportacaoGeralView data={panel} dashboard={dashboard} />
 */
export const ExportacaoGeralView = (props: ExportacaoViewProps) => {
  const card = cardBase(props);
  const { states } = props.dashboard;

  return (
    <Column>
      <ExportacaoBigNumbers
        totais={card.data.geral.totais}
        caption={card.subtitle}
        domicilioFiscal
        state={states.geralNumeros}
        onRetry={card.onRetry}
      />
      <ExportacaoMundoCard {...card} state={states.geralMundo} />
      <div className={ROW}>
        <Slot>
          <ExportacaoSerieAnualCard {...card} state={states.geralSerie} />
        </Slot>
        <Slot>
          <GeralEstados {...props} />
        </Slot>
      </div>
      <GeralSecoes {...props} />
    </Column>
  );
};

// Feedback da aba Produto (12/2026), ponto 17: os produtos vêm todos, numa
// lista com rolagem lateral, como os países e as seções da importação.
const ProdutoRankings = (props: ExportacaoViewProps) => {
  const { data, subtitle, onRetry } = cardBase(props);
  const state = props.dashboard.states.produtoRankings;
  const comum = { subtitle: withSecaoSubtitle(subtitle, data), state, onRetry };

  return (
    <div className={ROW}>
      <Slot>
        <ExportacaoRankingCard
          {...comum}
          title={EXPORTACAO_CARD_TITLES.produtosFob}
          info={protoInfoContent(EXPORTACAO_INFO.produtosFob)}
          rows={porFob(data.produto.produtosFob, EXPORTACAO_COLORS.produtosFob)}
          valueLabel={EXPORTACAO_VALUE_LABELS.fob}
          formatValue={fmtDolares}
          scroll
        />
      </Slot>
      <Slot>
        <ExportacaoRankingCard
          {...comum}
          title={EXPORTACAO_CARD_TITLES.produtosKg}
          info={protoInfoContent(EXPORTACAO_INFO.produtosKg)}
          rows={porKg(data.produto.produtosKg, EXPORTACAO_COLORS.produtosKg)}
          valueLabel={EXPORTACAO_VALUE_LABELS.kg}
          formatValue={formatQuilos}
          scroll
        />
      </Slot>
    </div>
  );
};

// Ponto 13 do mesmo feedback: com as quinze linhas abertas, o card esticava a
// linha e deixava um vão em branco sob a dinâmica mensal ao lado; na lista
// com rolagem, os dois ficam da mesma altura.
const ProdutoValorMedio = (props: ExportacaoViewProps) => {
  const { data, subtitle, onRetry } = cardBase(props);

  return (
    <ExportacaoRankingCard
      title={EXPORTACAO_CARD_TITLES.valorMedio}
      subtitle={withSecaoSubtitle(subtitle, data)}
      info={protoInfoContent(EXPORTACAO_INFO.valorMedio)}
      rows={barras(data.produto.valorMedio, EXPORTACAO_COLORS.valorMedio)}
      valueLabel={EXPORTACAO_VALUE_LABELS.valorMedio}
      formatValue={formatValorMedio}
      scale="log"
      scroll
      state={props.dashboard.states.produtoRankings}
      onRetry={onRetry}
    />
  );
};

/**
 * Aba Produto do Figma: os dois números do recorte com a seção, a série
 * mensal do ano ao lado do valor médio por produto e os produtos por valor e
 * por peso.
 *
 * @example <ExportacaoProdutoView data={panel} dashboard={dashboard} />
 */
export const ExportacaoProdutoView = (props: ExportacaoViewProps) => {
  const card = cardBase(props);
  const { states } = props.dashboard;

  return (
    <Column>
      <ExportacaoBigNumbers
        totais={card.data.produto.totais}
        caption={withSecaoSubtitle(card.subtitle, card.data)}
        state={states.produtoNumeros}
        onRetry={card.onRetry}
      />
      <div className={ROW}>
        <Slot>
          <ExportacaoSerieMensalCard {...card} state={states.produtoSerie} />
        </Slot>
        <Slot>
          <ProdutoValorMedio {...props} />
        </Slot>
      </div>
      <ProdutoRankings {...props} />
    </Column>
  );
};

const MercadoDestinos = (props: ExportacaoViewProps) => {
  const { data, subtitle, onRetry } = cardBase(props);

  return (
    <ExportacaoRankingCard
      title={EXPORTACAO_CARD_TITLES.destinos}
      subtitle={withSecaoSubtitle(subtitle, data)}
      info={protoInfoContent(EXPORTACAO_INFO.destinos)}
      rows={data.mercado.destinos.map((pais, index) => ({
        label: pais.nome,
        value: pais.fob,
        color:
          EXPORTACAO_DESTINO_COLORS[index % EXPORTACAO_DESTINO_COLORS.length],
      }))}
      valueLabel={EXPORTACAO_VALUE_LABELS.fob}
      formatValue={fmtDolares}
      labelWidth={{ wide: 136, narrow: 104 }}
      state={props.dashboard.states.mercadoDestinos}
      onRetry={onRetry}
    />
  );
};

/**
 * Aba Mercado do Figma: o mapa municipal da origem das exportações e, ao
 * lado, a fatia de mercado dos estados e os dez maiores destinos. O mapa
 * traz a área da Sudene inteira; a fatia, a área do filtro.
 *
 * @example <ExportacaoMercadoView data={panel} dashboard={dashboard} />
 */
export const ExportacaoMercadoView = (props: ExportacaoViewProps) => {
  const card = cardBase(props);
  const { states, selection, changeTerritorial } = props.dashboard;

  return (
    <div className={ROW}>
      <Slot>
        <ExportacaoMapaCard
          data={card.data}
          periodo={card.periodo}
          selection={selection}
          onFiltersChange={changeTerritorial}
          state={states.mercadoMapa}
          onRetry={card.onRetry}
        />
      </Slot>
      <Column>
        <ExportacaoFatiaCard
          {...card}
          place={areaLabel(card.data.filters.area)}
          state={states.mercadoFatia}
        />
        <MercadoDestinos {...props} />
      </Column>
    </div>
  );
};
