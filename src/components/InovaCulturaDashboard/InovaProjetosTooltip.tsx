"use client";

import {
  ProtoTooltipBox,
  type TooltipAt,
} from "@/components/ProtoPanel/ProtoTooltip";
import { formatNumber, formatReais } from "@/features/panels/format";
import type { InovaProjeto } from "@/features/panels/inovaCultura/inovaCulturaPanel";
import { localizacaoDoProjeto } from "@/features/panels/inovaCultura/inovaProjetosPorUf";

// WHY um teto: a dica segue o ponteiro e não rola; hoje cada UF tem no máximo
// 2 projetos (11 no edital), mas uma UF com muitos não pode passar da tela.
const MAX_PROJETOS_NA_DICA = 3;

const ROTULO_CLASS = "text-[11px] text-white/65";

const contagemTexto = (total: number): string =>
  total === 1
    ? "1 projeto selecionado"
    : `${formatNumber(total)} projetos selecionados`;

const ValorDoProjeto = ({
  rotulo,
  valor,
}: {
  rotulo: string;
  valor: number;
}) => (
  <div className="flex flex-col">
    <span className={ROTULO_CLASS}>{rotulo}</span>
    <b className="text-[12.5px] whitespace-nowrap">{formatReais(valor)}</b>
  </div>
);

// Um bloco por projeto, na ordem do Power BI: título, localização e os três
// valores do edital lado a lado.
const ProjetoDetalhe = ({
  projeto,
  estado,
}: {
  projeto: InovaProjeto;
  estado: string;
}) => (
  <div className="mt-2 border-t border-white/15 pt-2">
    <span className={ROTULO_CLASS}>Título do projeto</span>
    <b className="mb-1 block text-[13px] leading-[1.3]">{projeto.titulo}</b>
    <span className={ROTULO_CLASS}>Localização</span>
    <span className="mb-1.5 block">
      {localizacaoDoProjeto(projeto.municipio, estado)}
    </span>
    <div className="grid grid-cols-3 gap-2">
      <ValorDoProjeto rotulo="Valor total" valor={projeto.valorTotal} />
      <ValorDoProjeto rotulo="Subvenção" valor={projeto.subvencao} />
      <ValorDoProjeto rotulo="Contrapartida" valor={projeto.contrapartida} />
    </div>
  </div>
);

const RestanteAviso = ({ restantes }: { restantes: number }) =>
  restantes > 0 ? (
    <p className="mt-2 border-t border-white/15 pt-2 text-[11.5px] text-white/65">
      {restantes === 1
        ? "E mais 1 projeto neste estado."
        : `E mais ${restantes} projetos neste estado.`}
    </p>
  ) : null;

/**
 * Dica do mapa "Selecionados por Estado": o estado, quantos projetos ele teve
 * selecionados e os "Detalhes do projeto" de cada um (título, localização e
 * valores), a versão nativa do tooltip do Power BI.
 *
 * @example <InovaProjetosTooltip at={{ x: 200, y: 120 }} estado="Ceará" projetos={projetos.get("CE") ?? []} />
 */
export const InovaProjetosTooltip = ({
  at,
  estado,
  projetos,
}: {
  at: TooltipAt;
  estado: string;
  projetos: readonly InovaProjeto[];
}) => {
  const visiveis = projetos.slice(0, MAX_PROJETOS_NA_DICA);

  return (
    <ProtoTooltipBox
      at={at}
      widthClassName="w-[340px] max-w-[calc(100vw-16px)]"
    >
      <b className="block text-[13px]">{estado}</b>
      <span className="block text-white/80">
        {contagemTexto(projetos.length)}
      </span>
      {visiveis.map((projeto) => (
        <ProjetoDetalhe
          key={`${projeto.titulo}-${projeto.municipio}`}
          projeto={projeto}
          estado={estado}
        />
      ))}
      <RestanteAviso restantes={projetos.length - visiveis.length} />
    </ProtoTooltipBox>
  );
};
