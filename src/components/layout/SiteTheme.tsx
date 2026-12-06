"use client";

import { Moon, Sun } from "lucide-react";
import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import type { MouseEvent, ReactNode } from "react";
import { flushSync } from "react-dom";
import { usePathname } from "next/navigation";
import { Footer } from "./Footer";
import { Header } from "./Header";
import styles from "./SiteTheme.module.css";

type Theme = "light" | "dark";

const storageKey = "arkhe-portfolio-theme";
const changeEvent = "arkhe-site-theme-change";
const darkPreference = "(prefers-color-scheme: dark)";
const initializeTheme = `try {
  const theme = localStorage.getItem("${storageKey}");
  document.currentScript.parentElement.dataset.siteTheme =
    theme === "light" || theme === "dark" ? theme :
      (matchMedia("${darkPreference}").matches ? "dark" : "light");
} catch {}`;

let sessionTheme: Theme | null = null;

function readThemeChoice(): Theme | null {
  if (sessionTheme) return sessionTheme;

  try {
    const stored = localStorage.getItem(storageKey);
    return stored === "light" || stored === "dark" ? stored : null;
  } catch {
    return sessionTheme;
  }
}

function subscribeTheme(onChange: () => void) {
  const media = window.matchMedia(darkPreference);

  function syncStorage(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) onChange();
  }

  media.addEventListener("change", onChange);
  window.addEventListener("storage", syncStorage);
  window.addEventListener(changeEvent, onChange);

  return () => {
    media.removeEventListener("change", onChange);
    window.removeEventListener("storage", syncStorage);
    window.removeEventListener(changeEvent, onChange);
  };
}

function readThemeSnapshot() {
  return readThemeChoice() ?? (window.matchMedia(darkPreference).matches ? "system-dark" : "system-light");
}

function readServerTheme() {
  return "system-light";
}

function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(storageKey, theme);
    sessionTheme = null;
  } catch {
    sessionTheme = theme;
  }

  window.dispatchEvent(new Event(changeEvent));
}

export function SiteTheme({ children }: { children: ReactNode }) {
  const scopeRef = useRef<HTMLDivElement>(null);
  const revealRef = useRef<ViewTransition | null>(null);
  const preference = useSyncExternalStore(subscribeTheme, readThemeSnapshot, readServerTheme);
  const isDark = preference === "dark" || preference === "system-dark";
  const pathname = usePathname();

  useLayoutEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;

    const current = readThemeSnapshot();
    scope.dataset.siteTheme = current === "dark" || current === "system-dark" ? "dark" : "light";
  }, [isDark]);

  function toggleTheme(event: MouseEvent<HTMLButtonElement>) {
    if (revealRef.current) return;

    const nextTheme = isDark ? "light" : "dark";
    if (
      event.detail === 0 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      typeof document.startViewTransition !== "function"
    ) {
      saveTheme(nextTheme);
      return;
    }

    const button = event.currentTarget.getBoundingClientRect();
    const x = button.left + button.width / 2;
    const y = button.top + button.height / 2;
    const radius = Math.hypot(
      Math.max(x, document.documentElement.clientWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const root = document.documentElement;
    root.dataset.siteReveal = "";
    const transition = document.startViewTransition(() => {
      flushSync(() => saveTheme(nextTheme));
    });
    revealRef.current = transition;

    void transition.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        {
          duration: 480,
          easing: "cubic-bezier(0.23, 1, 0.32, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    }).catch(() => transition.skipTransition());

    function clearReveal() {
      revealRef.current = null;
      delete root.dataset.siteReveal;
    }

    void transition.finished.then(clearReveal, clearReveal);
  }

  return (
    <div ref={scopeRef} className={`site-theme ${styles.theme}`} suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: initializeTheme }} />
      <Header
        portfolioPage={pathname === "/portfolio" || pathname.startsWith("/portfolio/")}
        darkTheme={isDark}
        themeControl={
          <button
            type="button"
            className={styles.themeToggle}
            aria-label="Modo escuro"
            aria-pressed={isDark}
            title={isDark ? "Ativar modo claro" : "Ativar modo escuro"}
            onClick={toggleTheme}
          >
            <Sun className={styles.sun} size={17} aria-hidden="true" />
            <Moon className={styles.moon} size={17} aria-hidden="true" />
          </button>
        }
      />
      {children}
      <Footer />
    </div>
  );
}
