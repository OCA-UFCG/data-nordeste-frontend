// Textos dos ⓘ, com o negrito, o itálico e os parágrafos da seção 19 do Doc
// de revisão dos painéis. Ficam num .tsx porque são JSX.

// "valor líquido Free on Board (FOB)" com a marcação do Doc.
const ValorFob = () => (
  <>
    <b>valor líquido</b>{" "}
    <b>
      <i>Free on Board</i>
    </b>{" "}
    <b>(FOB)</b>
  </>
);

const DOMICILIO =
  "A atribuição geográfica das importações considera o domicílio fiscal da empresa importadora.";

const DOMICILIO_LONGO =
  "A atribuição geográfica das importações considera o domicílio fiscal da empresa importadora, que não corresponde necessariamente ao local de consumo ou utilização das mercadorias.";

const FOB_DEF =
  "O valor FOB corresponde ao valor das mercadorias no ponto de embarque no país de origem, sem incluir os custos de frete e seguro internacionais.";

const FILTRO_RANKING =
  "O filtro de seção de produtos do Sistema Harmonizado (SH) permite consultar o ranking de um grupo específico de mercadorias.";

const RECORTE =
  "expresso em dólares americanos (US$), considerando o mês, o ano e o recorte geográfico selecionados.";

const fobDoMes = (mercadoria: string) => (
  <>
    <p>
      O <ValorFob />, expresso em dólares americanos (US$), corresponde ao valor{" "}
      {mercadoria} no mês de referência, considerando seu preço no ponto de
      embarque no país de origem, sem incluir os custos de frete e seguro
      internacionais.
    </p>
    <p>{DOMICILIO}</p>
  </>
);

const pesoDoMes = (mercadoria: string) => (
  <p>
    <b>Peso líquido total</b> {mercadoria} no mês de referência, expresso em
    quilogramas (kg), sem considerar o peso das embalagens e dos demais
    materiais utilizados no acondicionamento e transporte das mercadorias.
  </p>
);

export const IMPORTACAO_INFO = {
  fobGeral: fobDoMes("das mercadorias importadas"),
  kgGeral: pesoDoMes("das mercadorias importadas"),
  fob: fobDoMes("da mercadoria importada"),
  kg: pesoDoMes("da mercadoria importada"),
  mapa: (
    <p>
      Distribuição espacial do <ValorFob /> das mercadorias importadas por
      município, expresso em dólares americanos (US$), considerando o mês, o ano
      e a área de interesse selecionados. O valor FOB corresponde ao valor das
      mercadorias no ponto de embarque no país de origem, sem incluir os custos
      de frete e seguro internacionais. {DOMICILIO}
    </p>
  ),
  serieAnual: (
    <p>
      Dinâmica temporal do <ValorFob />, expresso em dólares americanos (US$),
      corresponde ao valor das mercadorias importadas no mês de referência,
      considerando seu preço no ponto de embarque no país de origem, sem incluir
      os custos de frete e seguro internacionais.
    </p>
  ),
  serieValorMedio: (
    <>
      <p>
        Dinâmica mensal do{" "}
        <b>valor médio por quilograma das mercadorias importadas</b>,
        considerando o ano e o recorte geográfico selecionados. O indicador é
        calculado dividindo-se o valor <i>Free on Board</i> (FOB) total das
        importações pelo respectivo peso líquido importado em cada mês, sendo
        expresso em dólares americanos por quilograma (US$/kg).
      </p>
      <p>
        O filtro de seção de produtos do Sistema Harmonizado (SH) permite
        acompanhar as variações mensais do valor médio por quilograma importado
        de um grupo específico de mercadorias. A atribuição geográfica das
        importações considera o domicílio fiscal da empresa importadora, que não
        corresponde necessariamente ao local de consumo ou utilização das
        mercadorias.
      </p>
    </>
  ),
  paises: (
    <>
      <p>
        Países de origem das mercadorias importadas por <ValorFob />, {RECORTE}{" "}
        Os países são ordenados de forma decrescente pelo valor líquido FOB,
        permitindo identificar os principais mercados fornecedores de
        mercadorias importadas pelo território selecionado.
      </p>
      <p>
        O valor líquido FOB corresponde ao valor das mercadorias no ponto de
        embarque no país de origem, sem incluir os custos de frete e seguro
        internacionais. {DOMICILIO_LONGO}
      </p>
    </>
  ),
  secoes: (
    <>
      <p>
        Seções de produtos importados por <ValorFob />, {RECORTE}
      </p>
      <p>
        Os produtos foram classificados segundo as seções do Sistema Harmonizado
        (SH), nomenclatura internacional utilizada para a classificação de
        mercadorias comercializadas entre países. As seções são ordenadas de
        forma decrescente pelo valor FOB, permitindo identificar os grupos de
        produtos com maior contribuição para o valor total das importações.
      </p>
      <p>
        {FOB_DEF} {DOMICILIO_LONGO}
      </p>
    </>
  ),
  valorMedio: (
    <>
      <p>
        Produtos importados por <b>valor médio por quilograma</b>, considerando
        o mês, o ano e o recorte geográfico selecionados. O indicador é
        calculado dividindo-se o valor líquido <i>Free on Board</i> (FOB) total
        das importações de cada produto pelo respectivo peso líquido importado,
        sendo expresso em dólares americanos por quilograma (US$/kg).
      </p>
      <p>
        Os produtos são ordenados de forma decrescente pelo valor médio por
        quilograma. {FILTRO_RANKING} {DOMICILIO_LONGO}
      </p>
    </>
  ),
  municipios: (
    <>
      <p>
        Municípios com os maiores <b>valores líquidos</b>{" "}
        <b>
          <i>Free on Board</i>
        </b>{" "}
        <b>(FOB)</b> de importação, expressos em dólares americanos (US$),
        considerando o mês, o ano e o recorte geográfico selecionados. Os
        municípios são ordenados de forma decrescente pelo valor FOB, permitindo
        identificar aqueles com maior contribuição para o valor total das
        importações.
      </p>
      <p>
        {FOB_DEF} O filtro de seção de produtos do Sistema Harmonizado (SH)
        permite consultar os municípios com os maiores valores de importação de
        um grupo específico de mercadorias. {DOMICILIO_LONGO}
      </p>
    </>
  ),
  produtosFob: (
    <>
      <p>
        Produtos importados por <ValorFob />, {RECORTE} Os produtos são
        ordenados de forma decrescente pelo valor líquido FOB, permitindo
        identificar aqueles com maior contribuição para o valor total das
        importações. {FOB_DEF}
      </p>
      <p>
        {FILTRO_RANKING} {DOMICILIO_LONGO}
      </p>
    </>
  ),
  produtosKg: (
    <>
      <p>
        <b>Produtos importados por peso líquido</b>, expresso em quilogramas
        (kg), considerando o mês, o ano e o recorte geográfico selecionados. O
        peso líquido corresponde ao peso das mercadorias importadas, sem
        considerar o peso das embalagens.
      </p>
      <p>
        Os produtos são ordenados de forma decrescente pelo peso líquido
        importado, permitindo identificar aqueles com maior representatividade
        em termos de massa nas importações. {FILTRO_RANKING} {DOMICILIO_LONGO}
      </p>
    </>
  ),
};
