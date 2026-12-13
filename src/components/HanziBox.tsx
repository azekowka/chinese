"use client";
/**
 * hanzi-writer wrapper with a 米字格 grid. Stroke data is bundled locally
 * (public/hanzi/<codepoint>.json) through a custom charDataLoader — works offline.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import type HanziWriterType from "hanzi-writer";
import { hanziFile } from "@/data/strokeChars";

export type HanziMode = "static" | "animate" | "trace" | "recall";

export interface HanziBoxHandle {
  animate: () => void;
  step: () => void;
  resetStep: () => void;
  restartQuiz: () => void;
  reveal: () => void;
}

export function MiGrid({ size }: { size: number }) {
  return (
    <svg width={size} height={size} className="pointer-events-none absolute inset-0 text-red-300 dark:text-red-900" aria-hidden>
      <rect x="1" y="1" width={size - 2} height={size - 2} fill="none" stroke="currentColor" strokeWidth="2" />
      <g stroke="currentColor" strokeDasharray="6 6" strokeWidth="1">
        <line x1="0" y1="0" x2={size} y2={size} />
        <line x1={size} y1="0" x2="0" y2={size} />
        <line x1={size / 2} y1="0" x2={size / 2} y2={size} />
        <line x1="0" y1={size / 2} x2={size} y2={size / 2} />
      </g>
    </svg>
  );
}

const loader = (char: string, onComplete: (d: unknown) => void, onError: (e?: unknown) => void) => {
  fetch(`/hanzi/${hanziFile(char)}`)
    .then((r) => {
      if (!r.ok) throw new Error(`no stroke data for ${char}`);
      return r.json();
    })
    .then(onComplete)
    .catch((e) => {
      console.warn("[hanzi-writer]", e);
      onError(e);
    });
};

export const HanziBox = forwardRef<
  HanziBoxHandle,
  {
    char: string;
    mode: HanziMode;
    size?: number;
    onMistake?: (total: number) => void;
    onComplete?: (totalMistakes: number) => void;
    onStroke?: (strokeNum: number, total: number) => void;
    onStrokeCount?: (n: number) => void;
    hintAfter?: number | false;
  }
>(function HanziBox({ char, mode, size = 260, onMistake, onComplete, onStroke, onStrokeCount, hintAfter = 3 }, ref) {
  const el = useRef<HTMLDivElement>(null);
  const writer = useRef<HanziWriterType | null>(null);
  const stepRef = useRef(0);
  const [failed, setFailed] = useState(false);
  const cbs = useRef({ onMistake, onComplete, onStroke, onStrokeCount });
  cbs.current = { onMistake, onComplete, onStroke, onStrokeCount };

  const startQuiz = () => {
    const w = writer.current;
    if (!w) return;
    void w.quiz({
      showHintAfterMisses: hintAfter,
      onMistake: (d) => cbs.current.onMistake?.(d.totalMistakes),
      onCorrectStroke: (d) => cbs.current.onStroke?.(d.strokeNum, d.totalMistakes),
      onComplete: (s) => cbs.current.onComplete?.(s.totalMistakes),
    });
  };

  useEffect(() => {
    let cancelled = false;
    setFailed(false);
    stepRef.current = 0;
    (async () => {
      const HanziWriter = (await import("hanzi-writer")).default;
      if (cancelled || !el.current) return;
      el.current.innerHTML = "";
      const w = HanziWriter.create(el.current, char, {
        width: size,
        height: size,
        padding: Math.round(size * 0.06),
        showOutline: mode !== "recall",
        showCharacter: mode === "static" || mode === "animate",
        strokeAnimationSpeed: 1,
        delayBetweenStrokes: 250,
        strokeColor: "#b91c1c",
        outlineColor: "#cbd5e1",
        drawingColor: "#0f172a",
        drawingWidth: Math.max(6, Math.round(size / 28)),
        highlightColor: "#f59e0b",
        charDataLoader: loader as never,
        onLoadCharDataSuccess: (d) => cbs.current.onStrokeCount?.((d as { strokes: string[] }).strokes.length),
        onLoadCharDataError: () => !cancelled && setFailed(true),
      });
      writer.current = w;
      if (mode === "animate") void w.animateCharacter();
      if (mode === "trace" || mode === "recall") startQuiz();
    })();
    return () => {
      cancelled = true;
      writer.current?.cancelQuiz?.();
      writer.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [char, mode, size]);

  useImperativeHandle(ref, () => ({
    animate: () => {
      stepRef.current = 0;
      void writer.current?.animateCharacter();
    },
    step: () => {
      const w = writer.current;
      if (!w) return;
      if (stepRef.current === 0) void w.hideCharacter();
      void w.animateStroke(stepRef.current);
      stepRef.current++;
    },
    resetStep: () => {
      stepRef.current = 0;
      void writer.current?.hideCharacter();
    },
    restartQuiz: () => {
      writer.current?.cancelQuiz();
      void writer.current?.hideCharacter();
      startQuiz();
    },
    reveal: () => {
      writer.current?.cancelQuiz();
      void writer.current?.animateCharacter();
    },
  }));

  return (
    <div className="relative mx-auto touch-none select-none rounded-md bg-white dark:bg-slate-100" style={{ width: size, height: size }}>
      <MiGrid size={size} />
      {failed ? (
        <div className="kai absolute inset-0 flex items-center justify-center text-slate-800" style={{ fontSize: size * 0.7 }}>
          {char}
        </div>
      ) : (
        <div ref={el} className="relative" />
      )}
    </div>
  );
});

/** Free-hand practice square with a 米字格 (Learn mode). */
export function PracticeCanvas({ size = 260, ghost }: { size?: number; ghost?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [showGhost, setShowGhost] = useState(true);
  useEffect(() => {
    const c = canvas.current!;
    const dpr = window.devicePixelRatio || 1;
    c.width = size * dpr;
    c.height = size * dpr;
    const ctx = c.getContext("2d")!;
    ctx.scale(dpr, dpr);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(6, size / 26);
    ctx.strokeStyle = "#0f172a";
  }, [size]);
  const pos = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };
  return (
    <div>
      <div className="relative mx-auto touch-none rounded-md bg-white dark:bg-slate-100" style={{ width: size, height: size }}>
        <MiGrid size={size} />
        {ghost && showGhost && (
          <div className="kai pointer-events-none absolute inset-0 flex items-center justify-center text-slate-200" style={{ fontSize: size * 0.78 }}>
            {ghost}
          </div>
        )}
        <canvas
          ref={canvas}
          style={{ width: size, height: size }}
          className="relative"
          onPointerDown={(e) => {
            drawing.current = true;
            (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
            const ctx = canvas.current!.getContext("2d")!;
            const [x, y] = pos(e);
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + 0.1, y + 0.1);
            ctx.stroke();
          }}
          onPointerMove={(e) => {
            if (!drawing.current) return;
            const ctx = canvas.current!.getContext("2d")!;
            const [x, y] = pos(e);
            ctx.lineTo(x, y);
            ctx.stroke();
          }}
          onPointerUp={() => (drawing.current = false)}
          onPointerCancel={() => (drawing.current = false)}
        />
      </div>
      <div className="mt-2 flex justify-center gap-2">
        <button
          className="btn btn-sm"
          onClick={() => {
            const c = canvas.current!;
            c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
          }}
        >
          Clear
        </button>
        {ghost && (
          <button className="btn btn-sm" onClick={() => setShowGhost((g) => !g)}>
            {showGhost ? "Hide" : "Show"} model
          </button>
        )}
      </div>
    </div>
  );
}
