"use client";

import { motion, useReducedMotion } from "motion/react";
import { Webhook } from "lucide-react";
import { cn } from "@/lib/utils";
import { BackgroundCubesGrid } from "@/components/ui/background-cubes-grid";

export default function BackgroundCubesGridDemo() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="relative flex min-h-[32rem] w-full items-center justify-center overflow-hidden rounded-xl bg-neutral-950 p-6 text-neutral-100">
      <BackgroundCubesGrid
        variant="perspective"
        backgroundColor="#0a0a0a"
        baseColor="#171717"
        waveColor="#ff6400"
      />
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "relative z-10 flex max-w-lg flex-col items-center gap-3 text-center"
        )}
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-neutral-200">
          <Webhook className="h-3.5 w-3.5 text-[#ff6400]" />
          Background Cubes Grid
        </span>
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Interactive 3D Cubes Field
        </h2>
        <p className="text-sm text-neutral-400">
          Perspective and isometric 3D cubes rendered with Three.js and Motion.
        </p>
      </motion.div>
    </div>
  );
}
