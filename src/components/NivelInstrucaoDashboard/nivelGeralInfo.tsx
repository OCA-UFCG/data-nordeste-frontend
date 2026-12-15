// ⓘ dos cards da aba Geral, do feedback do nível de instrução (12/2026),
// itens 5, 6 e 7. Em .tsx porque levam a lista das quatro categorias, como o
// `lixoDestinosInfo.tsx`; os ⓘ das etapas, só com parágrafos, ficam em
// `nivelEtapaInfo.ts`.

import type { ReactNode } from "react";
import { NIVEL_FUNDAMENTAL_OBS } from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTexts";
import { ProtoRichParagraphs } from "@/components/ProtoPanel/ProtoRichParagraphs";

// O ⓘ só espaça p + p: a margem de baixo afasta o parágrafo depois da lista.
const LIST_CLASS = "my-1.5 list-disc space-y-0.5 pl-4";

// As quatro categorias, com a pontuação do documento (itens 6 e 7).
const NIVEL_CATEGORIAS = [
  "Sem instrução e ensino fundamental incompleto;",
  "Ensino fundamental completo e médio incompleto;",
  "Ensino médio completo e superior incompleto; e",
  "Ensino superior completo.",
] as const;

// As mesmas categorias com a definição de cada uma (item 5).
const NIVEL_CATEGORIA_DEFINITIONS = [
  {
    term: "Sem instrução e ensino fundamental incompleto:",
    rest: " pessoas que não frequentaram a escola ou não concluíram o ensino fundamental;",
  },
  {
    term: "Ensino fundamental completo e médio incompleto:",
    rest: " pessoas que concluíram o ensino fundamental, mas não concluíram o ensino médio;",
  },
  {
    term: "Ensino médio completo e superior incompleto:",
    rest: " pessoas que concluíram o ensino médio, mas não concluíram o ensino superior; e",
  },
  {
    term: "Ensino superior completo:",
    rest: " pessoas que concluíram um curso de graduação.",
  },
] as const;

const CategoriasList = () => (
  <ul className={LIST_CLASS}>
    {NIVEL_CATEGORIAS.map((categoria) => (
      <li key={categoria}>{categoria}</li>
    ))}
  </ul>
);

const DefinitionsList = () => (
  <ul className={LIST_CLASS}>
    {NIVEL_CATEGORIA_DEFINITIONS.map(({ term, rest }) => (
      <li key={term}>
        <b>{term}</b>
        {rest}
      </li>
    ))}
  </ul>
);

const FundamentalObs = () => (
  <ProtoRichParagraphs paragraphs={NIVEL_FUNDAMENTAL_OBS} />
);

const NIVEIS_INFO = (
  <>
    <p>
      Distribuição da população de 25 anos ou mais de idade por nível de
      instrução, considerando o ano censitário e o recorte geográfico
      selecionados. O nível de instrução corresponde à etapa mais elevada de
      escolaridade formal concluída pelo indivíduo, sendo classificado nas
      seguintes categorias:
    </p>
    <DefinitionsList />
    <p>
      Os percentuais representam a proporção de pessoas em cada categoria em
      relação ao total da população de 25 anos ou mais considerada no indicador.
    </p>
    <FundamentalObs />
  </>
);

const SEXO_INFO = (
  <>
    <p>
      Distribuição da população de 25 anos ou mais de idade por sexo e nível de
      instrução, considerando o ano censitário e o recorte geográfico
      selecionados. O nível de instrução corresponde à etapa mais elevada de
      escolaridade formal concluída pelo indivíduo, sendo classificado em quatro
      categorias:
    </p>
    <CategoriasList />
    <p>
      As diferentes cores representam as categorias de nível de instrução,
      permitindo comparar a distribuição de homens e mulheres segundo a
      escolaridade.
    </p>
    <FundamentalObs />
  </>
);

const MUNICIPIOS_INFO = (
  <>
    <p>
      Distribuição percentual da população de 25 anos ou mais de idade por nível
      de instrução em cada município, considerando o ano censitário e o recorte
      geográfico selecionados. O percentual é calculado dividindo-se o número de
      pessoas em cada categoria de nível de instrução pelo total da população de
      25 anos ou mais considerada no indicador em cada município e
      multiplicando-se o resultado por 100.
    </p>
    <p>
      As diferentes cores representam as quatro categorias de nível de
      instrução:
    </p>
    <CategoriasList />
    <p>
      Essa representação permite comparar o perfil de escolaridade da população
      entre os municípios. A soma dos percentuais apresentados nos rótulos pode
      diferir de 100% em razão do arredondamento dos valores.
    </p>
    <FundamentalObs />
  </>
);

/**
 * Conteúdo do ⓘ de cada card da aba Geral, para o `text` do `ProtoCardInfo`.
 *
 * @example <ProtoCardInfo title={NIVEL_GERAL_CARD_TITLES.sexo} text={NIVEL_GERAL_INFO.sexo} />
 */
export const NIVEL_GERAL_INFO: Record<
  "niveis" | "sexo" | "municipios",
  ReactNode
> = {
  niveis: NIVEIS_INFO,
  sexo: SEXO_INFO,
  municipios: MUNICIPIOS_INFO,
};
