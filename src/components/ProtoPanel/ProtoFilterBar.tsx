"use client";

import { type ReactNode, type Ref, useState } from "react";
import {
  ProtoIcon,
  type ProtoIconName,
} from "@/components/ProtoPanel/ProtoIcon";
import { ProtoSheet } from "@/components/ProtoPanel/ProtoSheet";
import {
  BUTTON,
  BUTTON_GHOST,
  PROTO_TEXT,
  protoToneStyle,
  WRAP,
} from "@/components/ProtoPanel/protoStyles";
import { useProtoTone } from "@/components/ProtoPanel/protoTone";
import { useInert } from "@/components/ProtoPanel/useInert";
import { cn } from "@/lib/utils";

// `#clearBtn`: vermelho quando há filtro; só o ícone no celular (com
// `brandInBar`, já a partir de 900 px, como no protótipo do IDH).
const CLEAR_CLASS = cn(
  BUTTON_GHOST,
  "min-h-9 px-3.5 py-1.5 text-[#bf1621] enabled:border-[#efb8bd] hover:not-disabled:border-[#efb8bd] hover:not-disabled:bg-[#ffe1e3] max-[700px]:min-h-10 max-[700px]:w-10 max-[700px]:flex-none max-[700px]:p-0",
);
const CLEAR_COMPACT_CLASS =
  "max-[900px]:min-h-10 max-[900px]:w-10 max-[900px]:flex-none max-[900px]:p-0";

// `max-[901px]`: o `max-` do Tailwind v4 é estrito, e 900 px ainda é tablet.
const CLEAR_ICON_ONLY_900 =
  "max-[901px]:min-h-10 max-[901px]:w-10 max-[901px]:flex-none max-[901px]:p-0";

// Ícone e nome do painel no resumo do celular (`.fb-tile` do protótipo).
export type ProtoFilterBarBrand = { icon: ProtoIconName; title: string };

// As duas linhas do resumo do celular quando não são "painel / recorte". Nas
// Unidades de Conservação o Figma inverte: a UC em negrito ("APA
// Aldeia-Beberibe") e "Unidade de Conservação" embaixo.
export type ProtoPhoneSummary = { title: string; caption: string };

// Folha controlada por fora (o painel a abre a partir de um card): as duas
// props vêm juntas, senão a folha não fecharia. Sem elas, a barra cuida do
// próprio estado.
export type ProtoFilterSheetControl =
  | { sheetOpen: boolean; onSheetOpenChange: (open: boolean) => void }
  | { sheetOpen?: undefined; onSheetOpenChange?: undefined };

export type ProtoFilterBarProps = ProtoFilterSheetControl & {
  summaryTitle: string;
  brand?: ProtoFilterBarBrand;

  // Só com `brand`: troca as duas linhas do resumo do celular.
  phoneSummary?: ProtoPhoneSummary;

  // Também põe a `brand` no início da barra do desktop (`.fb-id`, IDH).
  // "compact": barra com quatro campos (perfil demográfico), em que o nome
  // some até 900 px e fica só o ícone (`.fb-in:has(>.fl:nth-of-type(4))`).
  brandInBar?: boolean | "compact";

  // Com `brand` (PIB): o desktop mostra o tile e o nome antes dos campos, que
  // preenchem a linha; até 900 px, só o tile e o "Limpar filtros" só com o ícone.
  fillRow?: boolean;

  // Barra inerte enquanto a página carrega: igual por fora, sem interação.
  disabled?: boolean;
  renderFields: (wide: boolean) => ReactNode;
  isDefault: boolean;
  onClear: () => void;
  top: number;
  stuck: boolean;
  barRef: Ref<HTMLDivElement>;
};

const FiltersSheet = ({
  open,
  onOpenChange,
  renderFields,
  isDefault,
  onClear,
  fillRow,
}: Pick<
  ProtoFilterBarProps,
  "renderFields" | "isDefault" | "onClear" | "fillRow"
> & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => (
  <ProtoSheet open={open} onOpenChange={onOpenChange} title="Filtros">
    <div className={cn(fillRow && "[&>:last-child]:mb-0")}>
      {renderFields(true)}
    </div>
    <div className="mt-5 grid grid-cols-2 gap-3">
      <button
        type="button"
        disabled={isDefault}
        onClick={onClear}
        className={cn(
          BUTTON_GHOST,
          "min-h-11 text-[15px] enabled:text-[#bf1621]",
        )}
      >
        Limpar
      </button>
      <button
        type="button"
        onClick={() => onOpenChange(false)}
        className={cn(BUTTON, "min-h-11 text-[15px]")}
      >
        Aplicar
      </button>
    </div>
  </ProtoSheet>
);

const BrandTile = ({ icon }: { icon: ProtoIconName }) => (
  <span
    aria-hidden="true"
    className="grid size-8 flex-none place-items-center rounded-[6px] bg-(--proto-accent) text-white"
  >
    <ProtoIcon name={icon} size={18} />
  </span>
);

const BrandName = ({ brand }: { brand: ProtoFilterBarBrand }) => (
  <div className="flex h-10 min-w-0 items-center gap-2.5 border-r border-grey-300 pr-4 max-[901px]:pr-3 max-[700px]:hidden">
    <BrandTile icon={brand.icon} />
    <span className="max-w-[220px] min-w-0 truncate text-[15px] leading-5 font-bold max-[901px]:hidden">
      {brand.title}
    </span>
  </div>
);

const BarBrand = ({
  brand,
  compact,
}: {
  brand: ProtoFilterBarBrand;
  compact: boolean;
}) => (
  <div
    className={cn(
      "flex h-10 min-w-0 flex-[0_1_auto] items-center gap-2.5 border-r border-grey-300 pr-4 max-[700px]:hidden",
      compact && "max-[900px]:pr-3",
    )}
  >
    <BrandTile icon={brand.icon} />
    <span
      className={cn(
        "line-clamp-2 max-w-[220px] min-w-0 text-[15px] leading-5 font-bold",
        compact && "max-[900px]:hidden",
      )}
    >
      {brand.title}
    </span>
  </div>
);

// No celular, o resumo do filtro abre a folha (`.fb-sum`).
// Com `brand`, o nome do painel vira o título e o recorte desce para baixo.
const PhoneSummary = ({
  title,
  brand,
  phoneSummary,
  onOpen,
}: {
  title: string;
  brand?: ProtoFilterBarBrand;
  phoneSummary?: ProtoPhoneSummary;
  onOpen: () => void;
}) =>
  brand ? (
    <PhoneBrandSummary
      icon={brand.icon}
      title={phoneSummary?.title ?? brand.title}
      caption={phoneSummary?.caption ?? title}
      onOpen={onOpen}
    />
  ) : (
    <button
      type="button"
      onClick={onOpen}
      aria-label="Filtros selecionados. Toque para alterar"
      className="hidden min-w-0 flex-1 items-center gap-2 py-1 text-left max-[700px]:flex"
    >
      <ProtoIcon name="pin" size={20} className="flex-none" />
      <span className="flex min-w-0 flex-col leading-tight">
        <b className="truncate text-sm font-semibold">{title}</b>
      </span>
    </button>
  );

const PhoneBrandSummary = ({
  icon,
  title,
  caption,
  onOpen,
}: ProtoPhoneSummary & {
  icon: ProtoIconName;
  onOpen: () => void;
}) => (
  <button
    type="button"
    onClick={onOpen}
    aria-label="Filtros selecionados. Toque para alterar"
    className="hidden min-w-0 flex-1 items-center gap-2 py-1 text-left max-[700px]:flex"
  >
    <BrandTile icon={icon} />
    <span className="flex min-w-0 flex-col">
      <b className="truncate text-[15px] leading-5 font-bold">{title}</b>
      <small className="truncate text-[12.5px] leading-4 text-grey-800">
        {caption}
      </small>
    </span>
  </button>
);

/**
 * Barra de filtros de um painel (`.fb` do protótipo): os campos no desktop,
 * resumo e folha no celular, e o "Limpar filtros". Gruda no topo ao rolar. Os
 * campos de cada painel entram por `renderFields(wide)`.
 *
 * @example <ProtoFilterBar summaryTitle="Pernambuco · 2021" renderFields={(wide) => <Fields wide={wide} />} isDefault={false} onClear={reset} top={80} stuck={false} barRef={ref} />
 */
export const ProtoFilterBar = ({
  summaryTitle,
  brand,
  phoneSummary,
  brandInBar = false,
  fillRow,
  disabled,
  sheetOpen: controlledOpen,
  onSheetOpenChange,
  renderFields,
  isDefault,
  onClear,
  top,
  stuck,
  barRef,
}: ProtoFilterBarProps) => {
  const [ownOpen, setOwnOpen] = useState(false);
  const sheetOpen = controlledOpen ?? ownOpen;
  const setSheetOpen = onSheetOpenChange ?? setOwnOpen;
  const tone = useProtoTone();
  const showBrand = fillRow && brand;
  const barBrand = brandInBar ? brand : undefined;
  const contentRef = useInert<HTMLDivElement>(Boolean(disabled));

  return (
    <div
      ref={barRef}
      data-proto-filter-bar=""
      style={{ top, ...protoToneStyle(tone) }}
      className={`${PROTO_TEXT} sticky z-40 w-full border-b border-grey-300 bg-white transition-shadow duration-150 ${stuck ? "shadow-[0_6px_16px_-10px_rgba(41,40,41,0.45)]" : ""}`}
    >
      {/* Inerte pelo DOM (`useInert`): o React 18 reclama de `inert=""` no JSX. */}
      <div
        ref={contentRef}
        className={cn(
          WRAP,
          "flex min-h-[88px] items-end gap-4 py-3 max-[700px]:min-h-14 max-[700px]:items-center max-[700px]:gap-2 max-[700px]:py-2",
          fillRow && "min-[701px]:max-[901px]:gap-3",
          barBrand && "max-[900px]:gap-3 max-[700px]:gap-2",
        )}
      >
        {barBrand ? (
          <BarBrand brand={barBrand} compact={brandInBar === "compact"} />
        ) : null}
        <PhoneSummary
          title={summaryTitle}
          brand={brand}
          phoneSummary={phoneSummary}
          onOpen={() => setSheetOpen(true)}
        />
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className={cn(
            BUTTON,
            "hidden flex-none px-[18px] max-[700px]:inline-flex",
          )}
        >
          <ProtoIcon name="filter" size={16} stroke={2.2} />
          Filtros
        </button>
        {showBrand ? <BrandName brand={brand} /> : null}
        <div className="contents max-[700px]:hidden">{renderFields(false)}</div>
        {fillRow || barBrand ? null : (
          <div className="flex-1 max-[700px]:hidden" />
        )}
        <button
          type="button"
          disabled={isDefault}
          onClick={onClear}
          aria-label="Limpar filtros"
          title="Limpar filtros"
          className={cn(
            CLEAR_CLASS,
            fillRow && CLEAR_ICON_ONLY_900,
            barBrand && CLEAR_COMPACT_CLASS,
          )}
        >
          <span
            className={cn(
              "max-[700px]:hidden",
              fillRow && "max-[901px]:hidden",
              barBrand && "max-[900px]:hidden",
            )}
          >
            Limpar filtros
          </span>
          <ProtoIcon name="clearFilter" size={16} stroke={2.2} />
        </button>
      </div>
      <FiltersSheet
        renderFields={renderFields}
        isDefault={isDefault}
        onClear={onClear}
        fillRow={fillRow}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
      />
    </div>
  );
};
