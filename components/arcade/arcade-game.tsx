"use client";

import { lazy, Suspense, useCallback, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { ACESFilmicToneMapping, PCFShadowMap } from "three";
import { AdaptiveQuality } from "./adaptive-quality";
import { ArcadeHud } from "./arcade-hud";
import { ArcadeScene } from "./arcade-scene";
import type { ArcadeWorld } from "./engine/arcade-world";
import { createNightFog } from "./scene/stadium";
import { PostEffects } from "./scene/post-effects";
import { useGameStore, type QualityLevel } from "./store/game-store";

const TuningPanel = lazy(() => import("./tuning-panel"));
const QUALITIES: readonly string[] = ["low", "medium", "high"] satisfies QualityLevel[];

declare global {
  interface Window {
    /** Só com `?debug=1`: os testes automáticos chutam e medem por aqui. */
    arcadeWorld?: ArcadeWorld | null;
  }
}

/** Escolha inicial: celular começa no médio e computador no alto; `?q=low|medium|high` fixa. */
function readOptions(): { isDebug: boolean; quality: QualityLevel; isFixed: boolean } {
  const params = new URLSearchParams(window.location.search);
  const asked = params.get("q") ?? "";
  const isTouch = window.matchMedia("(pointer: coarse)").matches;
  const isWeak = (navigator.hardwareConcurrency ?? 8) <= 4;
  const isFixed = QUALITIES.includes(asked);
  const automatic: QualityLevel = isTouch ? (isWeak ? "low" : "medium") : "high";
  return { isDebug: params.get("debug") === "1", quality: isFixed ? (asked as QualityLevel) : automatic, isFixed };
}

/** Minigame de pênalti e falta, em tela cheia. Só roda no navegador (carregue com `ssr: false`). */
export default function ArcadeGame() {
  const [options] = useState(() => {
    const read = readOptions();
    useGameStore.setState({ quality: read.quality, isQualityAuto: !read.isFixed });
    return read;
  });
  const quality = useGameStore((state) => state.quality);
  const isReady = useGameStore((state) => state.isReady);
  const [fog] = useState(createNightFog);
  const worldRef = useRef<ArcadeWorld | null>(null);

  const handleWorld = useCallback(
    (world: ArcadeWorld | null) => {
      worldRef.current = world;
      if (options.isDebug) window.arcadeWorld = world;
    },
    [options.isDebug],
  );
  const powerRef = useCallback((element: HTMLDivElement | null) => {
    if (worldRef.current) worldRef.current.hud.power = element;
  }, []);
  const accuracyRef = useCallback((element: HTMLDivElement | null) => {
    if (worldRef.current) worldRef.current.hud.accuracy = element;
  }, []);
  const zoneRef = useCallback((element: HTMLDivElement | null) => {
    if (worldRef.current) worldRef.current.hud.zone = element;
  }, []);

  return (
    <div className="fixed inset-0 z-50 touch-none overflow-hidden overscroll-none bg-[#070b12]">
      <Canvas
        className="touch-none"
        shadows={{ type: PCFShadowMap }}
        dpr={quality === "high" ? [1, 2] : quality === "medium" ? [1, 1.5] : 1}
        gl={{ antialias: quality === "low", powerPreference: "high-performance", toneMapping: ACESFilmicToneMapping }}
        camera={{ fov: 50, near: 0.1, far: 320, position: [0, 2.4, 18] }}
        scene={{ fog }}
      >
        <Suspense fallback={null}>
          <ArcadeScene onWorld={handleWorld} />
          <PostEffects />
          <AdaptiveQuality />
        </Suspense>
      </Canvas>
      {!isReady && (
        <p className="pointer-events-none absolute inset-0 grid place-items-center font-display text-2xl font-bold text-white">
          Acendendo os refletores…
        </p>
      )}
      <ArcadeHud powerRef={powerRef} accuracyRef={accuracyRef} zoneRef={zoneRef} />
      {options.isDebug && (
        <Suspense fallback={null}>
          <TuningPanel />
        </Suspense>
      )}
    </div>
  );
}
