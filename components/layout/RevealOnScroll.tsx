"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Quatro passos de 60 ms: o atraso de cada um está em app/reveal.css. */
const MAX_ORDER = 4;

/** Os blocos que entram juntos e têm o mesmo pai formam a fila de uma lista. */
function reveal(entries: IntersectionObserverEntry[], observer: IntersectionObserver) {
  const queued = new Map<Element | null, number>();

  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;

    const block = target as HTMLElement;
    const order = queued.get(block.parentElement) ?? 0;
    queued.set(block.parentElement, order + 1);
    block.dataset.revealOrder = String(Math.min(order, MAX_ORDER));
    block.dataset.revealState = "in";
    observer.unobserve(block);
  }
}

/**
 * O bloco à espera para onde o clique leva, se for uma âncora desta página. O `Link` do Next
 * troca a URL sem atualizar o `:target`, então o CSS sozinho não o mostraria.
 */
function anchoredBlock({ target }: MouseEvent) {
  const link = target instanceof Element ? target.closest("a") : null;
  if (!link?.hash || link.pathname !== window.location.pathname) return null;

  return document.getElementById(link.hash.slice(1))?.closest<HTMLElement>('[data-reveal-state="wait"]');
}

/**
 * Faz surgir os blocos com `data-reveal`. Só esconde o que está abaixo da tela, e só
 * aqui, no navegador: o HTML sai visível do servidor.
 */
export function RevealOnScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;

    const blocks = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const observer = new IntersectionObserver(reveal);

    for (const block of blocks) {
      if (block.getBoundingClientRect().top < window.innerHeight) continue;
      block.dataset.revealState = "wait";
      observer.observe(block);
    }

    // Sem o estado, o bloco aparece sem transição.
    const showAnchored = (event: MouseEvent) => {
      const block = anchoredBlock(event);
      if (!block) return;
      delete block.dataset.revealState;
      observer.unobserve(block);
    };
    document.addEventListener("click", showAnchored);

    return () => {
      document.removeEventListener("click", showAnchored);
      observer.disconnect();
      for (const block of blocks) {
        delete block.dataset.revealState;
        delete block.dataset.revealOrder;
      }
    };
  }, [pathname]);

  return null;
}
