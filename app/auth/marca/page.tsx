import Link from "next/link";
import { notFound } from "next/navigation";
import { MARKETING_POSTS } from "./_posts";

/**
 * Lista dos posts do Instagram montados com o kit (setor Marca e marketing).
 * Só existe em desenvolvimento: em produção, 404 (post que ainda não saiu não vaza).
 */
export default function MarketingPostsPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 p-6">
      <h1 className="font-display text-3xl font-extrabold uppercase">Posts do Instagram</h1>
      <p className="text-muted-foreground">
        Exportar: <code>node scripts/marca/render.mjs &lt;slug&gt;</code> com o servidor de desenvolvimento ligado.
      </p>
      <ul className="flex flex-col gap-2">
        {MARKETING_POSTS.map((post) => (
          <li key={post.slug}>
            <Link href={`/auth/marca/${post.slug}`} className="text-primary underline">
              {post.title}
            </Link>{" "}
            <span className="text-muted-foreground">
              · {post.slides.length} slides · {post.format === "post" ? "1080 × 1350" : "1080 × 1920"}
            </span>
          </li>
        ))}
      </ul>
    </main>
  );
}
