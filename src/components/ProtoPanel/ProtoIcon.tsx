import type { ReactNode } from "react";

// Ícones do protótipo dos painéis, com os mesmos traços: os da lucide são
// parecidos, mas não iguais (o protótipo é a referência visual do painel).
// Os nomes idh/idhad/gini/renda/rend vêm dos cards de IDH; `users` (perfil)
// usa o desenho do idh. `usd` é o cifrão do PIB; a carteira do PIB per capita
// é o mesmo desenho de `renda`. `aridez` (a folha da capa), `area` e `pct`
// vêm do painel de aridez; `text` é o ícone do "Veja mais". `pen` e `penoff`
// (alfabetizados e não alfabetizados, Figma da alfabetização) usam o traço da
// lucide (pencil e pencil-off): o HTML do protótipo não traz esses desenhos.
// `water` (gota do macrotema Segurança Hídrica) e os quatro `ci*` do painel de
// Cisternas (casa, copo, trator e escola) vêm do protótipo navegável (`IC.drop`,
// `IC.cihouse`, `IC.ciglass`, `IC.citractor` e `IC.cischool`), em traço como os
// demais: a gota antes era o desenho preenchido do Figma e saiu do painel.
const PATHS_24: Record<string, ReactNode> = {
  pen: (
    <>
      <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
      <path d="m15 5 4 4" />
    </>
  ),
  penoff: (
    <>
      <path d="m10 10-6.157 6.162a2 2 0 0 0-.5.833l-1.322 4.36a.5.5 0 0 0 .622.624l4.358-1.323a2 2 0 0 0 .83-.5L14 13.982" />
      <path d="m12.829 7.172 4.359-4.346a1 1 0 1 1 3.986 3.986l-4.353 4.353" />
      <path d="m15 5 4 4" />
      <path d="m2 2 20 20" />
    </>
  ),

  // Peso (traço do `weight` da lucide), do big number do peso das exportações:
  // o feedback dos painéis (12/2026) tirou o "(Kg)" do título e pediu um ícone
  // de peso. Não a balança de pratos, que lembraria o painel Balança comercial.
  peso: (
    <>
      <circle cx="12" cy="5" r="3" />
      <path d="M6.5 8a2 2 0 0 0-1.905 1.46L2.1 18.5A2 2 0 0 0 4 21h16a2 2 0 0 0 1.925-2.54L19.4 9.5A2 2 0 0 0 17.48 8Z" />
    </>
  ),

  // Gota de água do macrotema Segurança Hídrica (`IC.drop` do protótipo).
  water: <path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3z" />,

  // Ícones do painel de Cisternas (`IC.cihouse`, `IC.ciglass`, `IC.citractor`
  // e `IC.cischool` do protótipo): casa, copo d'água, trator e escola.
  cihouse: (
    <>
      <path d="M3 11l9-8 9 8M5 9.5V21h14V9.5" />
      <path d="M12 10.5s3 3.2 3 5.2a3 3 0 0 1-6 0c0-2 3-5.2 3-5.2z" />
    </>
  ),
  ciglass: (
    <>
      <path d="M5 4h14l-2 17H7zM6 9h12" />
      <path d="M12 12s2 2.1 2 3.5a2 2 0 0 1-4 0c0-1.4 2-3.5 2-3.5z" />
    </>
  ),
  citractor: (
    <>
      <circle cx="7" cy="16" r="4" />
      <circle cx="18.5" cy="17.5" r="2.5" />
      <path d="M5 12V5h7l2 6h6v5M11 16h5M10 5l1 6h3" />
    </>
  ),
  cischool: (
    <>
      <path d="M2 9l10-5 10 5-10 5zM6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5M22 9v6" />
    </>
  ),
  idh: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  idhad: (
    <>
      <path d="M12 3v18" />
      <path d="M5 7h14" />
      <path d="M5 7l-3 7a3 3 0 0 0 6 0z" />
      <path d="M19 7l-3 7a3 3 0 0 0 6 0z" />
      <path d="M8 21h8" />
    </>
  ),
  gini: (
    <>
      <path d="M4 20V10" />
      <path d="M10 20V4" />
      <path d="M16 20v-7" />
      <path d="M22 20H2" />
    </>
  ),
  renda: (
    <>
      <rect x="2" y="6" width="20" height="13" rx="2" />
      <path d="M2 10h20" />
      <circle cx="17" cy="14.5" r="1.2" />
    </>
  ),
  rend: (
    <>
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
      <path d="M2 13h20" />
    </>
  ),
  usd: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M14.8 9.2c-.4-.9-1.4-1.4-2.8-1.4-1.6 0-2.8.8-2.8 2 0 3 5.8 1.3 5.8 4.2 0 1.2-1.2 2-2.9 2-1.5 0-2.6-.6-3-1.6M12 6.5v1.3M12 16.2v1.3" />
    </>
  ),
  aridez: (
    <>
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.5 2 8 0 5.5-4.8 10-10 10z" />
      <path d="M2 21c0-3 1.9-5.4 5-6 3-.5 6-2 7-5" />
    </>
  ),

  // Folha dos painéis de Meio Ambiente (`IC.ucleaf` do protótipo navegável
  // das Unidades de Conservação): capa, marca da barra de filtros e números.
  ecoLeaf: (
    <path d="M20 4C9 4 4 9 4 15a5 5 0 0 0 5 5c6 0 11-5 11-16zM4 20c3-6 7-9 11-11" />
  ),

  // Chave inglesa dos painéis de Infraestrutura e Saneamento (o "Tools
  // wrench" do Figma do destino do lixo), no traço da lucide (wrench).
  wrench: (
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
  ),

  // Cruz de hospital dos painéis de Saúde: o "Local hospital" do Figma da
  // imunização, redesenhado em traço como os outros ícones.
  hospital: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M12 7.5v9M7.5 12h9" />
    </>
  ),

  // Livro aberto dos painéis de Educação (`IC.book` do protótipo).
  book: (
    <>
      <path d="M2 4h6a4 4 0 014 4v13a3 3 0 00-3-3H2z" />
      <path d="M22 4h-6a4 4 0 00-4 4v13a3 3 0 013-3h7z" />
    </>
  ),

  // Páginas (`IC.pages` do protótipo): o número de destaque do analfabetismo.
  pages: (
    <>
      <path d="M8 3h13v14H8z" />
      <path d="M3 7v14h14" />
      <path d="M11 7h7M11 10.5h7M11 14h4" />
    </>
  ),

  // Cruz dos painéis de Saúde (`IC.health` do protótipo).
  health: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M12 8v8M8 12h8" />
    </>
  ),

  // Números de destaque dos estabelecimentos de saúde (`IC.sahouse`,
  // `IC.sashield`, `IC.sapulse` e `IC.sakit` do protótipo).
  clinic: (
    <>
      <path d="M3 11l9-8 9 8v10H3z" />
      <path d="M12 11v6M9 14h6" />
    </>
  ),
  shieldCross: (
    <>
      <path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z" />
      <path d="M12 9v6M9 12h6" />
    </>
  ),
  pulse: <path d="M3 12h4l2-6 4 12 2-6h6" />,
  medKit: (
    <>
      <rect x="3" y="7" width="18" height="14" rx="2" />
      <path d="M9 7V4h6v3M12 11v6M9 14h6" />
    </>
  ),

  // Números de destaque do IDHM (`IC.idbars`, `IC.idedu`, `IC.idlife`,
  // `IC.idwallet` e `IC.idgini` do protótipo); a renda per capita usa `usd`,
  // o mesmo desenho do `IC.idmoney`.
  bars: <path d="M3 21h18M4 21v-9h5v9M9.5 21V4h5v17M15 21v-6h5v6" />,

  // Ícone do FNE no Figma: colunas com a seta de crescimento por baixo.
  fneGrowth: (
    <>
      <path d="M5 14v-4M10 12V4M15 10V7" />
      <path d="M3 20l6-5 4 3 8-8M16 10h5v5" />
    </>
  ),
  graduation: (
    <path d="M2 9l10-5 10 5-10 5zM6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5M22 9v6" />
  ),
  heartPulse: (
    <>
      <path d="M12 20S3 15 3 9a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 1-.2 1.8-.6 2.6" />
      <path d="M14 16c1.5-2.3 3-2.3 4 0s2.5 2.3 3.5 0c-1-2.3-2.5-2.3-3.5 0s-2.5 2.3-4 0z" />
    </>
  ),
  wallet: (
    <>
      <path d="M4 4h16v4M4 4v16h16V8H6a2 2 0 0 1-2-2" />
      <rect x="14" y="12" width="6" height="4" rx="1" />
    </>
  ),
  lorenz: (
    <>
      <path d="M3 3v18h18" />
      <path d="M6 17V9l4 4 4-6 3 4 3-3v9z" />
    </>
  ),

  // Centros POP do painel de população em situação de rua (`IC.ruhouse` do
  // protótipo): a casa dos estabelecimentos com um coração no lugar da cruz.
  houseHeart: (
    <>
      <path d="M3 11l9-8 9 8v10H3z" />
      <path d="M12 18s-3.5-2-3.5-4.2a1.9 1.9 0 0 1 3.5-1 1.9 1.9 0 0 1 3.5 1C15.5 16 12 18 12 18z" />
    </>
  ),

  area: (
    <>
      <path d="M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5" />
      <rect x="8" y="8" width="8" height="8" rx="1" />
    </>
  ),
  pct: (
    <>
      <path d="M19 5L5 19" />
      <circle cx="6.5" cy="6.5" r="2.5" />
      <circle cx="17.5" cy="17.5" r="2.5" />
    </>
  ),
  text: <path d="M4 6h16M4 10h16M4 14h10M4 18h7" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 7.6v.4" />
    </>
  ),
  up: <path d="M7 17L17 7M9 7h8v8" />,
  dots: (
    <>
      <circle cx="12" cy="5" r="1.4" />
      <circle cx="12" cy="12" r="1.4" />
      <circle cx="12" cy="19" r="1.4" />
    </>
  ),
  fullscreen: <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />,
  share: (
    <>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
    </>
  ),
  download: <path d="M12 3v12M7 10l5 5 5-5M4 21h16" />,
  external: (
    <path d="M14 3h7v7M21 3l-9 9M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5" />
  ),
  back: <path d="M19 12H5M12 19l-7-7 7-7" />,
  forward: <path d="M5 12h14M13 6l6 6-6 6" />,
  warn: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v5M12 16.5v.5" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-7-6.2-7-11.2A7 7 0 0 1 19 9.8C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  filter: <path d="M3 5h18l-7 8v6l-4 2v-8L3 5z" />,
  clearFilter: (
    <>
      <path d="M3 4h12l-4.5 5.5V15l-3 1.5V9.5L3 4z" />
      <path d="M17 12l5 5M22 12l-5 5" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6L6 18" />,
  chevronLeft: <path d="M15 18l-6-6 6-6" />,
  chevronRight: <path d="M9 18l6-6-6-6" />,
  chevronDown: <path d="M6 9l6 6 6-6" />,

  // Ícones do painel Inova Cultura (big numbers e capa), do lucide (ISC), em traço como os demais.
  cultura: (
    <>
      <path d="M10 11h.01" />
      <path d="M14 6h.01" />
      <path d="M18 6h.01" />
      <path d="M6.5 13.1h.01" />
      <path d="M22 5c0 9-4 12-6 12s-6-3-6-12c0-2 2-3 6-3s6 1 6 3" />
      <path d="M17.4 9.9c-.8.8-2 .8-2.8 0" />
      <path d="M10.1 7.1C9 7.2 7.7 7.7 6 8.6c-3.5 2-4.7 3.9-3.7 5.6 4.5 7.8 9.5 8.4 11.2 7.4.9-.5 1.9-2.1 1.9-4.7" />
      <path d="M9.1 16.5c.3-1.1 1.4-1.7 2.4-1.4" />
    </>
  ),
  coinsCircle: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" />
      <path d="M12 18V6" />
    </>
  ),
  handshake: (
    <>
      <path d="m11 17 2 2a1 1 0 1 0 3-3" />
      <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" />
      <path d="m21 3 1 11h-2" />
      <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" />
      <path d="M3 4h8" />
    </>
  ),
  filePlus: (
    <>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M9 15h6" />
      <path d="M12 18v-6" />
    </>
  ),
  badgeCheck: (
    <>
      <path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  star: (
    <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />
  ),

  // Números do painel do CAGED, com os traços do protótipo navegável
  // (`IC.cgbag`, `cgdoc`, `cgbal`, `cgbox`, `cgcal`; zeros à direita limpos).
  cagedAdmissoes: <path d="M3 8h18v12H3zM8 8V5h8v3" />,
  cagedDesligamentos: (
    <path d="M13 3H6v18h6M13 3l5 5v3M13 3v5h5M14 20l.6-2.6 4.9-4.9 2 2-4.9 4.9z" />
  ),
  cagedSaldo: <path d="M12 4v16M7 20h10M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z" />,
  cagedParticipacao: <path d="M8.5 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />,
  cagedVariacao: (
    <path d="M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M8 18v-3M12 18v-5M16 18v-2" />
  ),

  // Peso de balança (bloco com alça), do "weight" do Lucide: card de peso
  // líquido da Importação.
  weight: (
    <>
      <circle cx="12" cy="5" r="3" />
      <path d="M6.5 8a2 2 0 0 0-1.905 1.46L2.1 18.5A2 2 0 0 0 4 21h16a2 2 0 0 0 1.925-2.54L19.4 9.5A2 2 0 0 0 17.48 8Z" />
    </>
  ),
};

export type ProtoIconName = keyof typeof PATHS_24;

/**
 * Os traços de um ícone como elementos React, para quem precisa deles fora do
 * `<ProtoIcon>` (o cartaz de download monta o SVG como texto).
 *
 * @example protoIconNode("usd")
 */
export const protoIconNode = (name: ProtoIconName): ReactNode => PATHS_24[name];

/**
 * Ícone do protótipo. `size` em px; `stroke`, a espessura do traço.
 *
 * @example <ProtoIcon name="info" size={20} stroke={1.8} />
 */
export const ProtoIcon = ({
  name,
  size = 20,
  stroke = 2,
  className,
}: {
  name: ProtoIconName;
  size?: number;
  stroke?: number;
  className?: string;
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {PATHS_24[name]}
    </svg>
  );
};
