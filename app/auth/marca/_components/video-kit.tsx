"use client";

import { createContext, useContext, useLayoutEffect, useRef, type ReactNode } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { cn } from "@/lib/utils";
import { TONE_VARS, type SlideTone } from "./slide-kit";

/**
 * Kit dos vídeos (patch notes do mês, reels): um palco de 1080 × 1920 com cenas numa linha do tempo.
 * Toda animação é da Web Animations API (`element.animate`) com atraso absoluto a partir do começo do vídeo, então o
 * exportador (`scripts/marca/render-video.mjs`) pausa tudo e põe cada quadro no tempo exato (`currentTime`): sai liso,
 * sem depender da velocidade da máquina (gravar a tela em tempo real saiu travado no vídeo de novembro).
 * No navegador, o vídeo toca sozinho ao abrir a página. Tempos em segundos.
 */

const SceneStartContext = createContext(0);

const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
const SCENE_FADE = 0.35;

function useTimelineAnimation(
  keyframes: Keyframe[],
  options: { at: number; dur: number; easing?: string; iterations?: number; absolute?: boolean },
) {
  const ref = useRef<HTMLDivElement>(null);
  const sceneStart = useContext(SceneStartContext);
  const start = options.absolute ? options.at : sceneStart + options.at;
  const signature = JSON.stringify([keyframes, start, options.dur, options.easing, options.iterations]);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const animation = element.animate(keyframes, {
      delay: start * 1000,
      duration: options.dur * 1000,
      easing: options.easing ?? EASE_OUT,
      iterations: options.iterations ?? 1,
      fill: "both",
    });
    return () => animation.cancel();
    // `signature` resume as entradas (keyframes é um array novo a cada render).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);
  return ref;
}

/** O palco do vídeo, no tamanho real do story (1080 × 1920). O exportador fotografa `[data-video-stage]`. */
export function VideoStage({ tone = "marca", duration, background, children }: { tone?: SlideTone; duration: number; background?: ReactNode; children: ReactNode }) {
  return (
    <div
      data-video-stage
      data-duration={duration}
      className={cn("relative isolate h-[1920px] w-[1080px] shrink-0 overflow-hidden bg-[#0b130f] font-sans text-[#f2f6f3]", TONE_VARS[tone])}
    >
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_46%_at_50%_52%,var(--slide-glow),rgba(11,19,15,0)_100%)]" />
      {background}
      {children}
    </div>
  );
}

/**
 * Uma cena: aparece em `at` e some em `at + dur` (com um fade curto). Os filhos contam o tempo a partir do começo da cena.
 * Ocupa a área segura do story (220 px livres em cima e 280 embaixo, que o Instagram cobre) com o logo no topo.
 */
export function Scene({ at, dur, hideLogo = false, align = "start", children }: { at: number; dur: number; hideLogo?: boolean; align?: "start" | "center"; children: ReactNode }) {
  const fade = SCENE_FADE / dur;
  const ref = useTimelineAnimation(
    [{ opacity: 0 }, { opacity: 1, offset: fade }, { opacity: 1, offset: 1 - fade }, { opacity: 0 }],
    { at, dur, easing: "linear", absolute: true },
  );
  return (
    <SceneStartContext.Provider value={at}>
      <div ref={ref} className="absolute inset-0 opacity-0">
        {hideLogo ? null : (
          <div className="absolute inset-x-0 top-[230px] flex justify-center">
            <BrandLogo markClassName="h-[66px]" textClassName="text-[48px] tracking-[0.01em]" className="gap-[22px]" />
          </div>
        )}
        <div className={cn("absolute inset-x-[60px] top-[360px] bottom-[300px] flex flex-col items-center text-center", align === "center" ? "justify-center-safe" : "justify-start")}>
          {children}
        </div>
      </div>
    </SceneStartContext.Provider>
  );
}

/**
 * Um plano de trailer: como a `Scene`, mas sem o logo nem a área de texto (os filhos se posicionam no palco inteiro) e com
 * corte seco (`fadeIn`/`fadeOut` curtos). Os filhos contam o tempo a partir do começo do plano.
 */
export function Shot({ at, dur, fadeIn = 0.06, fadeOut = 0.06, className, children }: { at: number; dur: number; fadeIn?: number; fadeOut?: number; className?: string; children: ReactNode }) {
  const ref = useTimelineAnimation(
    [{ opacity: 0 }, { opacity: 1, offset: fadeIn / dur }, { opacity: 1, offset: 1 - fadeOut / dur }, { opacity: 0 }],
    { at, dur, easing: "linear", absolute: true },
  );
  return (
    <SceneStartContext.Provider value={at}>
      <div ref={ref} className={cn("absolute inset-0 opacity-0", className)}>
        {children}
      </div>
    </SceneStartContext.Provider>
  );
}

type RevealFrom = "up" | "fade" | "pop" | "left" | "right";

const REVEAL_KEYFRAMES: Record<RevealFrom, Keyframe[]> = {
  up: [{ opacity: 0, transform: "translateY(48px)" }, { opacity: 1, transform: "none" }],
  fade: [{ opacity: 0 }, { opacity: 1 }],
  pop: [{ opacity: 0, transform: "scale(0.6)" }, { opacity: 1, transform: "scale(1.08)", offset: 0.65 }, { opacity: 1, transform: "none" }],
  left: [{ opacity: 0, transform: "translateX(-80px)" }, { opacity: 1, transform: "none" }],
  right: [{ opacity: 0, transform: "translateX(80px)" }, { opacity: 1, transform: "none" }],
};

/** Entra em `at` segundos depois do começo da cena e fica. */
export function Reveal({ at, dur = 0.6, from = "up", className, children }: { at: number; dur?: number; from?: RevealFrom; className?: string; children: ReactNode }) {
  const ref = useTimelineAnimation(REVEAL_KEYFRAMES[from], { at, dur });
  return (
    <div ref={ref} className={cn("opacity-0", className)}>
      {children}
    </div>
  );
}

/** Some em `at` (para trocar um número por outro no mesmo lugar). */
export function Hide({ at, dur = 0.3, className, children }: { at: number; dur?: number; className?: string; children: ReactNode }) {
  const ref = useTimelineAnimation([{ opacity: 1 }, { opacity: 0 }], { at, dur });
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/** Animação livre (barra enchendo, brilho pulsando): `keyframes` da Web Animations API a partir de `at`. */
export function Tween({
  at,
  dur,
  keyframes,
  easing,
  iterations,
  className,
  children,
}: {
  at: number;
  dur: number;
  keyframes: Keyframe[];
  easing?: string;
  iterations?: number;
  className?: string;
  children?: ReactNode;
}) {
  const ref = useTimelineAnimation(keyframes, { at, dur, easing, iterations });
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * Uma tela do app em tamanho de celular, ampliada para o vídeo (`zoom`, que mantém o texto nítido; `transform: scale` borraria).
 * `width` é a largura no celular, em px.
 */
export function PhoneScale({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("w-[372px] text-left [zoom:2.45]", className)}>{children}</div>;
}

/**
 * Um item de cada vez no mesmo lugar (frases que se trocam, número que sobe): cada um entra no seu `at` e sai quando entra o
 * próximo. Ficam empilhados na mesma célula da grade, então o bloco tem a altura do maior.
 */
export function Sequence({ items, from = "fade", className }: { items: readonly { at: number; content: ReactNode }[]; from?: RevealFrom; className?: string }) {
  return (
    <div className={cn("grid", className)}>
      {items.map((item, index) => {
        const next = items[index + 1];
        return (
          <Reveal key={index} at={item.at} dur={0.35} from={from} className="[grid-area:1/1]">
            {next ? <Hide at={next.at - 0.1} dur={0.2}>{item.content}</Hide> : item.content}
          </Reveal>
        );
      })}
    </div>
  );
}
