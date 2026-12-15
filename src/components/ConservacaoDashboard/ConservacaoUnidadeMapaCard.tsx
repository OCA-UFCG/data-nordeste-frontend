"use client";

import { useContext, useState } from "react";
import {
  ConservacaoUnidadeMapa,
  UcMapaLegenda,
} from "@/components/ConservacaoDashboard/ConservacaoUnidadeMapa";
import type { ConservacaoUnidadeCardProps } from "@/components/ConservacaoDashboard/conservacaoUnidadeCardProps";
import {
  UC_CARD_INFO,
  UC_CARD_TITLES,
  UC_MAPA_HINT,
  UC_NOTICES,
} from "@/components/ConservacaoDashboard/conservacaoUnidadeTexts";
import { panelMapImageSource } from "@/components/PanelMap/panelMapTexts";
import { DEFAULT_BASEMAP } from "@/components/PanelMap/usePanelMapEngine";
import {
  ProtoCard,
  ProtoCardNotice,
  ProtoSkeleton,
} from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  ProtoCardMenuContext,
  useCanvasChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoFullscreenButton } from "@/components/ProtoPanel/ProtoMapControls";
import { ProtoMapFullscreen } from "@/components/ProtoPanel/ProtoMapFullscreen";
import type { UcContorno } from "@/features/panels/conservacao/conservacaoUnidadeContorno";
import { ucLegenda } from "@/features/panels/conservacao/conservacaoUnidadeNome";
import { UC_CNUC_EDICAO } from "@/features/panels/conservacao/conservacaoUnidadePanel";
import type { BasemapKind } from "@/lib/panelMap/basemaps";

const TITLE = UC_CARD_TITLES.mapa;

// Altura do mapa no Figma (`UC · Delimitação territorial`): 560 px no desktop
// e 340 no celular. O aviso ocupa a mesma altura para o layout não pular
// quando o contorno chegar.
const MAP_HEIGHT = "h-[560px] max-[700px]:h-[340px]";

type UcMapaCardProps = ConservacaoUnidadeCardProps & {
  contorno: UcContorno | null;
};

// A imagem baixada leva o crédito do basemap ativo, como nos outros mapas.
const MapaMenu = ({
  getSource,
  basemap,
}: {
  getSource: ReturnType<typeof useCanvasChart>["getSource"];
  basemap: BasemapKind;
}) => {
  const menu = useContext(ProtoCardMenuContext);

  return (
    <ProtoCardMenuContext.Provider
      value={
        menu && {
          ...menu,
          imageSource: panelMapImageSource(menu.imageSource, basemap),
        }
      }
    >
      <ProtoCardMenu title={TITLE} chart={{ getSource }} />
    </ProtoCardMenuContext.Provider>
  );
};

const MapaSemContorno = () => (
  <div className={`grid place-items-center ${MAP_HEIGHT}`}>
    <ProtoCardNotice tone="warn">{UC_NOTICES.mapa}</ProtoCardNotice>
  </div>
);

/**
 * Linha B da aba: o mapa da UC (`vector/ucs/<cd_cnuc>.geojson`) com os limites
 * municipais, os basemaps, tela cheia e "Baixar imagem". Sem o arquivo (fora
 * do gamma e do beta, ou antes do build), o aviso de "sem dado", sem tela
 * cheia nem imagem.
 *
 * @example <ConservacaoUnidadeMapaCard unidade={aldeia} contorno={data.contorno} state="ok" onRetry={retry} />
 */
export const ConservacaoUnidadeMapaCard = (props: UcMapaCardProps) => {
  const { unidade, contorno, state, onRetry } = props;
  const { ref: mapRef, getSource } = useCanvasChart();
  const [fullscreen, setFullscreen] = useState(false);

  // O mesmo basemap no card e na tela cheia, como nos mapas municipais.
  const [basemap, setBasemap] = useState<BasemapKind>(DEFAULT_BASEMAP);
  const renderMap = (className: string, cooperative: boolean) =>
    contorno ? (
      <ConservacaoUnidadeMapa
        key={unidade.cdCnuc}
        unidade={unidade}
        contorno={contorno}
        cooperative={cooperative}
        basemap={basemap}
        onBasemapChange={setBasemap}
        className={className}
      />
    ) : null;

  return (
    <ProtoCard
      title={TITLE}
      subtitle={unidade.nome}
      mobileSubtitle={ucLegenda(unidade, `CNUC ${UC_CNUC_EDICAO}`)}
      actions={
        <>
          {contorno ? (
            <ProtoFullscreenButton
              disabled={state !== "ok"}
              onClick={() => setFullscreen(true)}
            />
          ) : null}
          <ProtoCardInfo title={TITLE} text={UC_CARD_INFO.mapa} />
          {contorno ? (
            <MapaMenu getSource={getSource} basemap={basemap} />
          ) : null}
        </>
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
            legend={<UcMapaLegenda />}
            hint={UC_MAPA_HINT}
            renderStage={(frame) => renderMap(frame, false)}
          />
        ) : null
      }
    >
      {contorno ? (
        <>
          <div ref={mapRef}>{renderMap(MAP_HEIGHT, true)}</div>
          <div className="mt-2">
            <UcMapaLegenda />
          </div>
        </>
      ) : (
        <MapaSemContorno />
      )}
    </ProtoCard>
  );
};
