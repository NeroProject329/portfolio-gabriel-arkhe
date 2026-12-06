"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { mountManifestoOrbit } from "./manifestoOrbitScene";
import styles from "./ManifestoOrbit.module.css";

export function ManifestoOrbit({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let scene: ReturnType<typeof mountManifestoOrbit> | undefined;
    let visible = false;
    let disposed = false;
    let loading = false;
    let failed = false;

    const canRender = () => visible && !document.hidden && !reduced.matches;

    async function sync() {
      scene?.setActive(canRender());
      if (reduced.matches) host?.removeAttribute("data-ready");
      if (!host || scene || disposed || failed || loading || !canRender()) return;

      loading = true;
      try {
        const { mountManifestoOrbit } = await import("./manifestoOrbitScene");
        if (disposed || !canRender()) return;
        scene = mountManifestoOrbit(host);
        scene.setActive(true);
      } catch {
        failed = true;
      } finally {
        loading = false;
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      void sync();
    });
    observer.observe(host);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      disposed = true;
      observer.disconnect();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      scene?.dispose();
    };
  }, []);

  return (
    <div ref={ref} className={styles.scene} data-manifesto-orbit aria-hidden="true">
      <div className={styles.fallback}>{children}</div>
    </div>
  );
}
