// Textos dos ⓘ do painel de mortalidade infantil, na redação da revisão de
// conteúdo (Lucianna, 11/12/2026, "Feedback - painéis", item 8). Em JSX para
// levar o negrito que o documento marca; sem "use client", a página
// (servidor) e o painel (cliente) leem o mesmo texto.

/**
 * ⓘ dos cards de gráfico, por chave do card.
 *
 * @example <ProtoCardInfo title={TITLE} text={MORTALIDADE_CARD_INFO.serie} />
 */
export const MORTALIDADE_CARD_INFO = {
  // WARNING: os anos são fixos (a série do DATASUS tem 2010 e 2020 a 2025);
  // revise quando o banco ganhar um ano novo.
  serie: (
    <>
      <b>Taxa de mortalidade infantil</b> no recorte geográfico selecionado,
      considerando os dados de 2010 e do período de 2020 a 2025. A taxa expressa
      o número de óbitos de crianças menores de um ano de idade a cada 1.000
      nascidos vivos. É calculada dividindo-se o número de óbitos de crianças
      menores de um ano pelo número de nascidos vivos, no mesmo período e
      recorte geográfico, e multiplicando-se o resultado por 1.000.
    </>
  ),

  // A ordem que o texto cita vem do `ORDER BY obitos DESC` de loadEstados
  // (mortalidadePanel.ts).
  estados: (
    <>
      O número de <b>óbitos infantis</b> por estado, considerando o ano
      selecionado. São considerados óbitos infantis aqueles ocorridos entre
      crianças nascidas vivas que morreram antes de completar um ano de idade.
      Os estados são ordenados do maior para o menor número de óbitos.
    </>
  ),

  // A ordem que o texto cita vem do ORDER BY da taxa em loadRanking
  // (mortalidadePanel.ts).
  ranking: (
    <>
      Os 5 municípios com as <b>maiores taxas de mortalidade infantil</b>, ou
      seja, óbitos de crianças com menos de 1 ano por 1.000 nascidos vivos. Os
      municípios são ordenados da maior para a menor taxa.
    </>
  ),
} as const;

// ⓘ do mapa: parágrafo, frase da lista e as faixas, separados como no
// documento. As faixas são as de MORTALIDADE_MAP_CLASSES.
export const MORTALIDADE_MAP_INFO = (
  <>
    <p>
      Distribuição espacial da <b>taxa de mortalidade infantil</b> por
      município, considerando o ano e o recorte geográfico selecionados. A taxa
      expressa o número de óbitos de crianças menores de um ano de idade a cada
      1.000 nascidos vivos.
    </p>
    <p className="mt-2">
      A <b>Taxa de Mortalidade Infantil</b> é classificada em três categorias:
    </p>
    <ul className="mt-1 list-disc pl-5">
      <li>
        <b>Baixa:</b> menos de 20 óbitos por 1.000 nascidos vivos;
      </li>
      <li>
        <b>Média:</b> de 20 a menos de 50 óbitos por 1.000 nascidos vivos;
      </li>
      <li>
        <b>Alta:</b> 50 ou mais óbitos por 1.000 nascidos vivos.
      </li>
    </ul>
  </>
);

// ⓘ do big number da taxa, com a fórmula.
export const MORTALIDADE_TAXA_INFO = (
  <>
    A <b>taxa de mortalidade infantil</b> expressa o número de óbitos de
    crianças menores de um ano de idade a cada 1.000 nascidos vivos. É calculada
    dividindo-se o número de óbitos de crianças menores de um ano pelo número de
    nascidos vivos, no mesmo período e recorte geográfico, e multiplicando-se o
    resultado por 1.000. Esse indicador contribui para a avaliação das condições
    de vida e de saúde da população, incluindo a qualidade da assistência
    pré-natal, ao parto e dos cuidados durante o primeiro ano de vida.
  </>
);
