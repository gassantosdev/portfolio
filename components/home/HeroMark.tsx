"use client";

import { useEffect, useRef, useState } from "react";
import { BrandMark } from "@/components/layout/BrandMark";
import { loadMark3d } from "@/lib/brand3d/load";

const FADE = "transition-opacity duration-300";

/** A marca da hero: o SVG vem no HTML e a peça em 3D entra no lugar dele quando fica pronta. */
export function HeroMark({ label }: { label: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isShown, setIsShown] = useState(false);

  useEffect(() => (canvasRef.current ? loadMark3d(canvasRef.current, setIsShown) : undefined), []);

  return (
    <div data-mark-box className="relative">
      <BrandMark className={`block h-auto w-full ${FADE} ${isShown ? "opacity-0" : ""}`} label={label} />
      <canvas
        ref={canvasRef}
        data-mark-3d
        aria-hidden="true"
        // Sobra 6% de cada lado: girando, a peça passa um pouco do contorno do SVG.
        className={`pointer-events-none absolute -top-[6%] -left-[6%] h-[112%] w-[112%] ${FADE} ${isShown ? "" : "opacity-0"}`}
      />
    </div>
  );
}
