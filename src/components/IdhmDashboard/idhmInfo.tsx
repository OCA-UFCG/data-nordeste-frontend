import type { ReactNode } from "react";
import type { IdhmIndicadores } from "@/features/panels/idhm/idhmPanel";

// Textos dos ⓘ do documento "Texto base (i) painéis 2.0" da equipe
// (02/12/2026). Em .tsx porque as faixas do IDHM e os extremos do Gini vêm
// em lista, com o termo em negrito.

// O balão e a folha do ⓘ espaçam parágrafos (`p + p`); a lista segue o ritmo.
const LIST_CLASS = "mt-1.5 list-disc space-y-0.5 pl-4";

type IdhmInfoTerm = { term: string; rest: string };

const IdhmInfoList = ({ items }: { items: readonly IdhmInfoTerm[] }) => (
  <ul className={LIST_CLASS}>
    {items.map(({ term, rest }) => (
      <li key={term}>
        <b>{term}</b>
        {rest}
      </li>
    ))}
  </ul>
);

// IMPORTANT: as mesmas faixas de `IDHM_CLASSES`; mudar uma pede mudar a outra.
const IDHM_LEVELS: readonly IdhmInfoTerm[] = [
  { term: "Muito baixo:", rest: " 0 a 0,49" },
  { term: "Baixo:", rest: " 0,50 a 0,59" },
  { term: "Médio:", rest: " 0,60 a 0,69" },
  { term: "Alto:", rest: " 0,70 a 0,79" },
  { term: "Muito alto:", rest: " 0,80 a 1" },
];

const GINI_EXTREMES: readonly IdhmInfoTerm[] = [
  { term: "0 (zero):", rest: " igualdade perfeita, todos têm a mesma renda." },
  {
    term: "1 (um):",
    rest: " desigualdade máxima, uma única pessoa detém toda a renda e as demais nada possuem.",
  },
];

const IDHM_INFO = (
  <>
    <p>
      Índice de Desenvolvimento Humano Municipal, uma adaptação do IDH usada
      para medir o desenvolvimento dos municípios brasileiros. Varia de 0 a 1, e
      valores mais altos indicam melhor qualidade de vida.
    </p>
    <p>
      É calculado a partir de três subíndices: educação, longevidade e renda. Os
      níveis de classificação são:
    </p>
    <IdhmInfoList items={IDHM_LEVELS} />
  </>
);

const GINI_INFO = (
  <>
    <p>
      Medida de desigualdade econômica, frequentemente usada para avaliar a
      distribuição de renda em uma população. Varia de 0 a 1, onde:
    </p>
    <IdhmInfoList items={GINI_EXTREMES} />
  </>
);

// O ⓘ de cada número (antes o `BN_INFO` do protótipo).
export const IDHM_BIG_NUMBER_INFO: Record<keyof IdhmIndicadores, ReactNode> = {
  idhm: IDHM_INFO,
  educacao:
    "Subíndice do IDHM que mede o nível educacional, combinando a escolaridade da população adulta e o fluxo escolar da população jovem, que acompanha os estudantes em idade escolar nos momentos importantes de sua formação. Varia de 0 a 1, e valores mais altos indicam melhores condições educacionais.",
  longevidade:
    "Subíndice do IDHM que mede a longevidade da população, a partir da esperança de vida ao nascer. Varia de 0 a 1, e valores mais altos indicam maior expectativa de vida.",
  renda:
    "Subíndice do IDHM que mede o padrão de vida da população, a partir do PIB per capita ajustado ao poder de compra. Varia de 0 a 1, e valores mais altos indicam maior capacidade de consumo e acesso a bens e serviços.",
  gini: GINI_INFO,
  rendaPerCapita:
    "Indica quanto cada pessoa teria, em média, se a renda total fosse dividida igualmente entre todos os habitantes, independentemente de estarem trabalhando ou não.",
};

export const IDHM_SERIE_INFO = (
  <>
    <p>
      Mostra a dinâmica do Índice de Desenvolvimento Humano Municipal ao longo
      dos censos demográficos. O IDHM varia de 0 a 1, e valores mais altos
      indicam melhor qualidade de vida.
    </p>
    <p>As cores das barras acompanham os níveis de classificação do IDHM:</p>
    <IdhmInfoList items={IDHM_LEVELS} />
  </>
);
