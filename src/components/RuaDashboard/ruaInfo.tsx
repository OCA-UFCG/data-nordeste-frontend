// ⓘ do card "Famílias em situação de rua por faixa de renda", do documento de
// feedback dos painéis (12/2026, aba População em situação de rua), palavra
// por palavra. Em .tsx porque as três faixas vêm em lista, com o nome em
// negrito.

// O balão e a folha do ⓘ espaçam parágrafos (`p + p`); a lista segue o ritmo.
const LIST_CLASS = "mt-1.5 list-disc space-y-0.5 pl-4";

const RUA_RENDA_FAIXAS = [
  {
    term: "Pobreza:",
    rest: " renda de até o limite de elegibilidade do Programa Bolsa Família;",
  },
  {
    term: "Baixa renda:",
    rest: " renda superior ao limite de elegibilidade do Programa Bolsa Família e de até meio salário mínimo;",
  },
  {
    term: "Acima de meio salário mínimo:",
    rest: " renda superior a meio salário mínimo.",
  },
] as const;

export const RUA_RENDA_INFO = (
  <>
    <p>
      O gráfico apresenta a distribuição absoluta e percentual das famílias em
      situação de rua inscritas no Cadastro Único (CadÚnico), segundo três
      faixas de renda familiar mensal per capita:
    </p>
    <ul className={LIST_CLASS}>
      {RUA_RENDA_FAIXAS.map(({ term, rest }) => (
        <li key={term}>
          <b>{term}</b>
          {rest}
        </li>
      ))}
    </ul>
  </>
);
