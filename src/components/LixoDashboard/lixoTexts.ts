// Textos do painel de destino do lixo (Figma "Destino do lixo · desktop" e a
// entrada "lixo" do Contentful). Ficam fora dos componentes para a página
// (servidor) e o painel (cliente) lerem a mesma redação.

// Selo da capa quando o Contentful não responde ("Painel de Infraestrutura e
// Saneamento").
export const LIXO_MACROTHEME = "Infraestrutura e Saneamento";

// Entrada "panels" do Contentful com os textos (a do Power BI que este substitui).
export const LIXO_PANEL_ID = "lixo";

// Título do Figma e do Power BI; a barra de filtros usa o nome curto do Figma.
export const LIXO_TITLE = "Domicílios por destino do lixo";
export const LIXO_SHORT_TITLE = "Destino do lixo";

// Fallback da capa: o texto de abertura do Figma.
export const LIXO_LEAD =
  "Veja quantos domicílios têm coleta de lixo, que outros destinos são usados e como isso varia entre os municípios.";

export const LIXO_CARD_TITLES = {
  coletado: "Percentual de lixo coletado por serviço de limpeza",
  jogado: "Descarte em terreno baldio, encosta ou área pública",
  serie: "Dinâmica temporal dos domicílios com coleta de lixo",
  destinos: "Domicílios por destino do lixo",
  mapa: "Percentual de domicílios com coleta de lixo",
  municipios: "Destino do lixo em cada município",
} as const;

// Título curto da série no celular (Figma "Destino do lixo · mobile").
export const LIXO_SERIE_MOBILE_TITLE =
  "Série temporal dos domicílios com coleta de lixo";

// Fonte da imagem baixada. INTENTIONAL: a página não repete a linha "Fonte dos
// dados" acima do botão do catálogo, que o Figma tem (pedido da equipe para os
// painéis novos, 30/11/2026).
export const LIXO_SOURCE = "Fonte: IBGE, Censo Demográfico · Data Nordeste";

export const LIXO_VALUE_LABEL = "Domicílios";

export const LIXO_COLETA_LABEL = "Domicílios com coleta";

export const LIXO_MAP_LABEL =
  "Mapa do percentual de domicílios com coleta de lixo por município";

// Textos dos ⓘ: documento "Texto base (i) painéis 2.0" da equipe (02/12/2026);
// o da rosca, com a lista de destinos, fica em `lixoDestinosInfo.tsx`.
// IMPORTANT: "com coleta" soma coletado no domicílio e caçamba de serviço de
// limpeza (como a série e o mapa do Power BI); o primeiro big number é só o
// coletado no domicílio.
// WARNING: o texto de "jogado" veio assim no documento, mas descreve a
// caçamba, não o terreno baldio; confirmar com a equipe.
export const LIXO_INFO = {
  coletado:
    "Indica o percentual de lixo coletado por serviço de limpeza de empresa pública ou particular diretamente na casa, prédio, na calçada em frente ao domicílio ou a uma distância curta do mesmo (de até cerca de 100 metros).",
  jogado:
    "Indica o percentual de lixo do domicílio levado pelos moradores de diversas casas ou prédios para uma mesma caçamba, tanque ou depósito, em local público, para ser recolhido por serviço de limpeza de empresa pública ou particular que posteriormente o recolhe.",
  serie:
    "Mostra a dinâmica do percentual de domicílios cujo lixo é coletado por serviço de limpeza, público ou particular, conforme os Censos Demográficos de 2010 e 2022.",
  mapa: "Cada município é representado pela cor correspondente à sua faixa de percentual de domicílios com lixo coletado por serviço de limpeza.",
  municipios:
    "Mostra a distribuição dos domicílios de cada município conforme o destino dado ao lixo gerado.",
} as const;

export const LIXO_SAIBA_MAIS_TITLE = "Saiba mais sobre o destino do lixo";

// "Saiba mais" da entrada "lixo" do Contentful (01/12/2026), com os espaços
// que faltavam em "informações, as" e "anos e" e sem a vírgula de
// "descartados, influencia". Corrigir também no Contentful.
export const LIXO_SAIBA_MAIS_SUMMARY =
  "A destinação do lixo domiciliar é um importante indicador das condições de infraestrutura urbana, saneamento e qualidade ambiental de um território. A forma como os resíduos são descartados influencia diretamente a saúde da população, a preservação dos recursos naturais e as condições de limpeza e organização das cidades.";

export const LIXO_SAIBA_MAIS_PARAGRAPHS = [
  "No Censo Demográfico, os resíduos gerados nos domicílios são classificados de acordo com seu destino final. Entre as formas consideradas estão a coleta por serviços de limpeza, o depósito em caçambas de limpeza, a queima ou o enterramento na propriedade, encostas, descarte em terrenos baldios, ambientes aquáticos ou outros locais.",
  "Os dados sobre essas formas de destinação ajudam a compreender o acesso da população aos serviços de coleta de resíduos sólidos e identificar quantos domicílios são atendidos pela coleta domiciliar e analisar as diferenças entre municípios e territórios. A ampliação da coleta regular de lixo está associada à melhoria das condições sanitárias e à redução de impactos ambientais. Por outro lado, formas inadequadas de descarte podem contribuir para a contaminação do solo e da água, a proliferação de vetores de doenças e a degradação dos espaços urbanos e rurais.",
  "Importa ressaltar que, para garantir a comparabilidade das informações, as categorias utilizadas pelos Censos Demográficos passaram por adaptações ao longo dos anos e que municípios criados após 2010 possuem dados disponíveis apenas nos censos realizados após sua criação oficial. Essas observações devem ser consideradas na interpretação das séries históricas e das comparações territoriais.",
] as const;
