import type { ReactNode } from "react";
import type { FneTextCard } from "@/components/FneDashboard/fneCardTexts";
import type { FneVisao } from "@/features/panels/fne/fneFilters";

// Textos do ⓘ de cada card, aba por aba. Os marcados "revisão" vêm do doc
// "Feedback - painéis" (Lucianna, ponto 23, 14/12/2026), com o negrito, os
// parágrafos e a lista do documento; por isso em JSX. Os outros seguem o doc
// "Texto base (i) painéis 2.0" (seções 30 e 31, FNE) até a editoria decidir.

// O popover só separa `<p>` irmãos (`[&>p+p]:mt-2`): a lista e o parágrafo
// depois dela levam `mt-2` explícito, como no AridezIndexInfo.
const LIST_CLASS = "mt-2 list-disc pl-5";

/**
 * ⓘ dos cards do FNE, por aba e por card.
 *
 * @example <ProtoCardInfo title={title} text={FNE_CARD_INFO.valor.setores} />
 */
export const FNE_CARD_INFO: Record<FneVisao, Record<FneTextCard, ReactNode>> = {
  quantidade: {
    total:
      "Número de operações de crédito realizadas pelo Banco do Nordeste com recursos do Fundo Constitucional de Financiamento do Nordeste (FNE), no território e no ano selecionados. O FNE é um instrumento de desenvolvimento regional que oferece crédito com condições diferenciadas a empreendedores, empresas e produtores rurais para financiar atividades produtivas na área de atuação da Sudene.",

    // Revisão, item 6.
    ranking: (
      <>
        <p>
          Top 20 municípios com o maior número de operações de financiamento
          contratadas com recursos do{" "}
          <b>Fundo Constitucional de Financiamento do Nordeste (FNE)</b>,
          considerando o ano e o recorte geográfico selecionados.
        </p>
        <p>
          Os municípios são ordenados de forma decrescente pelo número total de
          contratações. Para cada município, são apresentados o total de
          operações e o destaque por setor econômico, finalidade do
          financiamento e programa do FNE, com a respectiva quantidade de
          operações.
        </p>
      </>
    ),

    // Revisão, item 6 (setor).
    setores:
      "Número de operações de financiamento contratadas com recursos do Fundo Constitucional de Financiamento do Nordeste (FNE), acumulado no ano selecionado e distribuído por setor, considerando o recorte geográfico de referência.",

    // Revisão, item 7.
    portes:
      "Percentual das operações de financiamento contratadas com recursos do Fundo Constitucional de Financiamento do Nordeste (FNE) por porte empresarial, considerando o ano e o recorte geográfico selecionados.",
    estados:
      "Número de operações de financiamento contratadas com recursos do Fundo Constitucional de Financiamento do Nordeste (FNE) em cada estado, considerando o território e o ano selecionados. No recorte da Sudene, a contagem inclui apenas as operações nos municípios abrangidos por sua área de atuação.",

    // Revisão, item 8.
    semiarido:
      "Número de operações de financiamento contratadas com recursos do Fundo Constitucional de Financiamento do Nordeste (FNE), considerando o ano e o recorte geográfico selecionados. As contratações são agrupadas de acordo com a localização dos municípios em relação à delimitação oficial do Semiárido brasileiro, permitindo comparar o número de operações realizadas dentro e fora dessa região.",

    // Revisão, item 9.
    portesPopulacionais: (
      <>
        <p>
          Número de operações de financiamento contratadas com recursos do Fundo
          Constitucional de Financiamento do Nordeste (FNE) por porte
          populacional dos municípios, considerando o ano e o recorte geográfico
          selecionados.
        </p>
        <p>
          Os municípios são classificados em três categorias, de acordo com o
          número de habitantes:
        </p>
        <ul className={LIST_CLASS}>
          <li>
            <b>Pequeno porte:</b> até 50 mil habitantes;
          </li>
          <li>
            <b>Médio porte:</b> acima de 50 mil e até 100 mil habitantes; e
          </li>
          <li>
            <b>Grande porte:</b> acima de 100 mil habitantes.
          </li>
        </ul>
        <p className="mt-2">
          Essa classificação permite comparar a distribuição das contratações do
          FNE entre municípios de diferentes portes populacionais.
        </p>
      </>
    ),

    // Revisão, item 10.
    tipologias: (
      <>
        <p>
          Número de operações de financiamento contratadas com recursos do Fundo
          Constitucional de Financiamento do Nordeste (FNE), segundo a tipologia
          da Política Nacional de Desenvolvimento Regional (PNDR), considerando
          o ano e o recorte geográfico selecionados. A tipologia da PNDR é uma
          classificação territorial que considera critérios de renda e dinamismo
          econômico, contribuindo para a identificação das desigualdades
          regionais e a definição de áreas prioritárias para a atuação da
          política.
        </p>
        <p>
          As categorias são ordenadas de forma decrescente pelo número de
          contratações, permitindo identificar a distribuição das operações de
          financiamento do FNE entre territórios com diferentes características
          socioeconômicas.
        </p>
      </>
    ),

    // WARNING: o item 11 da revisão traz texto de RIDE sob o título "tipologia
    // PNDR"; esperando a editoria (14/12/2026).
    rides:
      "Número de operações de financiamento do FNE nos municípios que integram cada Região Integrada de Desenvolvimento (RIDE) e nos municípios fora dessas regiões. Uma RIDE reúne municípios de diferentes unidades da Federação para articular ações de desenvolvimento regional.",
  },
  valor: {
    total:
      "Soma dos valores das operações de crédito contratadas com recursos do Fundo Constitucional de Financiamento do Nordeste (FNE), no ano e no recorte territorial selecionados. O FNE oferece crédito para financiar atividades produtivas e apoiar o desenvolvimento econômico e social na área de atuação da Sudene.",

    // Revisão, item 8.
    ranking: (
      <>
        <p>
          Top 20 municípios com os maiores valores de financiamento contratados
          com recursos do{" "}
          <b>Fundo Constitucional de Financiamento do Nordeste (FNE)</b>,
          considerando o ano e o recorte geográfico selecionados.
        </p>
        <p>
          Os municípios são ordenados de forma decrescente pelo valor total
          contratado. Para cada município, são apresentados o valor total das
          contratações e os destaques referentes ao setor, à finalidade do
          financiamento e ao programa do FNE, acompanhados do respectivo valor
          contratado.
        </p>
      </>
    ),

    // Revisão, item 9.
    setores: (
      <>
        <p>
          Valor acumulado das operações de financiamento contratadas com
          recursos do Fundo Constitucional de Financiamento do Nordeste (FNE),
          expresso em reais (R$), por setor, considerando o ano e o recorte
          geográfico selecionados.
        </p>
        <p>
          O indicador é calculado pela soma dos valores das operações de
          financiamento contratadas em cada setor, permitindo identificar
          aqueles com maior participação no montante total de recursos
          contratados.
        </p>
      </>
    ),

    // Revisão, item 11.
    portes:
      "Percentual do valor das operações de financiamento contratadas com recursos do Fundo Constitucional de Financiamento do Nordeste (FNE) por porte empresarial, considerando o ano e o recorte geográfico selecionados.",

    // Revisão, item 12.
    estados:
      "Valor total das operações de financiamento contratadas com recursos do Fundo Constitucional de Financiamento do Nordeste (FNE) por estado, expresso em reais (R$), considerando o ano e o recorte geográfico selecionados.",

    // Revisão, item 13.
    semiarido: (
      <>
        <p>
          Valor total das operações de financiamento contratadas com recursos do
          Fundo Constitucional de Financiamento do Nordeste (FNE), expresso em
          reais (R$), considerando o ano e o recorte geográfico selecionados.
        </p>
        <p>
          Os valores contratados são agrupados de acordo com a localização dos
          municípios em relação à delimitação oficial do Semiárido brasileiro,
          permitindo comparar o montante de recursos financeiros contratados
          dentro e fora dessa região.
        </p>
      </>
    ),

    // Revisão, item 14.
    portesPopulacionais: (
      <>
        <p>
          Valor total das operações de financiamento contratadas com recursos do
          Fundo Constitucional de Financiamento do Nordeste (FNE), expresso em
          reais (R$), por porte populacional dos municípios, considerando o ano
          e o recorte geográfico selecionados.
        </p>
        <p>
          Os municípios são classificados em três categorias, de acordo com o
          número de habitantes:
        </p>
        <ul className={LIST_CLASS}>
          <li>
            <b>Pequeno porte:</b> até 50 mil habitantes;
          </li>
          <li>
            <b>Médio porte:</b> acima de 50 mil e até 100 mil habitantes;
          </li>
          <li>
            <b>Grande porte:</b> acima de 100 mil habitantes.
          </li>
        </ul>
        <p className="mt-2">
          Essa classificação permite comparar a distribuição dos recursos
          financeiros contratados entre municípios de diferentes portes
          populacionais.
        </p>
      </>
    ),

    // Revisão, item 15.
    tipologias: (
      <>
        <p>
          Valor total das operações de financiamento contratadas com recursos do
          Fundo Constitucional de Financiamento do Nordeste (FNE), expresso em
          reais (R$), segundo a tipologia da Política Nacional de
          Desenvolvimento Regional (PNDR), considerando o ano e o recorte
          geográfico selecionados.
        </p>
        <p>
          A tipologia da PNDR é uma classificação territorial baseada em
          critérios de renda e dinamismo econômico, que auxilia na identificação
          das desigualdades regionais e na definição de áreas prioritárias para
          a atuação da política.
        </p>
        <p>
          As categorias são ordenadas de forma decrescente pelo valor total
          contratado, permitindo identificar a distribuição dos recursos
          financeiros do FNE entre territórios com diferentes características
          socioeconômicas.
        </p>
      </>
    ),

    // Revisão, item 17.
    rides: (
      <>
        <p>
          Valor total das operações de financiamento contratadas com recursos do
          Fundo Constitucional de Financiamento do Nordeste (FNE), expresso em
          reais (R$), de acordo com a inserção dos municípios nas Regiões
          Integradas de Desenvolvimento (RIDEs), considerando o ano e o recorte
          geográfico selecionados.
        </p>
        <p>
          As RIDEs são recortes territoriais que abrangem municípios de
          diferentes unidades da Federação, instituídos com o objetivo de
          articular ações administrativas e políticas públicas voltadas ao
          desenvolvimento regional.
        </p>
      </>
    ),
  },
};
