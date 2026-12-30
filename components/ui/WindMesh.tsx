"use client";

import { useEffect, useRef } from "react";
import { animateMesh } from "@/lib/mesh/animate";

/** Malha decorativa ao vento. A posição, a opacidade e o lado em que ela some vêm em `className`. */
export function WindMesh({ className }: { className: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => (canvasRef.current ? animateMesh(canvasRef.current) : undefined), []);

  return (
    <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none absolute ${className}`} />
  );
}
