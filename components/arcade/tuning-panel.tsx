"use client";

import { Leva, useControls } from "leva";
import { tuning, useGameStore, type Tuning } from "./store/game-store";

type NumericKey = keyof Tuning;

const RANGES: Record<NumericKey, [min: number, max: number, step: number]> = {
  netStiffness: [0.1, 1, 0.01],
  netShearStiffness: [0, 0.4, 0.01],
  netDamping: [0.95, 0.999, 0.001],
  netSlack: [0, 0.08, 0.005],
  netImpactRadius: [1.2, 4, 0.1],
  netDepthBounce: [0, 0.5, 0.01],
  netSubsteps: [4, 10, 1],
  ballDrag: [0, 2, 0.05],
  magnusStrength: [0, 2.5, 0.05],
  bloomIntensity: [0, 2, 0.05],
  cameraShake: [0, 2, 0.05],
};

const control = (key: NumericKey) => ({
  value: tuning[key],
  min: RANGES[key][0],
  max: RANGES[key][1],
  step: RANGES[key][2],
  onChange: (value: number) => {
    tuning[key] = value;
    window.dispatchEvent(new Event("arcade-tuning"));
  },
});

/** Painel de ajuste fino. Só carrega com `?debug=1`; os valores valem na hora (a folga da rede, na próxima cobrança). */
export default function TuningPanel() {
  useControls("Rede", () => ({
    netStiffness: control("netStiffness"),
    netShearStiffness: control("netShearStiffness"),
    netDamping: control("netDamping"),
    netSlack: control("netSlack"),
    netImpactRadius: control("netImpactRadius"),
    netDepthBounce: control("netDepthBounce"),
    netSubsteps: control("netSubsteps"),
  }));
  useControls("Bola", () => ({ ballDrag: control("ballDrag"), magnusStrength: control("magnusStrength") }));
  useControls("Imagem", () => ({
    bloomIntensity: control("bloomIntensity"),
    cameraShake: control("cameraShake"),
    showKicker: {
      value: useGameStore.getState().hasKicker,
      onChange: (hasKicker: boolean) => useGameStore.getState().set({ hasKicker }),
    },
    quality: {
      value: useGameStore.getState().quality,
      options: ["low", "medium", "high"] as const,
      onChange: (quality: "low" | "medium" | "high", _path: string, context: { initial: boolean }) => {
        if (!context.initial) useGameStore.getState().set({ quality, isQualityAuto: false });
      },
    },
  }));
  return (
    <div className="absolute bottom-24 left-3 max-h-[60dvh] w-72 overflow-y-auto">
      <Leva fill collapsed titleBar={{ title: "Ajustes do minigame", filter: false, drag: false }} />
    </div>
  );
}
