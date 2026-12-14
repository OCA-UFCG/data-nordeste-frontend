"use client";

import type { ReactNode } from "react";
import { withSecaoSubtitle } from "@/components/ExportacaoDashboard/exportacaoCardProps";
import {
  ExportacaoRankingCard,
  type ExportacaoRankingCardProps,
} from "@/components/ExportacaoDashboard/ExportacaoRankingCard";
import { ImportacaoBigNumbers } from "@/components/ImportacaoDashboard/ImportacaoBigNumbers";
import { IMPORTACAO_INFO } from "@/components/ImportacaoDashboard/importacaoInfo";
import { ImportacaoMapaCard } from "@/components/ImportacaoDashboard/ImportacaoMapaCard";
import {
  ImportacaoSerieAnualCard,
  ImportacaoValorMedioMensalCard,
} from "@/components/ImportacaoDashboard/ImportacaoSeriesCards";
import {
  IMPORTACAO_CARD_TITLES,
  IMPORTACAO_EMPTY_RANKING,
  IMPORTACAO_VALUE_LABELS,
} from "@/components/ImportacaoDashboard/importacaoTexts";
import {
  IMPORTACAO_COLORS,
  IMPORTACAO_MUNICIPIO_COLORS,
} from "@/components/ImportacaoDashboard/importacaoTheme";
import type { ImportacaoDashboardModel } from "@/components/ImportacaoDashboard/useImportacaoDashboard";
import { PROTO_GAP } from "@/components/ProtoPanel/protoStyles";
import {
  formatDolares,
  formatQuilos,
  formatValorMedio,
} from "@/features/panels/exportacao/exportacaoFormat";
import type { ImportacaoPanelData } from "@/features/panels/importacao/importacaoPanel";
import type { HBarRow } from "@/features/panels/hbarChart";
import { describeMesAno } from "@/features/panels/periodoMensal";
import { describeTerritorialPlace } from "@/features/panels/territorialPlace";

export type ImportacaoViewProps = {
  data: ImportacaoPanelData;
  dashboard: ImportacaoDashboardModel;
};

// Célula da grade: o card preenche a altura toda dela.
const Slot = ({ children }: { children: ReactNode }) => (
  <div className="flex min-w-0 flex-col [&>*]:flex-1">{children}</div>
);

// Linhas de dois cards do protótipo; uma coluna só até 1000 px, onde as
// barras com nomes longos de seção e produto não cabem lado a lado.
const ROW = `grid grid-cols-2 ${PROTO_GAP} max-[1000px]:grid-cols-1`;

const Column = ({ children }: { children: ReactNode }) => (
  <div className={`flex min-w-0 flex-col ${PROTO_GAP}`}>{children}</div>
);

const fmtDolares = (value: number) => formatDolares(value);

const barras = (
  itens: readonly { nome: string; valor: number }[],
  color: string,
): HBarRow[] =>
  itens.map(({ nome, valor }) => ({ label: nome, value: valor, color }));

const porCampo = (
  grupos: readonly { nome: string; fob: number; kg: number }[],
  campo: "fob" | "kg",
  color: string,
) =>
  barras(
    grupos.map((grupo) => ({ nome: grupo.nome, valor: grupo[campo] })),
    color,
  );

// O que todo card recebe: o lugar e o mês já escritos, o retry da carga.
const cardBase = ({ data, dashboard }: ImportacaoViewProps) => {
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

// Ranking da importação: o aviso de lista vazia fala de importação.
const Ranking = (props: ExportacaoRankingCardProps) => (
  <ExportacaoRankingCard emptyText={IMPORTACAO_EMPTY_RANKING} {...props} />
);

// Países de origem e seções: as listas inteiras, com rolagem, ao lado do mapa.
const GeralListas = (props: ImportacaoViewProps) => {
  const { data, subtitle, onRetry } = cardBase(props);
  const comum = {
    subtitle,
    state: props.dashboard.states.geralRankings,
    onRetry,
    valueLabel: IMPORTACAO_VALUE_LABELS.fob,
    formatValue: fmtDolares,
    scroll: true,
  };

  return (
    <Column>
      <Ranking
        {...comum}
        title={IMPORTACAO_CARD_TITLES.paises}
        info={IMPORTACAO_INFO.paises}
        rows={barras(
          data.geral.paises.map((pais) => ({
            nome: pais.nome,
            valor: pais.fob,
          })),
          IMPORTACAO_COLORS.paises,
        )}
        labelWidth={{ wide: 136, narrow: 104 }}
      />
      <Ranking
        {...comum}
        title={IMPORTACAO_CARD_TITLES.secoes}
        info={IMPORTACAO_INFO.secoes}
        rows={porCampo(data.geral.secoes, "fob", IMPORTACAO_COLORS.secoes)}
      />
    </Column>
  );
};

/**
 * Aba Geral do protótipo: os dois números (com o domicílio fiscal), a série
 * do mês em cada ano e, lado a lado, o mapa municipal e as listas de países
 * de origem e de seções. A seção do filtro não vale aqui.
 *
 * @example <ImportacaoGeralView data={panel} dashboard={dashboard} />
 */
export const ImportacaoGeralView = (props: ImportacaoViewProps) => {
  const card = cardBase(props);
  const { states, selection, changeTerritorial } = props.dashboard;

  return (
    <Column>
      <ImportacaoBigNumbers
        totais={card.data.geral.totais}
        caption={card.subtitle}
        aba="geral"
        state={states.geralNumeros}
        onRetry={card.onRetry}
      />
      <ImportacaoSerieAnualCard {...card} state={states.geralSerie} />
      <div className={ROW}>
        <Slot>
          <ImportacaoMapaCard
            data={card.data}
            periodo={card.periodo}
            selection={selection}
            onFiltersChange={changeTerritorial}
            state={states.geralMapa}
            onRetry={card.onRetry}
          />
        </Slot>
        <GeralListas {...props} />
      </div>
    </Column>
  );
};

// Altura das listas com rolagem da aba Por produto: a das 13 linhas dos
// maiores municípios (34 px cada), para o card do valor médio terminar junto
// com o vizinho e os de produtos terem a mesma altura.
const LISTA_PRODUTO_ALTURA = 450;

// Valor médio por produto (50 maiores, com rolagem) e maiores municípios,
// lado a lado.
const ProdutoMedioMunicipios = (props: ImportacaoViewProps) => {
  const { data, subtitle, onRetry } = cardBase(props);
  const comum = {
    subtitle: withSecaoSubtitle(subtitle, data),
    state: props.dashboard.states.produtoRankings,
    onRetry,
  };

  return (
    <div className={ROW}>
      <Slot>
        <Ranking
          {...comum}
          title={IMPORTACAO_CARD_TITLES.valorMedio}
          info={IMPORTACAO_INFO.valorMedio}
          rows={barras(data.produto.valorMedio, IMPORTACAO_COLORS.valorMedio)}
          valueLabel={IMPORTACAO_VALUE_LABELS.valorMedio}
          formatValue={formatValorMedio}
          scroll
          scrollMaxHeight={LISTA_PRODUTO_ALTURA}
        />
      </Slot>
      <Slot>
        <Ranking
          {...comum}
          title={IMPORTACAO_CARD_TITLES.municipios}
          info={IMPORTACAO_INFO.municipios}
          rows={data.produto.maioresMunicipios.map((municipio, index) => ({
            label: municipio.nome,
            value: municipio.fob,
            color:
              IMPORTACAO_MUNICIPIO_COLORS[
                index % IMPORTACAO_MUNICIPIO_COLORS.length
              ],
          }))}
          valueLabel={IMPORTACAO_VALUE_LABELS.fob}
          formatValue={fmtDolares}
          labelWidth={{ wide: 136, narrow: 104 }}
        />
      </Slot>
    </div>
  );
};

// Produtos por valor e por peso, lado a lado, nos 50 maiores com rolagem.
const ProdutoProdutos = (props: ImportacaoViewProps) => {
  const { data, subtitle, onRetry } = cardBase(props);
  const comum = {
    subtitle: withSecaoSubtitle(subtitle, data),
    state: props.dashboard.states.produtoRankings,
    onRetry,
  };

  return (
    <div className={ROW}>
      <Slot>
        <Ranking
          {...comum}
          title={IMPORTACAO_CARD_TITLES.produtosFob}
          info={IMPORTACAO_INFO.produtosFob}
          rows={porCampo(
            data.produto.produtosFob,
            "fob",
            IMPORTACAO_COLORS.produtosFob,
          )}
          valueLabel={IMPORTACAO_VALUE_LABELS.fob}
          formatValue={fmtDolares}
          scroll
          scrollMaxHeight={LISTA_PRODUTO_ALTURA}
        />
      </Slot>
      <Slot>
        <Ranking
          {...comum}
          title={IMPORTACAO_CARD_TITLES.produtosKg}
          info={IMPORTACAO_INFO.produtosKg}
          rows={porCampo(
            data.produto.produtosKg,
            "kg",
            IMPORTACAO_COLORS.produtosKg,
          )}
          valueLabel={IMPORTACAO_VALUE_LABELS.kg}
          formatValue={formatQuilos}
          scroll
          scrollMaxHeight={LISTA_PRODUTO_ALTURA}
        />
      </Slot>
    </div>
  );
};

/**
 * Aba Por produto do protótipo: os dois números do recorte com a seção, o
 * valor médio de cada mês, o valor médio por produto ao lado dos maiores
 * municípios e os produtos por valor e por peso.
 *
 * @example <ImportacaoProdutoView data={panel} dashboard={dashboard} />
 */
export const ImportacaoProdutoView = (props: ImportacaoViewProps) => {
  const card = cardBase(props);
  const { states } = props.dashboard;

  return (
    <Column>
      <ImportacaoBigNumbers
        totais={card.data.produto.totais}
        caption={withSecaoSubtitle(card.subtitle, card.data)}
        aba="produto"
        state={states.produtoNumeros}
        onRetry={card.onRetry}
      />
      <ImportacaoValorMedioMensalCard {...card} state={states.produtoSerie} />
      <ProdutoMedioMunicipios {...props} />
      <ProdutoProdutos {...props} />
    </Column>
  );
};
