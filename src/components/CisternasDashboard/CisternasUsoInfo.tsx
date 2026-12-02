// O balão e a folha do ⓘ espaçam parágrafos (`p + p`); a lista segue o ritmo,
// como em `idhIndicatorInfo.tsx`.
const LIST_CLASS = "mt-1.5 list-disc space-y-0.5 pl-4";

/**
 * Corpo do ⓘ de "Cisternas entregues por categoria de uso": a frase e a lista
 * das categorias, da revisão (PDF "Texto base (i) painéis 2.0").
 *
 * @example <ProtoCardInfo title={TITLE} text={CISTERNAS_USO_INFO} />
 */
export const CISTERNAS_USO_INFO = (
  <>
    <p>
      Mostra como as cisternas entregues se distribuem conforme a finalidade de
      uso da água armazenada.
    </p>
    <p>As categorias de uso são:</p>
    <ul className={LIST_CLASS}>
      <li>
        <b>Abastecimento humano:</b> cisternas destinadas ao consumo humano.
      </li>
      <li>
        <b>Irrigação e dessedentação de animais:</b> cisternas destinadas à
        produção de alimentos e à dessedentação animal, ou seja, ao fornecimento
        de água para os animais beberem.
      </li>
      <li>
        <b>Atividades escolares:</b> cisternas destinadas ao consumo de alunos,
        professores e demais funcionários de escolas.
      </li>
    </ul>
  </>
);
