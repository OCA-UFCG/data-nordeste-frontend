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

// Textos dos ⓘ. IMPORTANT: "com coleta" soma coletado no domicílio e caçamba
// de serviço de limpeza (como a série e o mapa do Power BI); o primeiro big
// number é só o coletado no domicílio.
export const LIXO_INFO = {
  coletado:
    "Domicílios com lixo coletado no próprio domicílio por serviço de limpeza, em relação ao total de domicílios particulares permanentes do recorte.",
  jogado:
    "Domicílios cujo lixo é jogado em terreno baldio, encosta ou área pública, em relação ao total de domicílios particulares permanentes do recorte.",
  serie:
    "Domicílios com coleta de lixo (coletado no domicílio ou depositado em caçamba de serviço de limpeza) em relação ao total, em cada Censo Demográfico. A série mostra os dois censos, qualquer que seja o ano do filtro.",
  destinos:
    "Domicílios particulares permanentes do recorte pelo destino do lixo, nas categorias do Censo Demográfico do IBGE.",
  mapa: "Percentual de domicílios com coleta de lixo (coletado no domicílio ou depositado em caçamba de serviço de limpeza) em cada município.",
  municipios:
    "Para cada município do recorte, a divisão dos domicílios pelo destino do lixo. Os municípios estão em ordem decrescente de número de domicílios.",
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
