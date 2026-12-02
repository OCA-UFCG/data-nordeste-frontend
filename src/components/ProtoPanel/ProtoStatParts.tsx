import type {
  ProtoStatCell,
  ProtoStatPill,
} from "@/components/ProtoPanel/ProtoStatCards";
import type { ProtoCardImage } from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoIcon } from "@/components/ProtoPanel/ProtoIcon";
import { svgMarkupSource } from "@/lib/chartImage";
import { buildStatImage } from "@/features/panels/statImage";

// Peças dos números de destaque que os dois visuais (prototipo e bigNumber)
// compartilham: a imagem baixada do card, a variação e o aviso de erro.
// Ficam fora de `ProtoStatCards` para que `ProtoBigNumberCell` as use sem
// importar de volta o módulo que o renderiza.

// "Baixar imagem" do indicador: o card é HTML, então o número é redesenhado
// em SVG a partir da célula. Só no card carregado; com erro não há o que baixar.
// A unidade ("/1,00" do IDHM) vai junto do valor, como na tela.
export const statCardImage = (cell: ProtoStatCell): ProtoCardImage => ({
  getSource: () =>
    svgMarkupSource(
      buildStatImage({
        ...cell,
        value:
          cell.value && cell.unit ? `${cell.value} ${cell.unit}` : cell.value,
      }),
    ),
});

// Verde para alta, vermelho para queda e cinza sem variação, como no protótipo.
const PILL_CLASS = {
  up: "bg-[#e3f7ea] text-[#085f2d]",
  down: "bg-[#ffe1e3] text-[#8f0f18]",
  flat: "bg-grey-200 text-grey-1000",
} as const;

export const Pill = ({ pill }: { pill: ProtoStatPill }) => (
  <span
    className={`mt-2 inline-flex items-center gap-1 self-start rounded-full px-[9px] py-0.5 text-[11.5px] leading-4 font-bold ${PILL_CLASS[pill.direction]}`}
  >
    {pill.direction === "flat" ? null : (
      <ProtoIcon
        name="up"
        size={12}
        stroke={2.6}
        className={pill.direction === "down" ? "rotate-90" : ""}
      />
    )}
    {pill.text}
  </span>
);

// Mesmo texto e link de erro nos dois visuais; só o espaçamento muda.
export const RetryMessage = ({
  onRetry,
  className,
}: {
  onRetry: () => void;
  className: string;
}) => (
  <div className={className}>
    Não foi possível carregar.{" "}
    <button
      type="button"
      onClick={onRetry}
      className="py-1.5 text-sm font-semibold text-green-900 underline underline-offset-3"
    >
      Tentar de novo
    </button>
  </div>
);
