import type { ComponentType } from "react";
import { PATCH_2026_12_DURATION, PatchNotes202612 } from "./2026-12-patch-notes";

/** Um vídeo montado com o kit (`_components/video-kit.tsx`). `slug` é o nome do arquivo de saída e do endereço. */
export type MarketingVideo = { slug: string; title: string; duration: number; Component: ComponentType };

export const MARKETING_VIDEOS: readonly MarketingVideo[] = [
  { slug: "2026-12-patch-notes", title: "Patch notes de dezembro de 2026", duration: PATCH_2026_12_DURATION, Component: PatchNotes202612 },
];

export function getMarketingVideo(slug: string): MarketingVideo | undefined {
  return MARKETING_VIDEOS.find((video) => video.slug === slug);
}
