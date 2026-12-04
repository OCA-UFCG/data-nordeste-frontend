import type { ProtoIconName } from "@/components/ProtoPanel/ProtoIcon";

// Ícone "$" da capa, da barra e dos números, o mesmo da exportação.
export const BALANCA_ICON: ProtoIconName = "usd";

// Cores do protótipo: o saldo em #F79339; na corrente, exportação embaixo
// (#BE4610, número branco) e importação em cima (#F5791A, número escuro para
// dar contraste no laranja claro).
export const BALANCA_COLORS = {
  saldo: "#F79339",
  exportacao: { color: "#BE4610", ink: "#ffffff" },
  importacao: { color: "#F5791A", ink: "#1b1a1c" },
} as const;
