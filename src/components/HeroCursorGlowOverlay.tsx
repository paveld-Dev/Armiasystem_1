"use client";

import { useEffect, useRef } from "react";

export function HeroCursorGlowOverlay({
  theme = "dark",
}: {
  theme?: "dark" | "light";
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const host = rootRef.current?.parentElement;
    const el = glowRef.current;
    if (!host || !el) return;

    const prefersReduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = host.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;

      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        el.style.setProperty("--mx", `${x.toFixed(2)}%`);
        el.style.setProperty("--my", `${y.toFixed(2)}%`);
      });
    };

    const handlePointerLeave = () => {
      cancelAnimationFrame(rafRef.current);
      el.style.setProperty("--mx", "50%");
      el.style.setProperty("--my", "45%");
    };

    host.addEventListener("pointermove", handlePointerMove);
    host.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      cancelAnimationFrame(rafRef.current);
      host.removeEventListener("pointermove", handlePointerMove);
      host.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1]"
    >
      {/* Warm cursor-tracked aura */}
      <div
        ref={glowRef}
        className="pointer-events-none absolute inset-0 transition-[opacity] duration-300"
        style={{
          background:
            theme === "light"
              ? "radial-gradient(420px circle at var(--mx, 50%) var(--my, 45%), rgba(255, 100, 0, 0.14), transparent 70%)"
              : "radial-gradient(420px circle at var(--mx, 50%) var(--my, 45%), rgba(255, 100, 0, 0.22), transparent 70%)",
        }}
      />

      {/* Keep center text legibility pocket intact */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            theme === "light"
              ? "radial-gradient(ellipse 58% 50% at 50% 50%, rgba(255, 255, 255, 0.88) 0%, rgba(255, 255, 255, 0.45) 65%, transparent 100%)"
              : "radial-gradient(ellipse 56% 48% at 50% 50%, rgba(14, 10, 7, 0.78) 0%, rgba(14, 10, 7, 0.28) 65%, transparent 100%)",
        }}
      />
    </div>
  );
}
