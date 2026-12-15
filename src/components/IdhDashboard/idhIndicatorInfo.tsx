// INTENTIONAL: textos da revisão do painel de IDH (25/11/2026), copiados como
// vieram; o negrito segue o Doc de feedback dos painéis (Lucianna, 14/12/2026). Os nomes de "Renda per capita" e "Renda média dos ocupados" são os
// da revisão, não os rótulos dos cards.

// O balão e a folha do ⓘ espaçam parágrafos (`p + p`); a lista segue o ritmo.
const LIST_CLASS = "mt-1.5 list-disc space-y-0.5 pl-4";

// Os ⓘ do mapa, do ranking e da série repetem este texto: uma só fonte.
const IDH_INFO = (
  <>
    <p>
      <b>Índice de Desenvolvimento Humano (IDH)</b> é um indicador criado pelo{" "}
      <b>Programa das Nações Unidas para o Desenvolvimento (PNUD)</b> para medir
      o nível de desenvolvimento humano de um país ou região. Ele varia de{" "}
      <b>0 a 1</b>. Valores próximos de <b>1</b> indicam um maior
      desenvolvimento.
    </p>
    <p>O cálculo do IDH considera as seguintes dimensões:</p>
    <ul className={LIST_CLASS}>
      <li>
        <b>Educação:</b> anos esperados de estudo e média de anos de estudo da
        população adulta;
      </li>
      <li>
        <b>Longevidade:</b> transformação da esperança de vida ao nascer; e
      </li>
      <li>
        <b>Renda:</b> Renda Nacional Bruta (RNB) per capita ajustada ao poder de
        compra.
      </li>
    </ul>
    <p>
      O IDH é <b>classificado</b> em cinco níveis, que ajudam a interpretar o
      desenvolvimento dos estados:
    </p>
    <ul className={LIST_CLASS}>
      <li>
        <b>Muito baixo</b>: 0 a 0,49;
      </li>
      <li>
        <b>Baixo:</b> 0,50 a 0,59;
      </li>
      <li>
        <b>Médio:</b> 0,60 a 0,69;
      </li>
      <li>
        <b>Alto:</b> 0,70 a 0,79; e
      </li>
      <li>
        <b>Muito alto:</b> 0,80 a 1.
      </li>
    </ul>
  </>
);

const IDHAD_PARAGRAPH = (
  <p>
    <b>Índice de Desenvolvimento Humano ajustado à desigualdade (IDHAD)</b> é
    uma versão do <b>IDH</b> que considera as{" "}
    <b>desigualdades internas de um país ou região</b> nas três dimensões
    básicas do desenvolvimento humano (educação, longevidade e renda). Esse
    índice varia de <b>0 a 1</b> e é sempre igual ou inferior ao IDH
    tradicional. Assim, cada dimensão do IDH é ajustado de forma que quanto
    maior a desigualdade, maior é a redução do índice. Valores próximos a 1
    indicam que há alto desenvolvimento com baixa desigualdade. O <b>IDHAD</b>
    representa, portanto, o nível efetivo de desenvolvimento humano, após
    descontar as perdas causadas pela desigualdade.
  </p>
);

const GINI_INFO = (
  <>
    <p>
      <b>Índice de Gini</b> é uma medida de desigualdade econômica,
      frequentemente usada para avaliar a distribuição de renda em uma
      população. Ele varia de <b>0 a 1</b>, em que:
    </p>
    <ul className={LIST_CLASS}>
      <li>
        <b>0 (zero)</b> indica <b>igualdade perfeita</b>, ou seja, todos têm a
        mesma renda.
      </li>
      <li>
        <b>1 (um)</b> indica <b>desigualdade máxima</b>, ou seja, uma única
        pessoa detém toda a renda e as demais nada possuem.
      </li>
    </ul>
  </>
);

const RENDA_INFO = (
  <p>
    <b>Renda per capita</b> é um indicador que apresenta{" "}
    <b>quanto cada pessoa teria</b>, em média,{" "}
    <b>
      se a renda total de uma região fosse dividida igualmente entre todos os
      seus habitantes
    </b>
    , independentemente de estarem trabalhando ou não.
  </p>
);

const RENDIMENTO_INFO = (
  <p>
    <b>Renda média dos ocupados</b> é a média do rendimento do trabalho
    principal recebido pelas pessoas ocupadas. É calculada pela soma dos
    rendimentos do trabalho dessas pessoas dividida pelo número de ocupados com
    rendimento. Trata-se de um indicador útil para medir o{" "}
    <b>nível de remuneração</b> da população economicamente ativa.
  </p>
);

/**
 * ⓘ do mapa do IDH: a mesma explicação do ⓘ do IDH na visão geral.
 *
 * @example <ProtoCardInfo title="IDH" text={IDH_MAP_INFO} />
 */
export const IDH_MAP_INFO = IDH_INFO;

/**
 * ⓘ do ranking do IDH por estado: o IDH e o IDHAD (revisão do painel,
 * 25/11/2026).
 *
 * @example <ProtoCardInfo title="Ranking estadual do IDH" text={IDH_RANKING_INFO} />
 */
export const IDH_RANKING_INFO = (
  <>
    {IDH_INFO}
    {IDHAD_PARAGRAPH}
  </>
);

/**
 * ⓘ do card da série anual: o que são o IDH e o IDHAD, as duas linhas do
 * gráfico, e como escolher o ano (revisão do painel, 25/11/2026).
 *
 * @example <ProtoCardInfo title={EVOLUTION_TITLE} text={IDH_SERIE_INFO} />
 */
export const IDH_SERIE_INFO = (
  <>
    {IDH_INFO}
    {IDHAD_PARAGRAPH}
    <p>Clique em um ponto para escolher um ano.</p>
  </>
);

/**
 * Texto do ⓘ de cada indicador do topo da visão geral do IDH.
 *
 * @example <ProtoCardInfo title="IDH" text={IDH_INDICATOR_INFO.idh} />
 */
export const IDH_INDICATOR_INFO = {
  idh: IDH_INFO,
  idhad: IDHAD_PARAGRAPH,
  gini: GINI_INFO,
  renda: RENDA_INFO,
  rend: RENDIMENTO_INFO,
} as const;
