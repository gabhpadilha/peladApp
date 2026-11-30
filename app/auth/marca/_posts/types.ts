import type { ReactElement } from "react";
import type { SlideFormat } from "../_components/slide-kit";

/** Um post do Instagram montado com o kit de slides. Cada item de `slides` é um `<Slide>`. */
export type MarketingPost = {
  /** Nome da pasta de saída em `docs/marca/posts/` e do endereço `/auth/marca/<slug>`. */
  slug: string;
  title: string;
  format: SlideFormat;
  slides: ReactElement[];
};
