"use client";

import { useState } from "react";
import {
  ProtoCard,
  ProtoCardNotice,
  ProtoSkeleton,
} from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoFullscreenButton } from "@/components/ProtoPanel/ProtoMapControls";
import { ProtoMapFullscreen } from "@/components/ProtoPanel/ProtoMapFullscreen";
import {
  UcContornoLegenda,
  UcSilhuetaFrame,
} from "@/components/ConservacaoDashboard/ConservacaoUnidadeSilhueta";
import type { ConservacaoUnidadeCardProps } from "@/components/ConservacaoDashboard/conservacaoUnidadeCardProps";
import {
  UC_CARD_INFO,
  UC_CARD_TITLES,
  UC_NOTICES,
} from "@/components/ConservacaoDashboard/conservacaoUnidadeTexts";
import type { UcContorno } from "@/features/panels/conservacao/conservacaoUnidadeContorno";
import { ucLegenda } from "@/features/panels/conservacao/conservacaoUnidadeNome";
import { UC_CNUC_EDICAO } from "@/features/panels/conservacao/conservacaoUnidadePanel";

const TITLE = UC_CARD_TITLES.mapa;

// Altura do mapa no Figma (`UC · Delimitação territorial`): 560 px no desktop
// e 340 no celular. O aviso ocupa a mesma altura para o layout não pular
// quando o contorno chegar.
const MAP_HEIGHT = "h-[560px] max-[700px]:h-[340px]";

type UcMapaCardProps = ConservacaoUnidadeCardProps & {
  contorno: UcContorno | null;
};

const MapaBody = ({
  unidade,
  contorno,
  chart,
}: Pick<UcMapaCardProps, "unidade" | "contorno"> & {
  chart: ReturnType<typeof useSvgChart>;
}) =>
  contorno ? (
    <>
      <UcSilhuetaFrame
        contorno={contorno}
        nome={unidade.nome}
        svgRef={chart.ref}
        frameClassName={MAP_HEIGHT}
      />
      <div className="mt-2">
        <UcContornoLegenda />
      </div>
    </>
  ) : (
    <div className={`grid place-items-center ${MAP_HEIGHT}`}>
      <ProtoCardNotice tone="warn">{UC_NOTICES.mapa}</ProtoCardNotice>
    </div>
  );

const MapaActions = ({
  contorno,
  state,
  chart,
  onFullscreen,
}: Pick<UcMapaCardProps, "contorno" | "state"> & {
  chart: ReturnType<typeof useSvgChart>;
  onFullscreen: () => void;
}) => (
  <>
    {contorno ? (
      <ProtoFullscreenButton disabled={state !== "ok"} onClick={onFullscreen} />
    ) : null}
    <ProtoCardInfo title={TITLE} text={UC_CARD_INFO.mapa} />
    {contorno ? <ProtoCardMenu title={TITLE} chart={chart} /> : null}
  </>
);

/**
 * Linha B da aba: a silhueta da UC (`vector/ucs/<cd_cnuc>.geojson`), com tela
 * cheia e "Baixar imagem". Sem o arquivo (fora do gamma e do beta, ou antes
 * do build), o aviso de "sem dado", sem tela cheia nem imagem.
 *
 * @example <ConservacaoUnidadeMapaCard unidade={aldeia} contorno={data.contorno} state="ok" onRetry={retry} />
 */
export const ConservacaoUnidadeMapaCard = (props: UcMapaCardProps) => {
  const { unidade, contorno, state, onRetry } = props;
  const chart = useSvgChart();
  const [fullscreen, setFullscreen] = useState(false);

  return (
    <ProtoCard
      title={TITLE}
      subtitle={unidade.nome}
      mobileSubtitle={ucLegenda(unidade, `CNUC ${UC_CNUC_EDICAO}`)}
      actions={
        <MapaActions
          contorno={contorno}
          state={state}
          chart={chart}
          onFullscreen={() => setFullscreen(true)}
        />
      }
      state={state}
      kind="map"
      onRetry={onRetry}
      skeleton={<ProtoSkeleton className={`${MAP_HEIGHT} w-full`} />}
      overlay={
        contorno ? (
          <ProtoMapFullscreen
            open={fullscreen}
            onOpenChange={setFullscreen}
            title={TITLE}
            subtitle={unidade.nome}
            legend={<UcContornoLegenda />}
            renderStage={(frame) => (
              <UcSilhuetaFrame
                contorno={contorno}
                nome={unidade.nome}
                frameClassName={frame}
              />
            )}
          />
        ) : null
      }
    >
      <MapaBody unidade={unidade} contorno={contorno} chart={chart} />
    </ProtoCard>
  );
};
