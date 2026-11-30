/**
 * Legenda dos gráficos do painel (`.al-lg` do protótipo): bolinhas de 10 px
 * com o rótulo, centralizadas abaixo do gráfico.
 *
 * @example <AlfabetizacaoLegenda items={[{ label: "Homens", color: "#DD7402" }]} />
 */
export const AlfabetizacaoLegenda = ({
  items,
}: {
  items: { label: string; color: string }[];
}) => (
  <div className="mt-3 flex flex-wrap justify-center gap-5 text-[12px]">
    {items.map(({ label, color }) => (
      <span key={label} className="inline-flex items-center gap-1.5">
        <i
          className="inline-block size-2.5 rounded-full"
          style={{ background: color }}
        />
        {label}
      </span>
    ))}
  </div>
);
