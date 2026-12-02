import type { ProtoIconName } from "@/components/ProtoPanel/ProtoIcon";
import type { EsgotamentoCategoria } from "@/features/panels/esgotamento/esgotamentoPanel";

// Fora do módulo "use client": a página server também usa no estado de erro.
export const ESGOTAMENTO_TITLE = "Domicílios por tipo de esgotamento sanitário";
export const ESGOTAMENTO_ICON: ProtoIconName = "wrench";

export const ESGOTAMENTO_SOURCE =
  "Fonte dos dados: Instituto Brasileiro de Geografia e Estatística (IBGE).";

// Selo da capa quando o Contentful não responde.
export const ESGOTAMENTO_MACROTHEME = "Infraestrutura e Saneamento";

// Cores do Figma. Literais: o SVG baixado como imagem não enxerga as
// variáveis CSS do painel.
export const ESGOTAMENTO_CATEGORIA_COLORS: Record<
  EsgotamentoCategoria,
  string
> = {
  rede: "#769FFF",
  septica: "#A7C5FF",
  rudimentar: "#FABD77",
  vala: "#F5791A",
  rio: "#BE4610",
  outra: "#7E797B",
  semBanheiro: "#9E161F",
};

// As colunas da série são a rede geral; as barras do ranking, sem banheiro.
export const ESGOTAMENTO_SERIE_COLOR = ESGOTAMENTO_CATEGORIA_COLORS.rede;
export const ESGOTAMENTO_RANKING_COLOR =
  ESGOTAMENTO_CATEGORIA_COLORS.semBanheiro;
