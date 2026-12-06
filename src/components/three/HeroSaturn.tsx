"use client";

import { useEffect, useRef } from "react";
import type { SaturnRenderer } from "./saturnScene";
import styles from "./HeroSaturn.module.css";

export function HeroSaturn() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let renderer: SaturnRenderer | undefined;
    let inView = false;
    let loading = false;
    let failed = false;
    let disposed = false;
    let idleId: number | undefined;
    let timerId: number | undefined;

    const canAnimate = () =>
      inView && !document.hidden && !reducedMotion.matches;

    function showModel(ready: boolean) {
      container?.toggleAttribute("data-webgl-ready", ready);
    }

    async function load() {
      idleId = undefined;
      timerId = undefined;
      if (!container || disposed || !canAnimate()) return;

      loading = true;
      try {
        const { createSaturnRenderer } = await import("./saturnScene");
        if (disposed || !canAnimate()) return;

        renderer = createSaturnRenderer(container, showModel);
        renderer.setActive(true);
      } catch {
        failed = true;
        showModel(false);
      } finally {
        loading = false;
      }
    }

    function sync() {
      if (renderer) {
        renderer.setActive(canAnimate());
        if (reducedMotion.matches) showModel(false);
        return;
      }

      if (!canAnimate() || failed || loading || idleId !== undefined || timerId !== undefined) return;
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(load, { timeout: 1000 });
      } else {
        timerId = window.setTimeout(load, 0);
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });

    observer.observe(container.parentElement ?? container);
    reducedMotion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);

    return () => {
      disposed = true;
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (timerId !== undefined) window.clearTimeout(timerId);
      observer.disconnect();
      reducedMotion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      renderer?.dispose();
      showModel(false);
    };
  }, []);

  return (
    <div className={styles.stage} aria-hidden="true">
      <div ref={containerRef} className={styles.planet} data-hero-saturn>
        <span className={styles.poster} />
      </div>
    </div>
  );
}
