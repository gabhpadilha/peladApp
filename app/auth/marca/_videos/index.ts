import type { ComponentType } from "react";
import { COMO_FUNCIONA_DURATION, ComoFunciona } from "./2026-12-como-funciona";
import { LANCAMENTO_INSIGNIAS_DURATION, LancamentoInsignias } from "./2026-12-lancamento-insignias";
import { PATCH_2026_12_DURATION, PatchNotes202612 } from "./2026-12-patch-notes";

/** Um vídeo montado com o kit (`_components/video-kit.tsx`). `slug` é o nome do arquivo de saída e do endereço. */
export type MarketingVideo = { slug: string; title: string; duration: number; Component: ComponentType };

export const MARKETING_VIDEOS: readonly MarketingVideo[] = [
  { slug: "2026-12-como-funciona", title: "Como funciona o Cancha Club (apresentação para organizadores)", duration: COMO_FUNCIONA_DURATION, Component: ComoFunciona },
  { slug: "2026-12-patch-notes", title: "Patch notes de dezembro de 2026", duration: PATCH_2026_12_DURATION, Component: PatchNotes202612 },
  { slug: "2026-12-lancamento-insignias", title: "Lançamento das insígnias (trailer)", duration: LANCAMENTO_INSIGNIAS_DURATION, Component: LancamentoInsignias },
];

export function getMarketingVideo(slug: string): MarketingVideo | undefined {
  return MARKETING_VIDEOS.find((video) => video.slug === slug);
}
