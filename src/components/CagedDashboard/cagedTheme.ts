import type { ProtoIconName } from "@/components/ProtoPanel/ProtoIcon";

// Ícone "$" da capa e da barra, o mesmo da Exportação (painéis de Economia).
export const CAGED_ICON: ProtoIconName = "usd";

// Cores do protótipo (`cgCor`, `cgSaldoBody`, `cgLineBody`): barras positivas
// laranja e negativas terracota; colunas do saldo no laranja mais forte;
// admissões em verde e desligamentos em vermelho.
export const CAGED_COLORS = {
  positivo: "#F79339",
  negativo: "#A3400F",
  saldo: "#F5791A",
  admissoes: "#758F21",
  desligamentos: "#BE4610",

  // Barras de faixa etária e raça ou cor no Figma da Demografia.
  perfil: "#BE4610",
} as const;

/**
 * Cor de uma barra pelo sinal do saldo: negativa em terracota, positiva na
 * cor dada (a das barras horizontais, por padrão).
 *
 * @example corDoSaldo(-5825) // "#A3400F"
 */
export const corDoSaldo = (
  value: number,
  positivo: string = CAGED_COLORS.positivo,
): string => (value < 0 ? CAGED_COLORS.negativo : positivo);
