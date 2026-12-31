"use client";

import { useEffect, useRef, useState } from "react";

const WORDS = ["web apps", "mobile apps", "cloud platforms", "dedicated teams"] as const;

export function FlipWords({ accentColor = "#ff6400" }: { accentColor?: string }) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const [index, setIndex] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(isReduced);
    if (isReduced) return;

    const root = rootRef.current;
    if (!root) return;

    let inView = true;
    let tabVisible = document.visibilityState === "visible";

    const obs = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    obs.observe(root);

    const onVisChange = () => {
      tabVisible = document.visibilityState === "visible";
    };
    document.addEventListener("visibilitychange", onVisChange);

    const interval = window.setInterval(() => {
      if (!inView || !tabVisible) return;
      setIndex((prev) => (prev + 1) % WORDS.length);
    }, 2600);

    return () => {
      window.clearInterval(interval);
      obs.disconnect();
      document.removeEventListener("visibilitychange", onVisChange);
    };
  }, []);

  const currentWord = reduced ? WORDS[0] : WORDS[index];

  return (
    <span ref={rootRef} className="inline-flex items-baseline">
      <span className="sr-only">
        We build web apps, mobile apps, cloud platforms, and dedicated teams.
      </span>
      <span aria-hidden="true">
        We build{" "}
        <span
          key={currentWord}
          className="flip-word-enter inline-block min-w-[15ch] font-semibold"
          style={{ color: accentColor }}
        >
          {currentWord}
        </span>
      </span>
    </span>
  );
}
