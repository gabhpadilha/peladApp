import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getMarketingPost } from "../_posts";

/**
 * Os slides de um post, um embaixo do outro, no tamanho real (1080 de largura).
 * O script `scripts/marca/render.mjs` fotografa cada `[data-slide]`. Só em desenvolvimento.
 */
export default function MarketingPostPage({ params }: PageProps<"/auth/marca/[post]">) {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <Suspense>
      <PostSlides params={params} />
    </Suspense>
  );
}

async function PostSlides({ params }: Pick<PageProps<"/auth/marca/[post]">, "params">) {
  const { post: slug } = await params;
  const post = getMarketingPost(slug);
  if (!post) notFound();
  return <main className="flex w-max flex-col gap-10 bg-black p-10">{post.slides}</main>;
}
