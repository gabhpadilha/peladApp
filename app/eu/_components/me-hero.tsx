import { CardWithBadges } from "@/components/badge-arc";
import { CardViewer } from "@/components/card-viewer";
import { CoinPill } from "@/components/coin-pill";
import { PlayerCard } from "@/components/player-card";
import { POSITION_LABELS, type Player } from "@/types/player";

type MeHeroProps = {
  me: Player;
  level: number;
  groupName: string;
  balance: number;
};

/**
 * Topo de Eu, refeito em 2026-12-01 (pedido do dono do app): saiu o título "EU" (ficava dúbio ao lado do apelido, "o Magrão sou
 * eu e tem um Eu") e a carta deixou de dividir a linha com o apelido, o que sobrava um vazio à direita. Agora tudo centralizado:
 * a carta, o apelido como título da página, posição, nível e pelada numa linha, e o saldo.
 */
export function MeHero({ me, level, groupName, balance }: MeHeroProps) {
  return (
    <section aria-labelledby="me-title" className="flex flex-col items-center gap-3 text-center">
      <CardWithBadges badges={me.badges} className="w-[58%] max-w-60">
        <CardViewer player={me} className="w-full">
          <PlayerCard player={me} size="fill" />
        </CardViewer>
      </CardWithBadges>
      <div className="flex flex-col items-center gap-1">
        <h1 id="me-title" className="font-display text-4xl leading-none font-extrabold">
          {me.nickname}
        </h1>
        <p className="text-sm text-muted-foreground">
          {POSITION_LABELS[me.position]} · Nível {level} · {groupName}
        </p>
      </div>
      <CoinPill value={balance} />
    </section>
  );
}
