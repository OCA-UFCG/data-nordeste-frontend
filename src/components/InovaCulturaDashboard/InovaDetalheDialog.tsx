"use client";

import {
  ICON_BUTTON,
  protoToneStyle,
} from "@/components/ProtoPanel/protoStyles";
import { useProtoTone } from "@/components/ProtoPanel/protoTone";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatNumber } from "@/features/panels/format";
import {
  type InovaDetalheItem,
  rotuloEtapa,
} from "@/features/panels/inovaCultura/inovaCulturaSelectors";

export type InovaDetalheDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  titulo: string;
  subtitulo: string;
  itens: readonly InovaDetalheItem[];
};

type Contagem = "inscritos" | "habilitados" | "selecionados";

const CONTAGENS: readonly { chave: Contagem; cor: string }[] = [
  { chave: "inscritos", cor: "#993F35" },
  { chave: "habilitados", cor: "#C66449" },
  { chave: "selecionados", cor: "#993F35" },
];

// WHY max(4px, …): um valor pequeno pode ser 1 de 60 e, sem o piso, a barra
// some; o zero fica zerado de propósito, para não parecer um valor.
// WHY max(4px, …): um valor pequeno pode ser 1 de 60 e, sem o piso, a barra
// some; o zero fica zerado de propósito, para não parecer um valor.
/**
 * Largura CSS da barra de uma contagem, proporcional ao maior inscritos.
 *
 * @example larguraBarra(18, 53) // "max(4px, 33.9622%)"
 */
export const larguraBarra = (valor: number, max: number): string => {
  if (valor <= 0 || max <= 0) return "0";

  return `max(4px, ${(valor / max) * 100}%)`;
};

const maiorInscritos = (itens: readonly InovaDetalheItem[]): number =>
  Math.max(0, ...itens.map((item) => item.inscritos));

const ContagemLinha = ({
  chave,
  cor,
  valor,
  max,
}: {
  chave: Contagem;
  cor: string;
  valor: number;
  max: number;
}) => (
  <div className="flex flex-col gap-1">
    <div className="h-4 overflow-hidden rounded-[3px] bg-[#FBF5F1]">
      <div
        className="h-full rounded-[3px]"
        style={{ width: larguraBarra(valor, max), backgroundColor: cor }}
      />
    </div>
    <p className="text-center text-xs text-grey-1000">
      <b>{formatNumber(valor)}</b> {rotuloEtapa(chave, valor)}
    </p>
  </div>
);

const DetalheItemCard = ({
  item,
  max,
}: {
  item: InovaDetalheItem;
  max: number;
}) => (
  <section className="flex flex-col gap-3 rounded-[8px] border border-[#EFEFEF] p-3">
    <h4 className="text-sm font-bold text-grey-1100">{item.nome}</h4>
    {CONTAGENS.map(({ chave, cor }) => (
      <ContagemLinha
        key={chave}
        chave={chave}
        cor={cor}
        valor={item[chave]}
        max={max}
      />
    ))}
  </section>
);

const DialogHeader = ({
  titulo,
  subtitulo,
}: {
  titulo: string;
  subtitulo: string;
}) => (
  <div className="flex items-start justify-between gap-2 border-b border-grey-200 p-5 max-[700px]:p-4">
    <div>
      <DialogTitle className="text-[18px] font-semibold text-grey-1100">
        {titulo}
      </DialogTitle>
      <DialogDescription className="mt-0.5 text-[13px] text-[#595557]">
        {subtitulo}
      </DialogDescription>
    </div>
    <DialogClose
      aria-label="Fechar"
      title="Fechar (Esc)"
      className={ICON_BUTTON}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 18 18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M4.5 4.5l9 9M13.5 4.5l-9 9" />
      </svg>
    </DialogClose>
  </div>
);

/**
 * Diálogo "Detalhar" do Inova Cultura: uma seção por categoria ou estado com
 * as três contagens (inscritos, habilitados e selecionados) em barras. No
 * celular vira uma folha que sobe de baixo.
 *
 * @example <InovaDetalheDialog open={open} onOpenChange={setOpen} titulo="Seleção por categoria" subtitulo="Área da Sudene" itens={detalhe} />
 */
export const InovaDetalheDialog = ({
  open,
  onOpenChange,
  titulo,
  subtitulo,
  itens,
}: InovaDetalheDialogProps) => {
  const tone = useProtoTone();
  const max = maiorInscritos(itens);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        style={protoToneStyle(tone)}
        className="flex max-h-[calc(100%-48px)] w-[min(960px,calc(100%-48px))] max-w-none flex-col gap-0 rounded-[12px] border-0 bg-white p-0 sm:max-w-none max-[700px]:top-auto max-[700px]:bottom-0 max-[700px]:left-0 max-[700px]:max-h-[90%] max-[700px]:w-full max-[700px]:translate-x-0 max-[700px]:translate-y-0 max-[700px]:rounded-t-[12px] max-[700px]:rounded-b-none"
      >
        <DialogHeader titulo={titulo} subtitulo={subtitulo} />
        <div className="grid min-h-0 grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4 overflow-y-auto p-5 max-[700px]:grid-cols-1 max-[700px]:p-4">
          {itens.map((item) => (
            <DetalheItemCard key={item.nome} item={item} max={max} />
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};
