"use client";
import { useEffect } from "react";

/*
  One observer for the whole storefront. Mark any element with data-reveal (optionally style={{ "--d": "120ms" }})
  and it fades up the first time it scrolls into view. Elements are hidden only after this runs and adds
  .reveal to <html>, so content is never invisible without JavaScript or IntersectionObserver.
*/
export default function RevealObserver() {
  useEffect(() => {
    const root = document.documentElement;
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watched = new WeakSet<Element>();
    const pending = () => document.querySelectorAll("[data-reveal]:not([data-shown])");
    const show = (el: Element) => { el.setAttribute("data-shown", ""); io.unobserve(el); };
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting || e.boundingClientRect.bottom < 0) show(e.target);
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });

    const scan = () => {
      for (const el of pending()) {
        if (watched.has(el)) continue;
        watched.add(el);
        // Anything already on screen before reveal starts stays put instead of flashing out and back in.
        if (!root.classList.contains("reveal") && el.getBoundingClientRect().top < innerHeight) show(el);
        else io.observe(el);
      }
    };
    // Fast scrolling or jumping to an anchor can skip past an element between observer callbacks:
    // reveal anything that is in or above the viewport.
    let frame = 0;
    const sweep = () => {
      frame = 0;
      for (const el of pending()) if (watched.has(el) && el.getBoundingClientRect().top < innerHeight) show(el);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(sweep); };

    let mo: MutationObserver | undefined;
    const start = () => {
      scan();
      root.classList.add("reveal");
      mo = new MutationObserver(scan);
      mo.observe(document.body, { childList: true, subtree: true });
      addEventListener("scroll", onScroll, { passive: true });
    };
    // Wait until React has finished hydrating the page, so the attributes added here never cause a hydration mismatch.
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(start, { timeout: 1200 })
      : window.setTimeout(start, 300);
    return () => {
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle); else clearTimeout(idle);
      io.disconnect(); mo?.disconnect(); removeEventListener("scroll", onScroll); cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
