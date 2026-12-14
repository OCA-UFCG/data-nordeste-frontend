// ⓘ da rosca "Domicílios por destino do lixo", do documento "Texto base (i)
// painéis 2.0" da equipe (02/12/2026). Em .tsx porque leva lista com o nome
// de cada destino em negrito.

// O balão e a folha do ⓘ espaçam parágrafos (`p + p`); a lista segue o ritmo.
const LIST_CLASS = "mt-1.5 list-disc space-y-0.5 pl-4";

const LIXO_DESTINO_DEFINITIONS = [
  {
    term: "Coletado no domicílio por serviço de limpeza:",
    rest: " o lixo é coletado por serviço de limpeza de empresa pública ou particular diretamente na casa, no prédio, na calçada em frente ao domicílio ou a uma distância curta (até cerca de 100 metros).",
  },
  {
    term: "Depositado em caçamba de serviço de limpeza:",
    rest: " o lixo é levado pelos moradores de diversas casas ou prédios para uma mesma caçamba, tanque ou depósito, em local público, para ser recolhido depois por serviço de limpeza de empresa pública ou particular.",
  },
  {
    term: "Queimado na propriedade:",
    rest: " o lixo é queimado no terreno ou propriedade onde se localiza a habitação.",
  },
  {
    term: "Enterrado na propriedade:",
    rest: " o lixo é enterrado no terreno ou propriedade onde se localiza a habitação.",
  },
  {
    term: "Jogado em terreno baldio, encosta ou área pública:",
    rest: " o lixo é jogado em terreno baldio (sem uso ou proveito, em área urbana ou rural), encosta ou espaço público, como ruas, alamedas, parques e praças.",
  },
  {
    term: "Outro destino:",
    rest: " qualquer destino que não se enquadre nas categorias anteriores, como uso para adubo, compostagem ou descarte em rio.",
  },
] as const;

export const LIXO_DESTINOS_INFO = (
  <>
    <p>
      Número de domicílios particulares permanentes ocupados de acordo com o
      destino dado ao lixo gerado nas atividades domésticas, considerando o ano
      censitário e o recorte geográfico selecionados. Os percentuais são
      calculados em relação ao total de domicílios, permitindo identificar as
      formas predominantes de destinação dos resíduos domiciliares.
    </p>
    <p>
      As categorias seguem a classificação do Instituto Brasileiro de Geografia
      e Estatística (IBGE), contemplando diferentes formas de coleta e
      destinação do lixo.
    </p>
    <ul className={LIST_CLASS}>
      {LIXO_DESTINO_DEFINITIONS.map(({ term, rest }) => (
        <li key={term}>
          <b>{term}</b>
          {rest}
        </li>
      ))}
    </ul>
  </>
);
