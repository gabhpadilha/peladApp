import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getMarketingVideo } from "../../_videos";

/**
 * Um vídeo do kit no tamanho real (1080 × 1920), tocando ao abrir. O script `scripts/marca/render-video.mjs` exporta quadro a
 * quadro. Só em desenvolvimento.
 */
export default function MarketingVideoPage({ params }: PageProps<"/auth/marca/video/[slug]">) {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <Suspense>
      <VideoView params={params} />
    </Suspense>
  );
}

async function VideoView({ params }: Pick<PageProps<"/auth/marca/video/[slug]">, "params">) {
  const { slug } = await params;
  const video = getMarketingVideo(slug);
  if (!video) notFound();
  return (
    <main className="w-max bg-black">
      <video.Component />
    </main>
  );
}
