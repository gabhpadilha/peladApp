"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { Badge } from "@/components/badge";
import { UniformCard } from "@/components/card-grid";
import { PlayerCard } from "@/components/player-card";
import { Button } from "@/components/ui/button";
import { BADGE_ASPECT } from "@/lib/badge-themes";
import { AWARD_LABELS, formatAwardResult, type Award } from "@/types/award";

type RevealStarProps = {
  award: Award;
  /** Segundos de espera antes de tocar (quando o primeiro prêmio abre por baixo da cortina). */
  delay?: number;
  nextLabel: string;
  onNext: () => void;
};

/** Quando cada parte entra, em segundos depois do começo do vídeo (3 s de vídeo; a carta sobe aos 2,1 s). */
const TIMES = { card: 2.1, title: 2.9, slot: 3.3, set: 3.9, glint: 4.25, result: 4.8, button: 5.1 } as const;

/**
 * Um prêmio por vez no pedestal sob o holofote (2026-12-05, no lugar do palco de 9 pedestais): a carta é o escudo do
 * jogador e a insígnia é a estrela do título. A carta sobe, o título é anunciado em letra grande (é aqui que se lê o
 * prêmio, não dentro da insígnia) e a insígnia é cravada acima da carta, maior que no arco (destaque do momento; pedido do dono em 2026-12-05), sem nunca passar por
 * cima dela. Só a insígnia deste prêmio aparece no arco. Vídeo: `public/revelacao/melhor-jogador.*` (o Melhor Jogador
 * ganha cena própria depois). O pai troca a `key` a cada prêmio, para a sequência recomeçar.
 */
export function RevealStar({ award, delay = 0, nextLabel, onNext }: RevealStarProps) {
  const title = AWARD_LABELS[award.kind].title;
  const videoRef = useRef<HTMLVideoElement>(null);
  const at = (time: number) => ({ animationDelay: `${delay + time}s` }) satisfies CSSProperties;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.pause();
      return;
    }
    const timer = setTimeout(() => video.play().catch(() => undefined), delay * 1000);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <section
      aria-live="polite"
      aria-label={`${title}, rodada ${award.round}: ${award.card.nickname}`}
      className="absolute inset-0 flex flex-col items-center px-6 pt-20 pb-[max(2rem,env(safe-area-inset-bottom))]"
    >
      <video
        ref={videoRef}
        aria-hidden
        muted
        playsInline
        preload="auto"
        poster="/revelacao/melhor-jogador-poster.jpg"
        className="pointer-events-none absolute inset-0 size-full object-cover motion-reduce:hidden"
      >
        <source src="/revelacao/melhor-jogador.webm" type="video/webm" />
        <source src="/revelacao/melhor-jogador.mp4" type="video/mp4" />
      </video>
      <div
        aria-hidden
        className="absolute inset-0 hidden bg-cover bg-center motion-reduce:block"
        style={{ backgroundImage: "url(/revelacao/melhor-jogador-poster.jpg)" }}
      />
      <div aria-hidden className="absolute inset-x-0 top-0 h-56 bg-linear-to-b from-black/85 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-64 bg-linear-to-t from-black/90 to-transparent" />

      {/* O anúncio do título. */}
      <div style={at(TIMES.title)} className="relative flex animate-[reveal-in_0.5s_ease-out_both] flex-col items-center gap-1 text-center">
        <span className="text-xs font-semibold tracking-[0.3em] text-[#e9c46a] uppercase">Novo título</span>
        <span className="font-display text-5xl leading-none font-extrabold text-balance uppercase">{title}</span>
        <span className="font-display text-xl font-bold tracking-[0.2em] text-white/80 uppercase">Rodada {award.round}</span>
      </div>

      <div className="relative flex w-full flex-1 items-center justify-center">
        <div style={at(TIMES.card)} className="spot-card w-56 motion-reduce:opacity-100">
          {/* A estrela da revelação: maior e mais perto da carta que no arco (aqui é o destaque do momento, não o desenho da carta). */}
          <div className="flex w-full flex-col items-center gap-[5%]">
            <span className="relative block w-[30%]">
              {/* O lugar vazio, contornado em ouro, que some quando a estrela assenta. */}
              <span
                aria-hidden
                style={{ ...at(TIMES.slot), aspectRatio: BADGE_ASPECT }}
                className="absolute inset-x-0 top-0 animate-[star-slot_1.1s_ease-out_both] motion-reduce:hidden rounded-[22%_22%_45%_45%/18%_18%_32%_32%] border border-dashed border-[#e9c46a]/80 bg-[#e9c46a]/8"
              />
              <span
                aria-hidden
                style={at(TIMES.glint)}
                className="absolute top-1/2 left-1/2 size-[220%] -translate-1/2 animate-[star-glint_0.9s_ease-out_both] rounded-full motion-reduce:hidden bg-[radial-gradient(circle,rgba(255,226,150,0.8)_0%,rgba(255,200,90,0.25)_35%,transparent_65%)]"
              />
              <span
                aria-hidden
                style={at(TIMES.set - 0.15)}
                className="absolute bottom-1/2 left-1/2 h-[160%] w-px origin-bottom animate-[star-ray_0.7s_ease-out_both] motion-reduce:hidden bg-linear-to-t from-[#ffe3a1] to-transparent"
              />
              <span style={at(TIMES.set)} className="relative block animate-[star-set_0.55s_cubic-bezier(0.23,1,0.32,1)_both]">
                <Badge kind={award.kind} theme={award.theme} round={award.round} date={award.date} isLayered className="w-full" />
              </span>
            </span>
            <div className="w-full">
              <UniformCard player={award.card}>
                <PlayerCard player={award.card} size="fill" />
              </UniformCard>
            </div>
          </div>
        </div>
      </div>

      <p style={at(TIMES.result)} className="relative mt-2 animate-[reveal-fade_0.4s_ease-out_both] text-sm text-white/80 tabular-nums">
        {award.card.nickname} · {formatAwardResult(award)}
      </p>

      <Button
        size="lg"
        style={at(TIMES.button)}
        className="relative mt-5 h-11 w-full max-w-sm animate-[reveal-fade_0.4s_ease-out_both] text-base"
        onClick={onNext}
      >
        {nextLabel}
      </Button>
    </section>
  );
}
