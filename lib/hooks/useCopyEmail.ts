"use client";

import { useEffect, useRef, useState } from "react";

const FEEDBACK_MS = 2_500;

type CopyResult = "idle" | "copied" | "failed";

export function useCopyEmail(email: string) {
  const [result, setResult] = useState<CopyResult>("idle");
  const timeoutRef = useRef<number>(undefined);

  useEffect(() => () => window.clearTimeout(timeoutRef.current), []);

  const copy = async () => {
    let outcome: CopyResult = "copied";

    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // Sem permissão ou sem a API, como em uma página sem HTTPS.
      outcome = "failed";
    }

    window.clearTimeout(timeoutRef.current);
    setResult(outcome);
    timeoutRef.current = window.setTimeout(() => setResult("idle"), FEEDBACK_MS);
  };

  return { result, copy };
}
