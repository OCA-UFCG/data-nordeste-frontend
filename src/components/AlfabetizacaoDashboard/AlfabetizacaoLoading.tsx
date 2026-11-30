import { ProtoSkeleton } from "@/components/ProtoPanel/ProtoCard";
import { CARD_SHADOW, WRAP } from "@/components/ProtoPanel/protoStyles";
import HubTemplate from "@/templates/HubTemplate";

const CARD = `rounded-[8px] border border-grey-300 bg-white px-5 py-4 ${CARD_SHADOW}`;

const Bone = ({ className }: { className: string }) => (
  <div className={`${CARD} ${className}`}>
    <ProtoSkeleton className="h-full" />
  </div>
);

const TWO_COLUMNS = "grid grid-cols-2 gap-6 max-[700px]:grid-cols-1";

/**
 * Carregamento dos painéis de alfabetização, com a estrutura da página (capa,
 * filtros, linha A, comparativo e linha C), para nada pular quando os dados
 * chegam. `withSerie`: a série histórica ao lado do comparativo (indígena).
 *
 * @example <AlfabetizacaoLoading title="Alfabetização da população indígena" withSerie />
 */
export const AlfabetizacaoLoading = ({
  title,
  withSerie = false,
}: {
  title: string;
  withSerie?: boolean;
}) => (
  <HubTemplate>
    <div role="status" className="flex w-full flex-col">
      <span className="sr-only">Carregando o painel de {title}…</span>
      <div className="w-full border-b border-grey-300 bg-grey-100">
        <div className={`${WRAP} flex flex-col gap-4 pt-6 pb-[58px]`}>
          <ProtoSkeleton className="h-10 w-72 max-w-full" />
          <ProtoSkeleton className="h-11 w-80 max-w-full" />
          <ProtoSkeleton className="h-12 w-full" />
        </div>
      </div>
      <div className={`${WRAP} flex flex-col gap-6 pt-8 pb-10`}>
        <div className={TWO_COLUMNS}>
          <Bone className="h-[132px]" />
          <Bone className="h-[132px] max-[700px]:hidden" />
        </div>
        {withSerie ? (
          <div className={TWO_COLUMNS}>
            <Bone className="h-[353px]" />
            <Bone className="h-[353px]" />
          </div>
        ) : (
          <Bone className="h-[300px]" />
        )}
        <div className="grid grid-cols-2 gap-6 max-[1000px]:grid-cols-1">
          <Bone className="h-[700px]" />
          <div className="flex flex-col gap-6">
            <Bone className="h-[300px]" />
            <Bone className="h-[376px]" />
          </div>
        </div>
      </div>
    </div>
  </HubTemplate>
);
