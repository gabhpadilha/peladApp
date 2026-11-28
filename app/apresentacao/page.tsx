import type { Metadata } from "next";
import { CONTACT_EMAIL } from "@/lib/terms";
import { Landing } from "./_components/landing";

export const metadata: Metadata = {
  title: "Cancha Club · O fantasy da sua pelada",
  description:
    "Depois do jogo, a galera dá nota para os colegas. As notas viram o OVR da carta de cada um, e toda rodada fecha com premiação, pacotes de skins e ranking.",
};

/** Página pública: quem não está logado vê esta página em `/` (reescrita no `proxy.ts`). */
export default function ApresentacaoPage() {
  return <Landing contactEmail={CONTACT_EMAIL} />;
}
