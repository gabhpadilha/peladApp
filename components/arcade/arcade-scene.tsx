"use client";

import { useEffect, useRef } from "react";
import { useGLTF, useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import type { PerspectiveCamera } from "three";
import { ArcadeWorld } from "./engine/arcade-world";
import { useGameStore } from "./store/game-store";

const MOVES_URL = "/arcade-assets/movimentos.glb";
const KICKS_URL = "/arcade-assets/chutes.glb";
const GRASS_URLS = {
  color: "/arcade-assets/grama-cor.webp",
  normal: "/arcade-assets/grama-normal.webp",
  roughness: "/arcade-assets/grama-rugosidade.webp",
  stripes: "/arcade-assets/faixas-corte.webp",
  wear: "/arcade-assets/desgaste.webp",
};

interface ArcadeSceneProps {
  onWorld: (world: ArcadeWorld | null) => void;
}

/** Monta o mundo 3D e entrega cada quadro a ele. Nada aqui muda estado do React durante o jogo. */
export function ArcadeScene({ onWorld }: ArcadeSceneProps) {
  const moves = useGLTF(MOVES_URL, false, true);
  const kicks = useGLTF(KICKS_URL, false, true);
  const grass = useTexture(GRASS_URLS);
  const element = useThree((state) => state.gl.domElement);
  const scene = useThree((state) => state.scene);
  const worldRef = useRef<ArcadeWorld | null>(null);

  // o mundo nasce e morre no effect: sair da tela (ou o Activity esconder a rota) libera tudo da placa de vídeo
  useEffect(() => {
    const world = new ArcadeWorld({ moves, kicks, grass });
    worldRef.current = world;
    scene.add(world.scene);
    world.connect(element);
    onWorld(world);
    useGameStore.getState().set({ isReady: true });
    return () => {
      worldRef.current = null;
      scene.remove(world.scene);
      onWorld(null);
      world.dispose();
      useGameStore.getState().set({ isReady: false });
    };
  }, [moves, kicks, grass, scene, element, onWorld]);

  useFrame(({ gl, camera, size }, delta) => worldRef.current?.update(gl, camera as PerspectiveCamera, size, delta));

  return null;
}
