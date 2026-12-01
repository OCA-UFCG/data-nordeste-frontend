---
name: painel-nativo
description: Fluxo e regras para criar um painel nativo em /demo/* que substitui um painel Power BI (/data-panel/<id>). Use ao começar um painel novo, ao conferir os números de um painel /demo contra o Power BI e ao validar um painel no gamma depois do merge.
---

# Painel nativo no lugar de um Power BI

Os painéis Power BI do portal (`/data-panel/<id>`) estão sendo trocados por
painéis nativos em `/demo/<slug>`. Antes de começar, leia no `docs/README.md` as
seções "Experimental Catalog (`/demo`)" e "Panel Data Cache", além da seção do
painel pronto mais parecido com o novo. Esse painel é o modelo a copiar.

## Qual fonte vale quando elas divergem

1. **O banco.** O painel mostra o que existe de verdade.
2. **Os padrões dos painéis que já estão no repo:** componentes `ProtoPanel`,
   filtros, menus e estados vazios. Uma diferença visual que vem de seguir esse
   padrão está certa.
3. **O Figma.** Normalmente chega como um dump de CSS, que fica fora do
   repositório. O CSS traz os nomes das camadas, não os textos dos cards.
4. **O protótipo navegável**, quando a equipe fornecer um.

Os textos (título, abertura, "Saiba mais") e a capa vêm da entrada "panels" do
Contentful que tem o mesmo id do Power BI. O próprio Power BI é a referência de
quais cards, filtros e anos o painel precisa ter.

## Banco: somente leitura

O banco dos painéis atende o gamma. Toda sessão é de leitura (`SELECT` e
consultas ao catálogo); o psql abre com
`PGOPTIONS="-c default_transaction_read_only=on -c statement_timeout=60s"`.
Quando faltar uma view ou uma coluna, descreva o que falta e por quê: quem cria
é a equipe de dados. O acesso é por um túnel que depende da rede interna. Um
`ECONNREFUSED` na porta do túnel quer dizer túnel caído, não bug: peça para
reconectar e siga com o que não depende do banco.

## Quando o banco não tem o que o design pede

- **Adapte o painel ao que existe** e mostre a lacuna com evidência: a consulta,
  o que veio e o que faltou. Diga também se ela faz perder informação. Exemplo:
  o Figma separa as faixas 15–17 e 18–19, o banco só tem 15–19, e o painel perde
  esse detalhe. Se a perda for importante, pergunte antes de decidir.
- **Antes de dizer que algo "não dá", veja como o Power BI mostra**, porque ele
  lê os mesmos dados. Um ano incompleto aparece com um aviso acima dos cards, que
  diz o que falta. Exemplo: 2023 na Imunização, que o banco traz sem três
  vacinas.
- **O ano em curso** fica de fora quando vem parcial ou incoerente.
- **Defeito nos dados** (ex.: linha "Total" que não bate com a soma das faixas)
  vai para a equipe de dados, descrito com exemplos. O painel continua lendo o
  dado como ele está.

## Decisões da equipe para todos os painéis

- Listas de estados em ordem decrescente do valor (o maior em cima).
- Sem a linha "Fonte dos dados" acima do botão do catálogo. A fonte vai na
  imagem baixada.
- Nomes como estão no banco (ex.: "Tríplice Viral - 1° Dose"). No celular,
  nomes curtos são permitidos.
- O painel funciona em 390 px sem rolagem lateral, e a imagem baixada mostra
  todo o texto. A largura dos rótulos é medida no navegador.
- O painel entra em `src/features/experimental/panels.ts`, ligando o link do
  Power BI à rota `/demo`.
- Token de gestão do Contentful é temporário: peça a quem tem acesso e mantenha
  fora do repositório.

## Fluxo

Cada etapa termina no critério indicado.

1. **Levantamento.** Termina quando existir uma tabela "card ou filtro do Power
   BI → view e colunas do banco → lacunas", com anos e recortes conferidos com
   `count(*)`. Se houver lacuna, mostre a tabela antes de implementar.
2. **Implementação**, seguindo o painel modelo.
3. **Uso real**, feito por você, no navegador (Playwright), antes de entregar:

   - todos os filtros: Ano, Área, Estado e Município (busca digitando);
   - "Limpar filtros";
   - ⓘ e o menu ⋮ de cada card (Compartilhar, Baixar PNG/SVG);
   - mapa: hover, legenda e tela cheia;
   - "Veja análise";
   - celular em 390 px;
   - console sem erros.

   Corrija sozinho os bugs óbvios. Termina quando todos os itens passarem.

4. **Paridade com o Power BI** (detalhada abaixo). Termina quando cada diferença
   tiver causa.
5. **Entrega local:** deixe o `npm run dev` rodando e passe a URL do painel.
6. **Commit e PR** só quando pedirem.
7. **Depois do merge**, acompanhe o `deploy-gamma.yml` e repita a etapa 3 no
   gamma.

## Paridade com o Power BI

O iframe de `/data-panel/<id>` aponta para um relatório publicado
(`app.powerbi.com/view?r=…`):

1. Abra esse relatório no Playwright e capture as requisições `querydata`.
2. Reenvie cada uma trocando só o `Where`: o ano, a área
   (`Filtro 1.Categoria`: Nordeste, Semiárido, Caatinga, Sudene), o estado pelo
   nome e o município no formato "Nome (UF)". A resposta vem em `DS[0].PH[0].DM0`.
3. Rode a função `load<Painel>Panel` do painel nativo com `tsx` contra o banco,
   com os mesmos filtros.

Cubra anos × as 4 áreas, todos os estados, alguns municípios e o mapa inteiro.
Os scripts ficam no scratchpad, fora do repo.

Classifique cada diferença: arredondamento, recorte, defeito no banco ou
decisão de design. Erros que já aconteceram nessa comparação:

- **Código IBGE chutado:** pegue o código no banco.
- **Dois arredondamentos no script de comparação.** O Power BI também costuma
  arredondar duas vezes (68,35 vira 68,4), e o painel nativo, que calcula a
  partir das contagens, fica com o valor certo.
- **Recortes diferentes no mapa:** o mapa nativo carrega a Área da Sudene
  inteira (inclui MG e ES), enquanto o Power BI filtrado em Nordeste não traz
  esses estados.

## Pegadinhas dos dados

- **Formato dos campos:** `cd_mun` é inteiro em algumas views e texto com
  espaços em outras; `ano` também varia. Use TRIM/cast para chegar ao formato
  da malha (texto de 7 dígitos).
- **Cobertura vacinal acima de 100%** é real, porque o público-alvo é estimado.
- **Rotas novas com 404:** depois de trocar de branch com o `next dev` rodando,
  reinicie o servidor.
- **Cache de 24 h:** se o dado mudou no banco e o SQL não, apague `.next/cache`
  para ver o dado novo.

## Git e PR

Além do `CONTRIBUTING.md`:

- Faça `git add` com caminhos explícitos. Arquivos locais como `.env*`, dumps do
  Figma e configurações pessoais ficam fora dos commits.
- A descrição do PR vai sem linha de atribuição ao agente, como os commits.
- A descrição do PR tem as seções "Por quê", "O que mudou" e "Como validar".
- O merge é de quem revisa.

## Como reportar

- Cada achado vem com a evidência (consulta, número, print) e uma linha dizendo
  como resolver. Nos que pedem decisão, recomende uma opção.
- Separe onde está o problema: no painel, no banco ou no Power BI. "Não existe
  no banco" e "está igual ao Power BI" são afirmações que a equipe repassa
  adiante, então precisam vir verificadas.
