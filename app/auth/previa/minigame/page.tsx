import type { Metadata, Viewport } from "next";
import { ArcadeLoader } from "@/components/arcade/arcade-loader";

export const metadata: Metadata = { title: "Minigame (prévia)", robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#070b12", viewportFit: "cover", width: "device-width", initialScale: 1 };

/** Prévia pública do minigame de pênalti e falta. Sai daqui quando ele entrar no app. */
export default function MinigamePreviewPage() {
  return <ArcadeLoader />;
}
