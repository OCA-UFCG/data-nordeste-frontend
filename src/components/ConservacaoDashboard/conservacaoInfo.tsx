import type { ReactNode } from "react";

// ⓘ com negrito, listas e parágrafos, da seção 20 do Doc de revisão dos
// painéis (14/12/2026). Em .tsx por causa da marcação; os ⓘ de uma frase só
// continuam em `conservacaoTexts.ts` e `conservacaoUnidadeTexts.ts`.

// O balão e a folha do ⓘ espaçam parágrafos (`p + p`); a lista segue o ritmo.
const LIST_CLASS = "mt-1.5 list-disc space-y-0.5 pl-4";

// O `p + p` do ⓘ não pega o parágrafo depois de uma lista, que ficava colado
// nela: mesma margem dos parágrafos, 12 px na folha e 8 px no balão.
const AFTER_LIST_CLASS = "mt-3 in-data-[slot=popover-content]:mt-2";

const InfoList = ({ items }: { items: readonly ReactNode[] }) => (
  <ul className={LIST_CLASS}>
    {items.map((item, index) => (
      <li key={index}>{item}</li>
    ))}
  </ul>
);

const CNUC = "Cadastro Nacional de Unidades de Conservação (CNUC)";

const SNUC =
  "Sistema Nacional de Unidades de Conservação da Natureza (SNUC), instituído pela Lei nº 9.985/2000";

const INTEGRAL_OBJETIVO =
  "como objetivo básico preservar a natureza, sendo admitido apenas o uso indireto dos recursos naturais, ressalvadas as exceções previstas na legislação.";

const SUSTENTAVEL_OBJETIVO =
  "como objetivo básico compatibilizar a conservação da natureza com o uso sustentável de parcela dos seus recursos naturais.";

export const CONSERVACAO_ACUMULADO_INFO = (
  <p>
    <b>Área acumulada das Unidades de Conservação (UCs)</b> expressa em hectares
    (ha), considerando o recorte geográfico selecionado. O indicador é calculado
    pela soma das áreas das Unidades de Conservação criadas até cada ano de
    referência, permitindo acompanhar a ampliação das áreas destinadas à
    conservação ambiental ao longo do tempo.
  </p>
);

export const CONSERVACAO_PLANO_INFO = (
  <>
    <p>
      O <b>Plano de Manejo</b> é um documento técnico que, com fundamento nos
      objetivos gerais da Unidade de Conservação, estabelece seu zoneamento e as
      normas que orientam o uso da área, o manejo dos recursos naturais e a
      implantação das estruturas físicas necessárias à sua gestão, conforme
      estabelecido pela Lei nº 9.985/2000, que institui o Sistema Nacional de
      Unidades de Conservação da Natureza (SNUC).
    </p>
    <p>
      A existência desse instrumento é importante para orientar as ações de
      gestão, conservação da biodiversidade e uso dos recursos naturais,
      respeitando os objetivos e as particularidades de cada categoria de
      Unidade de Conservação. A categoria “Sem informação” indica a ausência de
      dados sobre a existência do Plano de Manejo, não significando,
      necessariamente, que a UC não possua esse documento.
    </p>
  </>
);

const GrupoInfo = ({
  grupo,
  objetivo,
  quantidade,
  categorias,
}: {
  grupo: string;
  objetivo: string;
  quantidade: string;
  categorias: readonly string[];
}) => (
  <>
    <p>
      <b>Área das Unidades de Conservação (UCs)</b> do grupo de <b>{grupo}</b>,
      expressa em hectares (ha), por categoria de manejo, considerando o recorte
      geográfico selecionado.
    </p>
    <p>
      As Unidades de Conservação de {grupo} têm {objetivo}
    </p>
    <p>
      De acordo com o {SNUC}, esse grupo compreende {quantidade} categorias:
    </p>
    <InfoList items={categorias} />
    <p className={AFTER_LIST_CLASS}>
      As categorias são ordenadas de forma decrescente pela área, permitindo
      identificar aquelas com maior extensão territorial no grupo de {grupo}.
    </p>
  </>
);

export const CONSERVACAO_INTEGRAL_INFO = (
  <GrupoInfo
    grupo="Proteção Integral"
    objetivo={INTEGRAL_OBJETIVO}
    quantidade="cinco"
    categorias={[
      "Estação Ecológica;",
      "Reserva Biológica;",
      "Parque Nacional, Estadual ou Natural Municipal;",
      "Monumento Natural;",
      "Refúgio de Vida Silvestre.",
    ]}
  />
);

export const CONSERVACAO_SUSTENTAVEL_INFO = (
  <GrupoInfo
    grupo="Uso Sustentável"
    objetivo={SUSTENTAVEL_OBJETIVO}
    quantidade="sete"
    categorias={[
      "Área de Proteção Ambiental (APA);",
      "Área de Relevante Interesse Ecológico (ARIE);",
      "Floresta Nacional, Estadual ou Municipal;",
      "Reserva Extrativista (RESEX);",
      "Reserva de Fauna;",
      "Reserva de Desenvolvimento Sustentável (RDS);",
      "Reserva Particular do Patrimônio Natural (RPPN).",
    ]}
  />
);

export const UC_GRUPO_INFO = (
  <>
    <p>
      O {SNUC}, classifica as Unidades de Conservação (UCs) em dois grupos, de
      acordo com seus objetivos de conservação e formas de utilização dos
      recursos naturais:
    </p>
    <InfoList
      items={[
        `Proteção Integral: tem ${INTEGRAL_OBJETIVO}`,
        `Uso Sustentável: tem ${SUSTENTAVEL_OBJETIVO}`,
      ]}
    />
  </>
);

export const UC_CATEGORIA_INFO = (
  <>
    <p>
      O {SNUC}, estabelece 12 categorias de Unidades de Conservação (UCs),
      distribuídas em dois grupos: Proteção Integral e Uso Sustentável.
    </p>
    <p>
      <b>Grupo de Proteção Integral (5 categorias):</b>
    </p>
    <InfoList
      items={[
        "Estação Ecológica (ESEC);",
        "Reserva Biológica (REBIO);",
        "Parque Nacional, Estadual ou Natural Municipal;",
        "Monumento Natural (MONA); e",
        "Refúgio de Vida Silvestre (RVS).",
      ]}
    />
    <p className={AFTER_LIST_CLASS}>
      <b>Grupo de Uso Sustentável (7 categorias):</b>
    </p>
    <InfoList
      items={[
        "Área de Proteção Ambiental (APA);",
        "Área de Relevante Interesse Ecológico (ARIE);",
        "Floresta Nacional, Estadual ou Municipal;",
        "Reserva Extrativista (RESEX);",
        "Reserva de Fauna;",
        "Reserva de Desenvolvimento Sustentável (RDS); e",
        "Reserva Particular do Patrimônio Natural (RPPN).",
      ]}
    />
    <p className={AFTER_LIST_CLASS}>
      Cada categoria possui objetivos específicos de conservação e normas que
      orientam a gestão da área e as formas permitidas de utilização dos
      recursos naturais.
    </p>
  </>
);

export const UC_BIOMAS_INFO = (
  <>
    <p>
      Bioma ou biomas em que a Unidade de Conservação (UC) selecionada está
      inserida, conforme os registros do {CNUC}.
    </p>
    <p>
      Um bioma é uma unidade de classificação ecológica que reúne comunidades
      biológicas e ecossistemas com características semelhantes, principalmente
      quanto à vegetação e às condições climáticas. O Brasil possui seis biomas
      continentais: Amazônia, Caatinga, Cerrado, Mata Atlântica, Pampa e
      Pantanal.
    </p>
  </>
);

export const UC_MAPA_INFO = (
  <>
    <p>
      Limites geográficos da Unidade de Conservação (UC) selecionada, conforme
      os dados geoespaciais disponibilizados pelo {CNUC}.
    </p>
    <p>
      A área destacada em verde representa a extensão territorial da Unidade de
      Conservação, permitindo visualizar sua configuração espacial.
    </p>
  </>
);

const INSTRUMENTOS = [
  {
    term: "Programas, projetos de gestão integrada e reconhecimento internacional:",
    rest: " participação em iniciativas de conservação e gestão integrada, como mosaicos de Unidades de Conservação e reconhecimento como Sítio Ramsar.",
  },
  {
    term: "Plano de Manejo:",
    rest: " documento técnico que estabelece o zoneamento e as normas de uso da área e de manejo dos recursos naturais da UC.",
  },
  {
    term: "Ato legal de criação:",
    rest: " instrumento jurídico que formaliza a criação da Unidade de Conservação.",
  },
  {
    term: "Formação do Conselho Gestor:",
    rest: " informações sobre a constituição do conselho responsável por contribuir para a gestão participativa da UC, com caráter consultivo ou deliberativo, conforme a categoria de manejo e a legislação aplicável.",
  },
] as const;

export const UC_INSTRUMENTOS_INFO = (
  <>
    <p>
      Informações sobre os instrumentos legais e de gestão da Unidade de
      Conservação (UC) selecionada, bem como sua participação em iniciativas de
      gestão integrada e de reconhecimento internacional, conforme os registros
      do {CNUC}.
    </p>
    <p>As informações contemplam:</p>
    <InfoList
      items={INSTRUMENTOS.map(({ term, rest }) => (
        <>
          <b>{term}</b>
          {rest}
        </>
      ))}
    />
    <p className={AFTER_LIST_CLASS}>
      A indicação “Sem informação” corresponde à ausência de dados no CNUC, não
      significando, necessariamente, a inexistência do instrumento de gestão.
    </p>
  </>
);
