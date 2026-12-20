"use client";

import { useEffect, useState } from "react";
import { Bloom, DepthOfField, EffectComposer, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { HalfFloatType } from "three";
import { tuning, useGameStore } from "../store/game-store";

/** Acabamento de imagem: brilho só no que passa do branco (refletor, LED, rastro), vinheta leve e desfoque do fundo no alto. */
export function PostEffects() {
  const quality = useGameStore((state) => state.quality);
  const bloom = useBloomIntensity();
  if (quality === "low") return null;
  const isHigh = quality === "high";
  return (
    <EffectComposer key={quality} multisampling={isHigh ? 4 : 2} frameBufferType={HalfFloatType}>
      {isHigh ? <DepthOfField target={[0, 1, 6]} worldFocusRange={36} bokehScale={1.6} resolutionScale={0.5} /> : <></>}
      <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.15} intensity={bloom} radius={0.62} />
      <Vignette offset={0.28} darkness={0.55} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}

/** O painel de teste avisa quando o brilho muda; sem ele, o valor é fixo. */
function useBloomIntensity(): number {
  const [intensity, setIntensity] = useState(tuning.bloomIntensity);
  useEffect(() => {
    const handleChange = () => setIntensity(tuning.bloomIntensity);
    window.addEventListener("arcade-tuning", handleChange);
    return () => window.removeEventListener("arcade-tuning", handleChange);
  }, []);
  return intensity;
}
