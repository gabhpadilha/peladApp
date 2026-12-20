import { clamp } from "../math";

export interface SwipePoint {
  x: number;
  y: number;
  time: number;
}

export interface Swipe {
  /** Deslocamento na tela, do toque até soltar, em pixels. */
  dx: number;
  dy: number;
  /** -1 (curva para a direita) a 1 (curva para a esquerda). */
  curve: number;
  /** 0 a 1, pela velocidade do dedo. */
  power: number;
  /** 0 = gesto limpo; perto de 1 = tremido ou rápido demais. O sinal diz para que lado a bola escapa. */
  miss: number;
}

interface SwipeHandlers {
  canStart: () => boolean;
  onTouch: () => void;
  onMove: (swipe: Swipe, points: readonly SwipePoint[]) => void;
  onRelease: (swipe: Swipe) => void;
  onCancel: () => void;
  onTap: () => void;
}

/** Alturas de tela por segundo: gesto lento e gesto no limite. Passou do limite, a bola escapa. */
const SLOW_SWIPE = 0.5;
const FAST_SWIPE = 3.4;
const MIN_LENGTH = 50;

/** Dedo ou mouse: transforma o caminho do gesto em direção, força, curva e erro. Um dedo por vez. */
export class SwipeController {
  private points: SwipePoint[] = [];
  private pointerId: number | null = null;

  constructor(
    private readonly element: HTMLElement,
    private readonly handlers: SwipeHandlers,
  ) {
    element.addEventListener("pointerdown", this.handleDown);
    element.addEventListener("pointermove", this.handleMove);
    element.addEventListener("pointerup", this.handleUp);
    element.addEventListener("pointercancel", this.handleCancel);
  }

  dispose(): void {
    this.element.removeEventListener("pointerdown", this.handleDown);
    this.element.removeEventListener("pointermove", this.handleMove);
    this.element.removeEventListener("pointerup", this.handleUp);
    this.element.removeEventListener("pointercancel", this.handleCancel);
  }

  private readonly handleDown = (event: PointerEvent): void => {
    this.handlers.onTouch();
    if (this.pointerId !== null) return;
    if (!this.handlers.canStart()) {
      this.handlers.onTap();
      return;
    }
    this.pointerId = event.pointerId;
    this.element.setPointerCapture(event.pointerId);
    this.points = [this.pointOf(event)];
  };

  private readonly handleMove = (event: PointerEvent): void => {
    if (event.pointerId !== this.pointerId) return;
    const events = event.getCoalescedEvents?.() ?? [];
    for (const item of events.length ? events : [event]) this.points.push(this.pointOf(item));
    const swipe = readSwipe(this.points, this.element.clientHeight);
    if (swipe) this.handlers.onMove(swipe, this.points);
  };

  private readonly handleUp = (event: PointerEvent): void => {
    if (event.pointerId !== this.pointerId) return;
    this.pointerId = null;
    this.points.push(this.pointOf(event));
    const swipe = readSwipe(this.points, this.element.clientHeight);
    if (swipe) this.handlers.onRelease(swipe);
    else this.handlers.onCancel();
  };

  private readonly handleCancel = (event: PointerEvent): void => {
    if (event.pointerId !== this.pointerId) return;
    this.pointerId = null;
    this.handlers.onCancel();
  };

  private pointOf(event: PointerEvent): SwipePoint {
    const rect = this.element.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top, time: event.timeStamp };
  }
}

/** Lê o gesto. Nulo se foi curto demais ou não foi para cima. */
export function readSwipe(points: readonly SwipePoint[], screenHeight: number): Swipe | null {
  const first = points[0];
  const last = points[points.length - 1];
  const dx = last.x - first.x;
  const dy = last.y - first.y;
  const length = Math.hypot(dx, dy);
  if (length < MIN_LENGTH || dy > -40) return null;

  let bow = 0;
  for (const point of points) {
    const across = (dx * (point.y - first.y) - dy * (point.x - first.x)) / length;
    if (Math.abs(across) > Math.abs(bow)) bow = across;
  }
  const bend = bow / length;
  const curve = Math.abs(bend) < 0.045 ? 0 : clamp(bend * 3.2, -1, 1);

  // tremor: quanto o caminho foge de um arco limpo com a mesma barriga
  let wobble = 0;
  for (const point of points) {
    const along = clamp((dx * (point.x - first.x) + dy * (point.y - first.y)) / (length * length), 0, 1);
    const across = (dx * (point.y - first.y) - dy * (point.x - first.x)) / length;
    wobble += Math.abs(across - bow * 4 * along * (1 - along));
  }
  wobble /= points.length * length;

  // velocidade dos últimos 120 ms: é o fim do gesto que dá a força
  let start = points.length - 1;
  while (start > 0 && last.time - points[start - 1].time < 120) start--;
  const recent = points[Math.max(0, Math.min(start, points.length - 2))];
  const seconds = Math.max(0.016, (last.time - recent.time) / 1000);
  const speed = Math.hypot(last.x - recent.x, last.y - recent.y) / seconds / Math.max(1, screenHeight);
  const power = clamp((speed - SLOW_SWIPE) / (FAST_SWIPE - SLOW_SWIPE), 0, 1);
  const rush = clamp((speed - FAST_SWIPE * 1.15) / FAST_SWIPE, 0, 0.6);
  const tremor = clamp((wobble - 0.03) * 8, 0, 0.6);
  const side = Math.sign(dx || bow) || 1;
  return { dx, dy, curve, power, miss: clamp(rush + tremor, 0, 1) * side };
}
