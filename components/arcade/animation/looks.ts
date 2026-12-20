import type { KeeperLevel } from "../store/game-store";
import type { MannequinLook } from "./mannequin";

/** Goleiro por nível: prata, verde-limão e obsidiana com dourado. */
export const KEEPER_LOOKS: Record<KeeperLevel, MannequinLook> = {
  55: {
    shirt: 0x3a3f45, shorts: 0x23272b, limbs: 0x4a5057, joints: 0x191c1f, head: 0x555c64, hands: 0xc9d0d6, boots: 0x9aa2aa,
    band: 0x6d757d, rim: 0xc4d2e0, rimStrength: 0.75, roughness: 0.85, metalness: 0.05,
  },
  75: {
    shirt: 0x30373a, shorts: 0x1a1f20, limbs: 0x454e51, joints: 0x151919, head: 0x4b5558, hands: 0xc8f24a, boots: 0xc8f24a,
    band: 0xa9cf38, rim: 0xc8f24a, rimStrength: 0.55, roughness: 0.75, metalness: 0.08,
  },
  92: {
    shirt: 0x0d0e11, shorts: 0x08090b, limbs: 0x15171b, joints: 0xb88a3a, head: 0x14161a, hands: 0xe2b455, boots: 0xe2b455,
    band: 0xc79a44, rim: 0xffd27a, rimStrength: 1.15, roughness: 0.42, metalness: 0.35,
  },
};

/** Barreira: a mesma linguagem, apagada, para não competir com a bola. */
export const WALL_LOOK: MannequinLook = {
  shirt: 0x2c3c4d, shorts: 0x1a222b, limbs: 0x3a4653, joints: 0x161b21, head: 0x43505e, hands: 0x3a4653, boots: 0x8894a0,
  band: 0x3d5268, rim: 0x9db8d4, rimStrength: 0.45, roughness: 0.88, metalness: 0.03,
};

/** Batedor: claro, para se separar do goleiro e da barreira. */
export const KICKER_LOOK: MannequinLook = {
  shirt: 0xd9ddd2, shorts: 0x20262a, limbs: 0x7c848a, joints: 0x2a3034, head: 0x8d969c, hands: 0x7c848a, boots: 0xc8f24a,
  band: 0xd9ddd2, rim: 0xeaf3ff, rimStrength: 0.4, roughness: 0.8, metalness: 0.03,
};
