/** Medidas do futebol de campo e do gol (metros). Linha do gol em z = 0, dentro do gol z < 0, batedor em z > 0. */
export const BALL_RADIUS = 0.11;
export const BALL_MASS = 0.43;
export const GRAVITY = 9.81;
export const GOAL_HALF_WIDTH = 3.66;
export const GOAL_HEIGHT = 2.44;
export const GOAL_DEPTH = 2.0;
export const POST_RADIUS = 0.06;
/** Centro das traves e do travessão. */
export const POST_X = GOAL_HALF_WIDTH + POST_RADIUS;
export const BAR_Y = GOAL_HEIGHT + POST_RADIUS;
/** Linha em que o goleiro joga. */
export const KEEPER_Z = 0.3;
/** Passo fixo do jogo: igual em telas de 60 e de 144 Hz. */
export const FIXED_STEP = 1 / 60;
/** Maior salto de tempo aceito num quadro (troca de aba, engasgo). */
export const MAX_FRAME_DELTA = 0.1;
export const PENALTY_DISTANCE = 11;
export const WALL_DISTANCE = 9.15;

export const LIME = "#c8f24a";
