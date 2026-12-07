"use client";

import { useEffect, useState } from "react";
import styles from "./HomePreloader.module.css";

const visitKey = "arkhe:home-loaded:v1";
const firstVisitLimit = 4000;
const repeatVisitLimit = 350;

export function HomePreloader() {
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    let returning = false;
    try {
      returning = localStorage.getItem(visitKey) === "1";
    } catch {
      // The page also works when browser storage is unavailable.
    }

    const video = document.querySelector<HTMLVideoElement>("[data-preload-video]");
    let fontsReady = false;
    let active = true;

    function finish() {
      if (active) setFinished(true);
    }

    function checkReadiness() {
      if (!active || !fontsReady || document.readyState !== "complete") return;

      const videoReady = !video || video.readyState >= HTMLMediaElement.HAVE_ENOUGH_DATA;
      if (!returning && !videoReady && !video?.error && video?.networkState !== HTMLMediaElement.NETWORK_NO_SOURCE) return;

      if (videoReady) {
        try {
          localStorage.setItem(visitKey, "1");
        } catch {
          // Storage is optional.
        }
      }
      finish();
    }

    const timeout = window.setTimeout(finish, returning ? repeatVisitLimit : firstVisitLimit);

    window.addEventListener("load", checkReadiness);
    video?.addEventListener("canplaythrough", checkReadiness);
    video?.addEventListener("error", checkReadiness);
    document.fonts.ready.then(() => {
      fontsReady = true;
      checkReadiness();
    });

    return () => {
      active = false;
      window.clearTimeout(timeout);
      window.removeEventListener("load", checkReadiness);
      video?.removeEventListener("canplaythrough", checkReadiness);
      video?.removeEventListener("error", checkReadiness);
    };
  }, []);

  return (
    <div
      className={styles.overlay}
      data-home-preloader
      data-finished={finished}
      aria-hidden={finished}
    >
      <div className={styles.content} role="status">
        <span className={styles.brand} aria-hidden="true">Arkhé</span>
        <span className={styles.label}>Carregando</span>
      </div>
      <noscript><style>{"[data-home-preloader]{display:none}"}</style></noscript>
    </div>
  );
}
