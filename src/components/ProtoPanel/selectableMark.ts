import type { KeyboardEvent } from "react";

type SelectableMarkProps = {
  "role"?: "button";
  "tabIndex"?: number;
  "aria-label"?: string;
  "className"?: string;
  "onClick"?: () => void;
  "onKeyDown"?: (event: KeyboardEvent<SVGElement>) => void;
};

const activatesWith = (event: KeyboardEvent<SVGElement>) =>
  event.key === "Enter" || event.key === " ";

/**
 * Props de uma marca de gráfico (coluna, barra) que vira botão: clique, Enter
 * ou Espaço, e o nome para leitores de tela. Sem `onSelect`, nenhuma: o
 * gráfico fica como sempre foi nos outros painéis.
 *
 * @example <rect {...selectableMarkProps("Serviços: ver as atividades", () => pick(0))} />
 */
export const selectableMarkProps = (
  label: string,
  onSelect?: () => void,
): SelectableMarkProps => {
  if (!onSelect) return {};

  return {
    "role": "button",
    "tabIndex": 0,
    "aria-label": label,
    "className": "cursor-pointer outline-none focus-visible:opacity-70",
    "onClick": onSelect,
    "onKeyDown": (event) => {
      if (!activatesWith(event)) return;
      event.preventDefault();
      onSelect();
    },
  };
};
