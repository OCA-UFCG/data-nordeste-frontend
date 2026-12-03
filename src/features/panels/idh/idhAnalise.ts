import { formatNumber } from "@/features/panels/format";
import type {
  PanelAnalysis,
  PanelAnalysisBlock,
} from "@/features/panels/panelAnalysis";
import {
  idhPlaceName,
  type IdhGroupSerie,
  type IdhPanelData,
  type IdhYearPoint,
} from "@/features/panels/idh/idhPanel";

// Três casas, como nas views (`idh`, `idh_ad`, `gini`): com duas, 0,719 e
// 0,715 virariam o mesmo "0,72".
const formatIndice = (value: number) => formatNumber(value, 3);

const pontoDoAno = (serie: IdhYearPoint[], ano: number) =>
  serie.find((point) => point.ano === ano);

const idhDoGrupo = (grupos: IdhGroupSerie[], label: string, ano: number) =>
  grupos
    .find((grupo) => grupo.label === label)
    ?.serie.find((point) => point.ano === ano)?.idh;

// O início da série é o primeiro ano com dado do estado (2012 no gamma,
// 03/12/2026). Com o filtro nesse ano, a frase repetiria os mesmos números.
const inicioSerieSentence = ({ serie, filters }: IdhPanelData) => {
  const [inicio] = serie;

  if (!inicio || inicio.ano === filters.ano) return "";

  return ` No início da série, em ${inicio.ano}, os valores eram de ${formatIndice(inicio.idh)} e ${formatIndice(inicio.idhAjustado)}, respectivamente.`;
};

const AVISO_DESIGUALDADE =
  " A diferença entre esses indicadores evidencia em que medida as desigualdades na distribuição das conquistas em saúde, educação e renda reduzem o nível de desenvolvimento humano.";

const panoramaBlock = (
  data: IdhPanelData,
  atual: IdhYearPoint,
): PanelAnalysisBlock => ({
  title: "Panorama",
  text:
    `${idhPlaceName(data)} registrou, em ${atual.ano}, Índice de Desenvolvimento Humano (IDH) de ${formatIndice(atual.idh)}. O IDH ajustado à desigualdade foi de ${formatIndice(atual.idhAjustado)}.` +
    inicioSerieSentence(data) +
    AVISO_DESIGUALDADE,
});

const sexoSentence = ({ sexo, filters }: IdhPanelData) => {
  const mulheres = idhDoGrupo(sexo, "Mulher", filters.ano);
  const homens = idhDoGrupo(sexo, "Homem", filters.ano);

  if (mulheres === undefined || homens === undefined) return null;

  return `Por sexo, o IDH de ${filters.ano} foi de ${formatIndice(mulheres)} entre as mulheres e de ${formatIndice(homens)} entre os homens.`;
};

const corSentence = ({ cor, filters }: IdhPanelData) => {
  const brancos = idhDoGrupo(cor, "Branco", filters.ano);
  const negros = idhDoGrupo(cor, "Negro", filters.ano);

  if (brancos === undefined || negros === undefined) return null;

  return `Por cor ou raça, foi de ${formatIndice(brancos)} para a população branca e de ${formatIndice(negros)} para a população negra.`;
};

// Sem uma das views no ano, a frase dela some e o bloco fica com a outra.
const gruposBlock = (data: IdhPanelData): PanelAnalysisBlock | null => {
  const text = [sexoSentence(data), corSentence(data)]
    .filter(Boolean)
    .join(" ");

  return text ? { title: "Sexo e cor ou raça", text } : null;
};

const giniBlock = (atual: IdhYearPoint): PanelAnalysisBlock => ({
  title: "Desigualdade de renda",
  text: `Complementarmente, o Índice de Gini, que permite avaliar o grau de desigualdade na distribuição da renda, foi de ${formatIndice(atual.gini)} em ${atual.ano}. Quanto mais próximo de 1, maior a concentração de renda.`,
});

/**
 * Texto do "Veja análise" do IDH (modelo do time de dados, 03/12/2026): o IDH
 * e o IDH ajustado do estado no ano, o início da série, os grupos por sexo e
 * por cor ou raça e o Gini. Null sem estado (a média dos estados do
 * /demo/idh-powerbi não é um IDH) ou sem dado no ano.
 *
 * @example buildIdhAnalise(panel)?.blocks[0].title // "Panorama"
 */
export const buildIdhAnalise = (data: IdhPanelData): PanelAnalysis | null => {
  const atual = pontoDoAno(data.serie, data.filters.ano);

  if (!data.filters.uf || !atual) return null;

  const grupos = gruposBlock(data);

  return {
    blocks: [
      panoramaBlock(data, atual),
      ...(grupos ? [grupos] : []),
      giniBlock(atual),
    ],
    footnote: `Texto gerado conforme os filtros aplicados: ${idhPlaceName(data)} · ${data.filters.ano}.`,
  };
};
