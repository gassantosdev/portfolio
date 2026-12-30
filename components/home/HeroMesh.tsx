"use client";

import { useEffect, useRef } from "react";
import { animateMesh } from "@/lib/mesh/animate";

/** Malha decorativa ao vento, na metade direita da hero. */
export function HeroMesh() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => (canvasRef.current ? animateMesh(canvasRef.current) : undefined), []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute top-0 right-0 h-full w-1/2"
    />
  );
}
