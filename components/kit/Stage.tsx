"use client";

import {
  useEffect,
  useId,
  useRef,
  type KeyboardEventHandler,
  type PointerEventHandler,
  type ReactNode,
  type Ref,
} from "react";
import { joinClasses } from "@/lib/utils";

export type StageDraw = (
  ctx: CanvasRenderingContext2D,
  /** CSS pixels (the drawing buffer is scaled by devicePixelRatio). */
  width: number,
  height: number,
  /** Seconds since mount. */
  time: number,
) => void;

export interface StageProps {
  draw: StageDraw;
  ariaLabel: string;
  /** Longer text equivalent, announced as the figure caption. */
  description?: string;
  /** width / height of the frame. */
  aspect?: number;
  /** Opt into a continuous RAF loop (off by default: redraw on state change). */
  animate?: boolean;
  className?: string;
  canvasClassName?: string;
  canvasRef?: Ref<HTMLCanvasElement>;
  /** Absolutely positioned HTML above the canvas. */
  overlay?: ReactNode;
  canvasTabIndex?: number;
  onPointerDown?: PointerEventHandler<HTMLCanvasElement>;
  onPointerMove?: PointerEventHandler<HTMLCanvasElement>;
  onPointerUp?: PointerEventHandler<HTMLCanvasElement>;
  onPointerCancel?: PointerEventHandler<HTMLCanvasElement>;
  onKeyDown?: KeyboardEventHandler<HTMLCanvasElement>;
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null): void {
  if (!ref) return;
  if (typeof ref === "function") ref(value);
  else (ref as { current: T | null }).current = value;
}

/**
 * The one canvas host. Handles DPR scaling, resizing, and pause-off-screen.
 *
 * By default it paints on mount, on resize, and after every render that
 * changed state — which is what a step-driven exhibit needs. Pass `animate`
 * only while something must move on its own; the loop pauses off-screen and
 * collapses to static frames under prefers-reduced-motion.
 */
export function Stage({
  draw,
  ariaLabel,
  description,
  aspect = 16 / 10,
  animate = false,
  className,
  canvasClassName,
  canvasRef,
  overlay,
  canvasTabIndex,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onKeyDown,
}: StageProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasElRef = useRef<HTMLCanvasElement | null>(null);
  const descriptionId = useId();

  // Always draw with the latest render's closure.
  const drawRef = useRef(draw);
  drawRef.current = draw;
  const animateRef = useRef(animate);
  animateRef.current = animate;

  const startRef = useRef(0);
  const visibleRef = useRef(true);
  const reducedRef = useRef(false);
  const loopRef = useRef({ sync: () => {} });

  const drawNowRef = useRef<() => void>(() => {});
  drawNowRef.current = () => {
    const canvas = canvasElRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    drawRef.current(
      ctx,
      width,
      height,
      (performance.now() - startRef.current) / 1000,
    );
  };

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasElRef.current;
    if (!wrap || !canvas) return;

    startRef.current = performance.now();

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = motionQuery.matches;

    let frame = 0;
    let running = false;

    const tick = () => {
      if (visibleRef.current && !document.hidden && !reducedRef.current) {
        drawNowRef.current();
      }
      if (running) frame = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (running) return;
      running = true;
      frame = window.requestAnimationFrame(tick);
    };

    const stop = () => {
      running = false;
      window.cancelAnimationFrame(frame);
    };

    const sync = () => {
      if (
        animateRef.current &&
        visibleRef.current &&
        !document.hidden &&
        !reducedRef.current
      ) {
        start();
      } else {
        stop();
      }
    };
    loopRef.current = { sync };

    const onMotionChange = () => {
      reducedRef.current = motionQuery.matches;
      sync();
      drawNowRef.current();
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      drawNowRef.current();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(wrap);
    resize();

    const intersection = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        visibleRef.current = entry ? entry.isIntersecting : true;
        sync();
      },
      { threshold: 0 },
    );
    intersection.observe(wrap);

    const onVisibility = () => sync();
    document.addEventListener("visibilitychange", onVisibility);
    motionQuery.addEventListener("change", onMotionChange);

    sync();

    return () => {
      stop();
      resizeObserver.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, []);

  // Start/stop the loop when the caller toggles animation.
  useEffect(() => {
    loopRef.current.sync();
  }, [animate]);

  // Repaint after every render: any state change is a scene change.
  useEffect(() => {
    drawNowRef.current();
  });

  return (
    <figure className={joinClasses("m-0", className)}>
      <div
        ref={wrapRef}
        className="relative w-full overflow-hidden rounded-2xl border border-line bg-inset"
        style={{ aspectRatio: String(aspect) }}
      >
        <canvas
          ref={(element) => {
            canvasElRef.current = element;
            assignRef(canvasRef, element);
          }}
          role="img"
          aria-label={ariaLabel}
          aria-describedby={description ? descriptionId : undefined}
          tabIndex={canvasTabIndex}
          className={joinClasses(
            "block h-full w-full touch-none",
            canvasClassName,
          )}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
          onKeyDown={onKeyDown}
        />
        {overlay ? (
          <div className="pointer-events-none absolute inset-0">{overlay}</div>
        ) : null}
      </div>
      {description ? (
        <figcaption id={descriptionId} className="sr-only">
          {description}
        </figcaption>
      ) : null}
    </figure>
  );
}

/**
 * Pointer position in CSS pixels relative to the canvas's top-left corner.
 * Beats that drag things convert this to their own coordinates.
 */
export function canvasPoint(
  canvas: HTMLCanvasElement,
  event: { clientX: number; clientY: number },
): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  };
}
