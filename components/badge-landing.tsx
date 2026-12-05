"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Largura da insígnia grande, em px: o tamanho em que o ícone e a rodada ficam legíveis (o layout de dentro é travado). */
const BIG_WIDTH = 150;
const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const EASE_IN_OUT = "cubic-bezier(0.77, 0, 0.175, 1)";
/** Duração total: entra (0,35 s), fica parada para ler (0,75 s) e voa até o lugar (0,55 s). */
export const BADGE_LANDING_DURATION = 1.65;

/**
 * A insígnia entra grande no meio da tela, legível, e depois pousa no lugar dela acima da carta (pedido do dono em
 * 2026-12-05: "as informações da insígnia ficam muito pequenas"). Mede o lugar final na hora de começar (a carta já
 * terminou de entrar) e anima só `transform` e `opacity`. Com movimento reduzido, a insígnia já aparece no lugar.
 */
export function BadgeLanding({ delay, children }: { delay: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    element.style.opacity = "0";
    let animation: Animation | undefined;
    const timer = setTimeout(() => {
      const rect = element.getBoundingClientRect();
      if (rect.width === 0) {
        element.style.opacity = "";
        return;
      }
      const scale = BIG_WIDTH / rect.width;
      const dx = window.innerWidth / 2 - (rect.left + rect.width / 2);
      const dy = window.innerHeight * 0.42 - (rect.top + rect.height / 2);
      const big = `translate(${dx}px, ${dy}px) scale(${scale})`;
      element.style.opacity = "";
      animation = element.animate(
        [
          { transform: `translate(${dx}px, ${dy}px) scale(${scale * 0.85})`, opacity: 0, easing: EASE_OUT },
          { transform: big, opacity: 1, offset: 0.21 },
          { transform: big, opacity: 1, offset: 0.67, easing: EASE_IN_OUT },
          { transform: "none", opacity: 1 },
        ],
        { duration: BADGE_LANDING_DURATION * 1000, fill: "backwards" },
      );
    }, delay * 1000);
    return () => {
      clearTimeout(timer);
      animation?.cancel();
      element.style.opacity = "";
    };
  }, [delay]);

  return (
    <div ref={ref} className="relative z-10 w-full will-change-transform">
      {children}
    </div>
  );
}
