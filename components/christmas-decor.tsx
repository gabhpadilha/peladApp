"use client";

import { useEffect, useId, useRef, useSyncExternalStore } from "react";
import { isChristmasSeason } from "@/lib/christmas";
import { cn } from "@/lib/utils";

/*
 * Enfeites de Natal (aprovados pelo dono do app em 2026-12-01): pisca-pisca realista pendurado embaixo do cabeçalho e em cima da
 * barra de baixo, neve caindo por trás do conteúdo e um pouco de neve no canto da logo. Minimalistas de propósito.
 * A data é lida no aparelho (horário de Brasília): o servidor não renderiza nada e os enfeites aparecem depois de carregar,
 * então a página cacheada não depende do dia. Sem `filter` nem `mix-blend-mode` (iPhone): brilho e vidro são degradês.
 */

const todayFormatter = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" });

function subscribeNothing() {
  return () => {};
}

function useIsChristmasSeason(): boolean {
  return useSyncExternalStore(
    subscribeNothing,
    () => isChristmasSeason(todayFormatter.format(new Date())),
    () => false,
  );
}

/** O multicolorido clássico: vermelho, verde, dourado, azul e branco-quente. */
const BULBS = [
  { glass: "#ff3b3b", deep: "#8a0d10", glow: "rgb(255 70 60 / 0.55)" },
  { glass: "#4be37a", deep: "#0c5a26", glow: "rgb(80 230 120 / 0.5)" },
  { glass: "#ffc94a", deep: "#8a5a06", glow: "rgb(255 200 80 / 0.55)" },
  { glass: "#4fa8ff", deep: "#0b3d7a", glow: "rgb(80 160 255 / 0.5)" },
  { glass: "#fff3d6", deep: "#a88d5c", glow: "rgb(255 240 200 / 0.5)" },
] as const;

/** Inclinação de cada lâmpada, para não parecerem enfileiradas à régua. */
const TILTS = [-8, 5, -3, 9, -6, 2] as const;

/** Lâmpada de vidro em gota com soquete verde (o soquete em cima, preso ao fio). */
function Bulb({ colorIndex }: { colorIndex: number }) {
  const bulb = BULBS[colorIndex % BULBS.length];
  // O id do React traz caracteres que quebram o `url(#...)`.
  const id = `xmas-bulb-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg viewBox="0 0 10 20" className="relative h-[17px] w-[8.5px] overflow-visible">
      <defs>
        <radialGradient id={`${id}-glass`} cx="38%" cy="55%" r="70%">
          <stop offset="0%" stopColor="white" stopOpacity="0.95" />
          <stop offset="28%" stopColor={bulb.glass} />
          <stop offset="100%" stopColor={bulb.deep} />
        </radialGradient>
        <linearGradient id={`${id}-socket`} x1="0" x2="1">
          <stop offset="0%" stopColor="#0d2413" />
          <stop offset="45%" stopColor="#2f5a36" />
          <stop offset="100%" stopColor="#0a1c0f" />
        </linearGradient>
      </defs>
      <rect x="2.6" y="0" width="4.8" height="6" rx="1" fill={`url(#${id}-socket)`} />
      <path d="M2.6 2h4.8M2.6 4h4.8" stroke="rgb(0 0 0 / 0.45)" strokeWidth="0.5" />
      <path d="M2.4 6 Q0.2 9.5 1.2 14 Q2.4 19.4 5 19.6 Q7.6 19.4 8.8 14 Q9.8 9.5 7.6 6 Z" fill={`url(#${id}-glass)`} />
      <path d="M3.2 8 Q2.2 11 3 14" fill="none" stroke="white" strokeOpacity="0.7" strokeWidth="0.8" strokeLinecap="round" />
    </svg>
  );
}

type ChristmasLightsProps = {
  /** `header`: 8 lâmpadas embaixo do cabeçalho. `bottom`: em cima da barra de baixo, nos vãos entre os 5 ícones. */
  placement: "header" | "bottom";
  className?: string;
};

/**
 * Fio de pisca-pisca: o fio verde-escuro trançado cai em curvas entre os pregos e cada lâmpada pende do ponto mais baixo,
 * com um halo que acende e apaga no seu próprio ritmo.
 */
export function ChristmasLights({ placement, className }: ChristmasLightsProps) {
  const isSeason = useIsChristmasSeason();
  if (!isSeason) return null;

  const isBottom = placement === "bottom";
  const count = isBottom ? 5 : 8;
  // Altura da curva do fio, em px: menor na barra de baixo, para as lâmpadas não chegarem aos ícones.
  const sag = isBottom ? 4 : 7;
  const segment = 100 / count;
  // Na barra de baixo os pregos ficam em cima dos ícones e as lâmpadas pendem nos vãos entre eles.
  const shift = isBottom ? -segment / 2 : 0;
  const pieces = isBottom ? count + 1 : count;
  const wire = Array.from({ length: pieces }, (_, index) => {
    const start = shift + index * segment;
    return `M${start},0 Q${start + segment / 2},20 ${start + segment},0`;
  }).join(" ");
  const bulbPositions = Array.from({ length: pieces }, (_, index) => shift + index * segment + segment / 2).filter(
    (left) => left > 1 && left < 99,
  );

  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-x-0 z-10 h-10 overflow-hidden", className)}>
      <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="absolute inset-x-0 top-0 w-full overflow-visible" style={{ height: sag }}>
        <path d={wire} fill="none" stroke="#132a17" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
        <path d={wire} fill="none" stroke="#2c4d31" strokeWidth="0.8" strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
      </svg>
      {bulbPositions.map((left, index) => {
        const bulb = BULBS[index % BULBS.length];
        return (
          <span
            key={left}
            className="absolute flex origin-top justify-center"
            style={{ left: `${left}%`, top: sag - 1.5, transform: `translateX(-50%) rotate(${TILTS[index % TILTS.length]}deg)` }}
          >
            <span
              className="absolute -top-[3px] left-1/2 size-7 -translate-x-1/2 animate-[xmas-glow_3s_ease-in-out_infinite] rounded-full motion-reduce:animate-none motion-reduce:opacity-80"
              style={{
                background: `radial-gradient(circle at 50% 55%, ${bulb.glow}, transparent 62%)`,
                animationDuration: `${2.2 + (index % 4) * 0.6}s`,
                animationDelay: `-${(index * 0.53) % 2.4}s`,
              }}
            />
            <Bulb colorIndex={index} />
          </span>
        );
      })}
    </div>
  );
}

const FLAKE_COUNT = 32;

/** Cada floco: posição, tamanho, opacidade, ritmo e deriva fixos (os mesmos da versão em CSS). */
const FLAKES = Array.from({ length: FLAKE_COUNT }, (_, index) => ({
  left: ((index * 37) % 100) / 100,
  radius: (2 + (index % 3) * 1.2) / 2,
  opacity: 0.35 + (index % 4) * 0.15,
  duration: 9 + (index % 5) * 2,
  delay: (index * 1.3) % 14,
  drift: (index % 2 ? 1 : -1) * 18,
}));

/**
 * Desenha a neve num `<canvas>` só. Antes eram 32 `<span>` animados com `transform`: cada floco virava uma camada da GPU atrás
 * do conteúdo, o Chrome do Android promovia quase todo cartão por cima deles e, na Loja (página longa, muitas capas), a memória
 * de vídeo acabava e a tela aparecia rasgada (2026-12-03). Pausa com a aba escondida.
 */
function SnowCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let width = 0;
    let height = 0;
    function handleResize() {
      if (!canvas || !context) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    handleResize();
    window.addEventListener("resize", handleResize);

    let frame = 0;
    function draw(now: number) {
      if (!context) return;
      context.clearRect(0, 0, width, height);
      context.fillStyle = "#fff";
      const seconds = now / 1000;
      for (const flake of FLAKES) {
        const progress = ((seconds + flake.delay) % flake.duration) / flake.duration;
        const x = flake.left * width + flake.drift * progress;
        const y = -16 + height * (-0.1 + 1.2 * progress);
        context.globalAlpha = flake.opacity;
        context.beginPath();
        context.arc(x + flake.radius, y + flake.radius, flake.radius, 0, Math.PI * 2);
        context.fill();
      }
      frame = requestAnimationFrame(draw);
    }
    function handleVisibility() {
      cancelAnimationFrame(frame);
      if (document.visibilityState === "visible") frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 -z-10 size-full motion-reduce:hidden" />;
}

/**
 * Neve caindo devagar por trás de todo o conteúdo (`-z-10`): os cartões a escondem, então ela só aparece nas laterais e nos vãos.
 * Com "reduzir movimento" ligado no celular, não aparece.
 */
export function ChristmasSnowfall() {
  const isSeason = useIsChristmasSeason();
  if (!isSeason) return null;
  return <SnowCanvas />;
}

/** Um pouco de neve no canto de cima, à direita, da marca do cabeçalho. */
export function ChristmasLogoSnow({ className }: { className?: string }) {
  const isSeason = useIsChristmasSeason();
  if (!isSeason) return null;
  return (
    <svg aria-hidden viewBox="0 0 12 7" className={cn("pointer-events-none absolute w-[11px]", className)}>
      <path
        d="M0.6 5.4 Q0.4 2.6 3 2.4 Q4 0.4 6.6 1 Q9.6 0.6 10.8 3 Q11.8 4.6 10.6 5.6 Q10.2 6.8 9.4 5.8 Q6 6.4 3.4 5.8 Q1 6.4 0.6 5.4 Z"
        fill="#f4f7f5"
      />
      <path d="M3 3 Q5 1.6 7.4 2" fill="none" stroke="white" strokeWidth="0.6" strokeLinecap="round" />
    </svg>
  );
}
