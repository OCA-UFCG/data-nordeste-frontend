/**
 * Conteúdo do ⓘ dos três cards de aridez (mapa, área por classe e percentual
 * municipal): a definição do índice, palavra por palavra e com o negrito do
 * documento de feedback dos painéis (10/12/2026, itens 2, 7 e 9 da aridez).
 * Vai dentro de um contêiner que estiliza os `<p>` irmãos (`[&>p+p]:mt-2`),
 * por isso cada `<ul>` e o parágrafo depois dele levam `mt-2` explícito.
 *
 * @example <ProtoCardInfo title="Índice de aridez" text={<AridezIndexInfo />} />
 */
export const AridezIndexInfo = () => (
  <>
    <p>
      <b>Índice de Aridez</b> (IA) é um indicador climático que mensura a
      relação entre precipitação e evaporação potencial em uma região
      específica, variando de <b>0 a 1</b>.
    </p>
    <ul className="mt-2 list-disc pl-5">
      <li>
        Valores <b>próximos de 0</b> indicam regiões muito secas, onde a
        evapotranspiração potencial é muito superior à precipitação.
      </li>
      <li>
        Valores <b>próximos de 1</b> indicam regiões mais úmidas, onde a
        precipitação se aproxima da demanda evaporativa da atmosfera.
      </li>
    </ul>
    <p className="mt-2">
      De acordo com os critérios estabelecidos pela Convenção das Nações Unidas
      de Combate à Desertificação (UNCCD), as classificações baseadas no IA são
      as seguintes:
    </p>
    <ul className="mt-2 list-disc pl-5">
      <li>
        <b>Hiperárido</b>: IA abaixo de 0,05;
      </li>
      <li>
        <b>Árido</b>: IA entre 0,05 e 0,20;
      </li>
      <li>
        <b>Semiárido</b>: IA entre 0,20 e 0,50;
      </li>
      <li>
        <b>Subúmido seco</b>: IA entre 0,50 e 0,65; e
      </li>
      <li>
        <b>Úmido:</b> IA superior a 0,65.
      </li>
    </ul>
    <p className="mt-2">
      As <b>áreas suscetíveis à desertificação</b> (ASD) ocorrem quando o{" "}
      <b>IA</b> é <b>inferior a 0,65</b>.
    </p>
    <p>
      <b>Evapotranspiração potencial</b> (ETP) é a{" "}
      <b>quantidade máxima de água</b> que poderia ser transferida da superfície
      terrestre para a atmosfera <b>por evaporação e transpiração</b>,{" "}
      <b>se houver água disponível em quantidade ilimitada no solo</b>.
    </p>
    <p>
      <b>Obs.:</b> Os campos com valor <b>&quot;sem dados&quot;</b> se referem
      majoritariamente à regiões costeiras, onde a cobertura da terra
      predominante é água, de modo que a classificação de cobertura da vegetação
      é afetada.
    </p>
  </>
);
