"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";

const SPLINE_SCENE_URL = "PASTE_PUBLIC_SPLINECODE_URL_HERE";

const LazySpline = React.lazy(() => import("@splinetool/react-spline"));

interface SplineAppLike {
  stop?: () => void;
}

export function SplineStage() {
  const isPlaceholder = SPLINE_SCENE_URL === "PASTE_PUBLIC_SPLINECODE_URL_HERE";
  const [loaded, setLoaded] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const splineRef = useRef<SplineAppLike | null>(null);

  useEffect(() => {
    if (isPlaceholder || loaded) return;
    const timer = window.setTimeout(() => {
      setTimedOut(true);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [isPlaceholder, loaded]);

  if (isPlaceholder || timedOut) {
    return null;
  }

  const handleLoad = (app: SplineAppLike) => {
    splineRef.current = app;
    setLoaded(true);
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced && typeof app?.stop === "function") {
      app.stop();
    }
  };

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto h-[300px] w-[300px] lg:h-[480px] lg:w-[480px]"
    >
      <Suspense fallback={null}>
        <LazySpline
          scene={SPLINE_SCENE_URL}
          onLoad={handleLoad}
          className="h-full w-full"
        />
      </Suspense>
    </div>
  );
}
