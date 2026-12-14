import Link from "next/link";
import { BUTTON } from "@/components/ProtoPanel/protoStyles";
import { cn } from "@/lib/utils";

/**
 * Rodapé dos painéis do protótipo: a fonte dos dados e o botão do catálogo
 * (do macrotema, quando a página o conhece). Sem `source`, só o botão: é o
 * caso dos painéis novos que seguem a decisão de 30/11/2026 de tirar a linha
 * "Fonte dos dados"; o feedback dos painéis (12/2026) a devolveu a outros,
 * como alfabetização e imunização.
 *
 * @example <ProtoPanelFooter source="Fonte dos dados: IBGE." catalogHref="/catalog?category=saude" />
 */
export const ProtoPanelFooter = ({
  source,
  catalogHref,
}: {
  source?: string;
  catalogHref: string | null;
}) => (
  <>
    {source ? (
      <p className="mt-4 text-xs leading-4 text-grey-1100">{source}</p>
    ) : null}
    <Link
      href={catalogHref ?? "/catalog"}
      className={cn(BUTTON, "mt-4 flex w-full")}
    >
      Acessar o catálogo de dados
    </Link>
  </>
);
