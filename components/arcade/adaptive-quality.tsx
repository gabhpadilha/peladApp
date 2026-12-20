"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGameStore, type QualityLevel } from "./store/game-store";

const WINDOW_SECONDS = 2.5;
const LOWER: Record<QualityLevel, QualityLevel | null> = { high: "medium", medium: "low", low: null };

/**
 * Mede os quadros por segundo e desce a qualidade quando o aparelho não acompanha: primeiro saem os efeitos e as
 * sombras, nunca a física. Só desce (subir e descer toda hora pisca a tela).
 */
export function AdaptiveQuality() {
  const sample = useRef({ time: 0, frames: 0, warmup: 2 });

  useFrame((_, delta) => {
    const current = sample.current;
    if (delta > 0.25) return; // voltou de outra aba
    if (current.warmup > 0) {
      current.warmup -= delta;
      return;
    }
    current.time += delta;
    current.frames++;
    if (current.time < WINDOW_SECONDS) return;
    const fps = current.frames / current.time;
    current.time = 0;
    current.frames = 0;
    const { quality, isQualityAuto, set } = useGameStore.getState();
    const next = LOWER[quality];
    if (!isQualityAuto || !next || fps >= (quality === "high" ? 50 : 40)) return;
    current.warmup = 1.5;
    set({ quality: next });
  });

  return null;
}
