/**
 * Página de apresentação (2026-11-28, aprovada pelo dono do app): o que quem não está logado vê em `/` (o `proxy.ts` reescreve
 * para `/apresentacao`). Explica o app para quem chega pelo Instagram ou pelo bot e leva ao WhatsApp para contratar.
 * Separa as quatro coisas que confundem quem é de fora: a carta do jogador, as cartas de prêmio, as skins e o Mercado.
 */
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { CanchaCard } from "@/components/cancha-card";
import { PackCover } from "@/components/pack-cover";
import { ShowcaseCard } from "@/components/showcase-card";
import { Button } from "@/components/ui/button";
import { AWARD_ICONS } from "@/components/award-icons";
import { SAMPLE_PLAYER } from "@/lib/sample-player";
import type { AwardKind } from "@/types/award";
import type { CardSkinKey } from "@/types/card-skin";
import type { PackTier } from "@/lib/packs";
import { ArrowRight, Check, Coins, Images, MessageCircle, Play, Share2, Star, Store, Trophy, Users } from "lucide-react";
import { PatchVideoButton } from "@/components/patch-video-modal";
import { LATEST_PATCH_NOTES } from "@/lib/patch-notes";
import type { ReactNode } from "react";

const EXAMPLE = { ...SAMPLE_PLAYER, nickname: "Seu apelido", fullName: "Cancha Club" };

const STEPS = [
  { icon: Users, title: "Jogou a pelada", text: "O organizador cria a rodada com quem foi. Os times saem sorteados e equilibrados pelo nível de cada um." },
  { icon: Star, title: "Nota no vestiário", text: "Pelo celular, cada um dá nota para os colegas e informa os próprios gols. Ninguém vê quem deu qual nota." },
  { icon: Trophy, title: "Fecha a rodada", text: "O OVR de todo mundo é atualizado, saem os prêmios da rodada e quem jogou ganha um pacote de skins." },
];

const AWARDS: { kind: AwardKind; name: string; rule: string }[] = [
  { kind: "craque", name: "Melhor Jogador", rule: "maior nota da rodada" },
  { kind: "goleador", name: "Goleador", rule: "mais gols confirmados" },
  { kind: "atacante", name: "Melhor Atacante", rule: "maior nota de Ataque" },
  { kind: "criativo", name: "Mais Criativo", rule: "maior nota de Criação" },
  { kind: "defensor", name: "Melhor Defensor", rule: "maior nota de Defesa" },
  { kind: "goleiro", name: "Melhor Goleiro", rule: "maior nota no gol" },
  { kind: "bola_murcha", name: "Bola Murcha", rule: "a menor nota (zoeira garantida)" },
];

const RARITY_SKINS: { skin: CardSkinKey; name: string; rarity: string; color: string; detail: string }[] = [
  { skin: "nublado", name: "Nublado", rarity: "Comum", color: "text-zinc-300", detail: "Borda simples e fundo com textura." },
  { skin: "aguaceiro", name: "Aguaceiro", rarity: "Rara", color: "text-sky-400", detail: "Borda trabalhada e fundo com padrão próprio." },
  { skin: "granizo", name: "Granizo", rarity: "Épica", color: "text-violet-400", detail: "Uma peça em 3D que sai para fora da carta." },
  { skin: "marerei", name: "Maré-Rei", rarity: "Lendária", color: "text-amber-400", detail: "Peças em 3D vazando e flutuando em volta, com animação." },
];

const GOALS: { level: string; tier: PackTier; pack: string; examples: string[] }[] = [
  { level: "Fácil", tier: "C", pack: "Pacote Pelada", examples: ["Jogar 2 rodadas", "Fazer 2 gols no mês"] },
  { level: "Médio", tier: "B", pack: "Pacote Destaque", examples: ["Fazer 5 gols no mês", "Ganhar 1 carta de prêmio"] },
  { level: "Difícil", tier: "A", pack: "Pacote Craque", examples: ["Fazer 3 gols num jogo só", "Ganhar 2 cartas de prêmio"] },
];

const LISTINGS = [
  { skin: "relampago" as CardSkinKey, name: "Relâmpago", rarity: "Épica", seller: "Tico · Pelada da Firma", price: 450 },
  { skin: "aguaceiro" as CardSkinKey, name: "Aguaceiro", rarity: "Rara", seller: "Beto · Racha de Terça", price: 180 },
];

const INCLUDED = [
  "Contas para todos os jogadores, sem limite",
  "Notas, carta com OVR e ranking toda rodada",
  "Sorteio dos times equilibrado",
  "Prêmios da rodada, pacotes, skins e Mercado",
  "1 rodada por semana",
];

function Section({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">{eyebrow}</p>
        <h2 className="font-display text-3xl font-extrabold uppercase leading-none">{title}</h2>
        <p className="text-sm text-muted-foreground">{intro}</p>
      </div>
      {children}
    </section>
  );
}

function Bullet({ icon: Icon, children }: { icon: typeof Check; children: ReactNode }) {
  return (
    <li className="flex gap-3 text-sm">
      <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
      <span>{children}</span>
    </li>
  );
}

/** Preço do plano da pelada (decisão do dono do app em 2026-11-28: por pelada, não por jogador). */
const PLAN_PRICE = "R$ 59,90";
const PLAN_SPLIT_PLAYERS = 15;
/** Vídeo manifesto (quadros renderizados das telas do app, 720 × 1280) e a capa dele. */
const MANIFESTO_VIDEO = "/apresentacao/manifesto.mp4";
const MANIFESTO_POSTER = "/apresentacao/manifesto-poster.jpg";
const WHATSAPP_MESSAGE = "Oi! Vi o Cancha Club e quero na minha pelada.";

/** Link do WhatsApp comercial (número em `NEXT_PUBLIC_WHATSAPP`, só dígitos com o 55); sem ele, o e-mail de contato. */
function getContactHref(contactEmail: string): string {
  const phone = (process.env.NEXT_PUBLIC_WHATSAPP ?? "").replace(/\D/g, "");
  if (phone) return `https://wa.me/${phone}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
  return `mailto:${contactEmail}`;
}

export function Landing({ contactEmail }: { contactEmail: string }) {
  const contactHref = getContactHref(contactEmail);

  return (
    <div className="min-h-dvh overflow-x-clip bg-background text-foreground">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b bg-background/90 px-4 py-3 backdrop-blur">
        <BrandLogo />
        <Button variant="outline" size="sm" asChild>
          <Link href="/entrar">Entrar</Link>
        </Button>
      </header>

      <main className="mx-auto flex max-w-xl flex-col gap-16 px-4 pb-16 pt-8">
        {/* Topo */}
        <section className="flex flex-col items-center gap-5 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">O fantasy da sua pelada</p>
          <h1 className="font-display text-5xl font-extrabold uppercase leading-[0.9]">
            Sua pelada vira <span className="text-primary">jogo</span>
          </h1>
          <p className="text-base text-muted-foreground">
            Depois do jogo, a galera dá nota para os colegas. As notas viram o OVR da carta de cada um, e toda rodada fecha com
            premiação, pacotes de skins e ranking.
          </p>
          {/* Vídeo manifesto (2026-11-29, aprovado pelo dono do app): o porquê do app, em 55 s. */}
          <PatchVideoButton
            src={MANIFESTO_VIDEO}
            poster={MANIFESTO_POSTER}
            title="Cancha Club em 1 minuto"
            description="Vídeo de apresentação do Cancha Club."
            className="group relative w-56 overflow-hidden rounded-2xl border bg-card shadow-lg"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- capa estática do vídeo, já no tamanho certo */}
            <img src={MANIFESTO_POSTER} alt="" width={720} height={1280} className="aspect-[9/16] w-full object-cover" />
            <span className="absolute inset-x-0 bottom-[14%] flex justify-center">
              <span className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform group-hover:scale-105">
                <Play className="ml-1 size-7 fill-current" />
              </span>
            </span>
            <span className="absolute bottom-2 right-2 rounded bg-black/70 px-2 py-0.5 text-xs">Assista · 55 s</span>
          </PatchVideoButton>
          <div className="grid w-full gap-3">
            <Button className="h-12 text-base" asChild>
              <a href="#plano">Quero na minha pelada</a>
            </Button>
            <Button variant="ghost" className="text-muted-foreground" asChild>
              <Link href="/entrar">Já jogo · Entrar</Link>
            </Button>
          </div>
        </section>

        {/* Como funciona */}
        <Section eyebrow="Toda semana" title="Como funciona" intro="Três passos depois de cada pelada:">
          <ol className="flex flex-col gap-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-4 rounded-xl border bg-card p-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 font-display text-xl font-extrabold text-primary">
                  {index + 1}
                </span>
                <div>
                  <h3 className="flex items-center gap-2 font-display text-lg font-bold uppercase">
                    <step.icon className="size-4 text-primary" />
                    {step.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        {/* 1. A carta do jogador */}
        <Section
          eyebrow="1 · Sua carta"
          title="Cada jogador tem a sua carta"
          intro="Uma carta só, sua, com o OVR que os colegas te deram. Ela acompanha você: jogou bem, o OVR sobe; jogou mal, cai."
        >
          <div className="grid grid-cols-[minmax(0,11rem)_minmax(0,1fr)] items-center gap-4">
            <CanchaCard player={EXAMPLE} className="w-full" photoSizes="176px" />
            <ul className="flex flex-col gap-3">
              <Bullet icon={Star}>O OVR é a média das notas das <strong>últimas 5 rodadas</strong>.</Bullet>
              <Bullet icon={Check}>3 estatísticas: <strong>Ataque, Criação e Defesa</strong> (o goleiro tem as dele).</Bullet>
              <Bullet icon={Trophy}>Patentes pelo OVR: Base, Profissional, Seleção e <strong>Lenda</strong>.</Bullet>
              <Bullet icon={Images}>Com a sua foto, recortada pelo app.</Bullet>
            </ul>
          </div>
        </Section>

        {/* 2. Cartas de prêmio */}
        <Section
          eyebrow="2 · Prêmios da rodada"
          title="Prêmio vira carta de colecionador"
          intro="Quem se destaca na rodada ganha uma carta de prêmio, com o desenho do prêmio e o seu desempenho daquele dia congelado. Ela nunca muda e vai para a sua Coleção."
        >
          <div className="grid grid-cols-3 gap-3">
            <ShowcaseCard award={{ kind: "craque", theme: "temporal" }} />
            <ShowcaseCard award={{ kind: "goleador", theme: "temporal" }} />
            <ShowcaseCard award={{ kind: "bola_murcha", theme: "temporal" }} />
          </div>
          <ul className="grid grid-cols-1 gap-2 rounded-xl border bg-card p-4">
            {AWARDS.map((award) => {
              const Icon = AWARD_ICONS[award.kind];
              return (
                <li key={award.kind} className="flex items-start gap-3 text-sm">
                  <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>
                    <span className="font-semibold">{award.name}</span>
                    <span className="text-muted-foreground"> · {award.rule}</span>
                  </span>
                </li>
              );
            })}
            <li className="mt-1 border-t pt-3 text-sm text-muted-foreground">
              No fim do mês ainda saem o <strong className="text-foreground">Time do Mês</strong> e o{" "}
              <strong className="text-foreground">Campeão do Mês</strong>, pelo ranking de pontos.
            </li>
          </ul>
          <ul className="flex flex-col gap-2">
            <Bullet icon={Images}>A revelação dos vencedores é uma noite de premiação animada, com palco, holofote e cortina.</Bullet>
            <Bullet icon={Share2}>Dá para compartilhar a carta nos stories do Instagram.</Bullet>
          </ul>
        </Section>

        {/* 3. Skins */}
        <Section
          eyebrow="3 · Skins"
          title="Personalize a sua carta"
          intro="Skins mudam o visual da sua carta de jogador em todo o app: ranking, sorteio, perfil. O OVR continua o mesmo; muda o estilo."
        >
          <div className="relative grid grid-cols-2 gap-6 py-4">
            <div className="flex flex-col items-center gap-2">
              <CanchaCard player={EXAMPLE} className="w-full" photoSizes="180px" />
              <span className="text-xs text-muted-foreground">Carta padrão</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <CanchaCard player={{ ...EXAMPLE, cardSkin: "marerei" }} className="w-full" photoSizes="180px" />
              <span className="text-xs text-muted-foreground">Com a skin Maré-Rei</span>
            </div>
            <span className="absolute left-1/2 top-[45%] z-20 flex size-9 -translate-x-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
              <ArrowRight className="size-5" />
            </span>
          </div>
          <div className="rounded-xl border bg-card p-4">
            <h3 className="font-display text-lg font-bold uppercase">Como ganhar skins</h3>
            <ul className="mt-2 flex flex-col gap-2">
              <Bullet icon={Trophy}>Jogou, ganhou: <strong>cada rodada dá um pacote</strong>. Quem joga melhor ganha pacote melhor.</Bullet>
              <Bullet icon={Star}>Cumprindo os objetivos do mês e ficando entre os primeiros do ranking.</Bullet>
              <Bullet icon={Coins}>Ou compre pacotes na Loja com <strong>CanchaCoins</strong>, a moeda que você ganha jogando.</Bullet>
            </ul>
            <div className="mt-4 grid grid-cols-4 items-end gap-2">
              <PackCover tier="D" month="2026-11" />
              <PackCover tier="C" month="2026-11" />
              <PackCover tier="B" month="2026-11" />
              <PackCover tier="A" month="2026-11" />
            </div>
          </div>
          <div>
            <h3 className="font-display text-lg font-bold uppercase">4 raridades</h3>
            <p className="text-sm text-muted-foreground">
              Quanto mais rara, mais detalhe. Todo mês tem um evento novo, com skins que só saem naquele mês.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-8">
              {RARITY_SKINS.map((item) => (
                <div key={item.skin} className="flex flex-col gap-2">
                  <ShowcaseCard skin={item.skin} />
                  <div>
                    <p className="text-sm font-semibold">
                      {item.name} <span className={item.color}>· {item.rarity}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Section>

        {/* 4. Objetivos do mês */}
        <Section
          eyebrow="4 · Objetivos do mês"
          title="Missões que valem pacote"
          intro="Todo mês, cada jogador escolhe 3 objetivos: um fácil, um médio e um difícil. Cumpriu, ganhou o pacote. Quanto mais difícil, melhor o pacote."
        >
          <ul className="flex flex-col gap-3">
            {GOALS.map((goal) => (
              <li key={goal.level} className="flex items-center gap-4 rounded-xl border bg-card p-4">
                <PackCover tier={goal.tier} month="2026-11" className="w-14" />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-lg font-bold uppercase">
                    {goal.level} <span className="text-sm font-semibold normal-case text-primary">· {goal.pack}</span>
                  </p>
                  <ul className="mt-1 flex flex-col gap-0.5">
                    {goal.examples.map((example) => (
                      <li key={example} className="text-sm text-muted-foreground">
                        {example}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted-foreground">O goleiro tem objetivos próprios, como ganhar Melhor Goleiro.</p>
        </Section>

        {/* 5. Mercado */}
        <Section
          eyebrow="5 · Mercado"
          title="Compre e venda skins"
          intro="Tirou uma skin repetida ou quer aquela lendária? No Mercado, jogadores de todas as peladas do Cancha Club anunciam e compram skins entre si, com CanchaCoins."
        >
          <ul className="flex flex-col gap-2">
            {LISTINGS.map((listing) => (
              <li key={listing.name} className="flex items-center gap-3 rounded-xl border bg-card p-3">
                <ShowcaseCard skin={listing.skin} className="w-12 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{listing.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {listing.rarity} · {listing.seller}
                  </p>
                </div>
                <span className="w-24 rounded-lg bg-amber-400/15 py-2 text-center text-sm font-semibold text-amber-300">
                  {listing.price} CC
                </span>
              </li>
            ))}
          </ul>
          <ul className="flex flex-col gap-2">
            <Bullet icon={Coins}>
              CanchaCoins vêm do jogo: <strong>notas recebidas, prêmios e gols</strong>. Não se compra com dinheiro.
            </Bullet>
            <Bullet icon={Store}>Precisa de moedas agora? A venda rápida troca a skin por CanchaCoins na hora.</Bullet>
          </ul>
        </Section>

        {/* 5. Ranking */}
        <Section
          eyebrow="6 · Competição"
          title="Ranking, artilharia e comunidade"
          intro="Cada rodada vale pontos: a sua nota, os prêmios e os gols confirmados pelos colegas."
        >
          <ul className="flex flex-col gap-2">
            <Bullet icon={Trophy}>Ranking do mês e de todos os tempos. Quem fecha o mês em 1º ganha a carta de Campeão do Mês.</Bullet>
            <Bullet icon={Star}>Artilharia da pelada, com doblete, hat-trick e poker no perfil de cada um.</Bullet>
            <Bullet icon={Users}>Comunidade: veja o ranking e as conquistas das outras peladas do Cancha Club.</Bullet>
          </ul>
        </Section>

        {/* 7. Novidades: o vídeo do último patch notes (pedido do dono do app em 2026-12-04); troca sozinho a cada mês. */}
        <Section
          eyebrow="7 · Sempre tem novidade"
          title="Todo mês, coisa nova"
          intro="Evento novo, skins novas e funções novas. Veja o que chegou neste mês."
        >
          <PatchVideoButton
            src={LATEST_PATCH_NOTES.video.src}
            poster={LATEST_PATCH_NOTES.video.poster}
            title={LATEST_PATCH_NOTES.title}
            className="group flex w-full items-center gap-4 overflow-hidden rounded-xl border bg-card p-3 text-left transition-colors hover:bg-card/70"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- capa estática do vídeo, já no tamanho certo */}
            <img src={LATEST_PATCH_NOTES.video.poster} alt="" width={540} height={960} className="h-32 w-[4.5rem] shrink-0 rounded-md object-cover" />
            <span className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="font-display text-xl leading-tight font-bold uppercase">{LATEST_PATCH_NOTES.title}</span>
              <span className="text-sm text-muted-foreground">{LATEST_PATCH_NOTES.event} · {LATEST_PATCH_NOTES.video.duration}</span>
              <span className="flex flex-wrap gap-1.5">
                {LATEST_PATCH_NOTES.highlights.map((item) => (
                  <span key={item} className="rounded-full border px-2.5 py-1 text-xs">{item}</span>
                ))}
              </span>
            </span>
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Play className="ml-0.5 size-5 fill-current" />
            </span>
          </PatchVideoButton>
        </Section>

        {/* Preço */}
        <section id="plano" className="flex scroll-mt-20 flex-col gap-4 rounded-2xl border-2 border-primary/60 bg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Plano da pelada</p>
          <div>
            <p className="font-display text-5xl font-extrabold">
              {PLAN_PRICE}<span className="text-xl font-bold text-muted-foreground">/mês</span>
            </p>
            <p className="text-sm text-muted-foreground">por pelada, não por jogador</p>
          </div>
          <div className="rounded-xl bg-primary/10 p-4 text-sm">
            O organizador assina e cria o acesso de todo mundo. Dividido entre {PLAN_SPLIT_PLAYERS} jogadores, dá{" "}
            <strong className="text-primary">uns R$ 4 por mês para cada</strong>.
          </div>
          <ul className="flex flex-col gap-2 text-sm">
            {INCLUDED.map((item) => (
              <li key={item} className="flex gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                {item}
              </li>
            ))}
          </ul>
          <Button className="h-12 text-base" asChild>
            <a href={contactHref} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="size-5" />
              Fale com a gente no WhatsApp
            </a>
          </Button>
          <p className="text-center text-xs text-muted-foreground">A gente monta a sua pelada e manda o acesso do organizador.</p>
        </section>
      </main>

      <footer className="border-t px-4 py-6 text-center text-xs text-muted-foreground">
        <p>
          Cancha Club ·{" "}
          <a href={`mailto:${contactEmail}`} className="underline-offset-4 hover:underline">
            {contactEmail}
          </a>
        </p>
        <p className="mt-2 flex justify-center gap-4">
          <Link href="/termos" className="underline-offset-4 hover:underline">
            Termos de Uso
          </Link>
          <Link href="/privacidade" className="underline-offset-4 hover:underline">
            Privacidade
          </Link>
        </p>
      </footer>
    </div>
  );
}
