import Link from "next/link";
import { BUTTON } from "@/components/ProtoPanel/protoStyles";
import { cn } from "@/lib/utils";

/**
 * Rodapé dos painéis do protótipo: a fonte dos dados e o botão do catálogo
 * (do macrotema, quando a página o conhece).
 *
 * @example <ProtoPanelFooter source="Fonte dos dados: IBGE." catalogHref="/catalog?category=saude" />
 */
export const ProtoPanelFooter = ({
  source,
  catalogHref,
}: {
  source: string;
  catalogHref: string | null;
}) => (
  <>
    <p className="mt-4 text-xs leading-4 text-grey-1100">{source}</p>
    <Link
      href={catalogHref ?? "/catalog"}
      className={cn(BUTTON, "mt-4 flex w-full")}
    >
      Acessar o catálogo de dados
    </Link>
  </>
);
