"use client";

import { createContext, type ReactNode, useContext } from "react";
import { ProtoIcon } from "@/components/ProtoPanel/ProtoIcon";

// O lugar e o ano sem dados ("Água Branca (PB) · 2022"); `null` = o recorte
// tem dados e o mapa não mostra o selo.
const PanelMapNoDataContext = createContext<string | null>(null);

/**
 * Marca os mapas de dentro como "sem dados" para `place`. WHY contexto e não
 * prop: quem sabe que o recorte está vazio é o layout "sem dados" de cada
 * painel, e o mapa fica dois ou três componentes abaixo (card, tela cheia).
 * Assim todos os painéis /demo ganham o mesmo selo sem mudar cada card.
 *
 * @example <PanelMapNoDataProvider place="Água Branca (PB) · 2022"><QuilombolaMapCard … /></PanelMapNoDataProvider>
 */
export const PanelMapNoDataProvider = ({
  place,
  children,
}: {
  place: string;
  children: ReactNode;
}) => (
  <PanelMapNoDataContext.Provider value={place}>
    {children}
  </PanelMapNoDataContext.Provider>
);

/**
 * Selo no canto superior esquerdo do mapa quando o recorte não tem dados: o
 * mapa continua de pé (enquadra o lugar, em "Sem registro") e o selo diz por
 * que ele não tem cor. Fora de um `PanelMapNoDataProvider`, não renderiza.
 *
 * @example <PanelMapNoDataBadge />
 */
export const PanelMapNoDataBadge = () => {
  const place = useContext(PanelMapNoDataContext);

  if (!place) return null;

  // INTENTIONAL: `max-w` deixa livres o Satélite | Padrão e o +/−, à direita.
  return (
    <p
      role="status"
      className="absolute top-2.5 left-2.5 z-10 flex max-w-[calc(100%-14rem)] items-center gap-2 rounded-[6px] border border-[#ebcb78] bg-[#fff7e0] px-2.5 py-1.5 text-xs leading-4 text-[#5c4100] shadow-sm max-[700px]:max-w-[calc(100%-1.25rem)] max-[700px]:top-auto max-[700px]:bottom-12"
    >
      <span className="shrink-0 text-[#8a6200]">
        <ProtoIcon name="warn" size={16} />
      </span>
      <span>
        Sem dados para <b>{place}</b>
      </span>
    </p>
  );
};
