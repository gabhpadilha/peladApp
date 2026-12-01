import { destino } from "./destino";
import { natal } from "./natal";
import { primeiroCarrossel } from "./primeiro-carrossel";
import type { MarketingPost } from "./types";

/** Posts montados com o kit. Post novo = arquivo novo nesta pasta e uma linha aqui. */
export const MARKETING_POSTS: MarketingPost[] = [natal, destino, primeiroCarrossel];

export function getMarketingPost(slug: string): MarketingPost | undefined {
  return MARKETING_POSTS.find((post) => post.slug === slug);
}
