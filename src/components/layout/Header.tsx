"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useState } from "react";
import { FaWhatsapp } from "react-icons/fa";
import styles from "./Header.module.css";

const WHATSAPP_URL =
  "https://wa.me/5511925995735?text=Ol%C3%A1%2C%20Gabriel.%20Quero%20criar%20um%20projeto%20digital%20premium.";

const navItems = [
  { label: "Início", href: "/" },
  { label: "Portfólio", href: "/portfolio" },
  { label: "Sobre", href: "/#sobre" },
  { label: "Processo", href: "/#processo" },
  { label: "Contato", href: "/#contato" },
];

const TOP_ZONE = 90;
const HIDE_DISTANCE = 54;
const REVEAL_DISTANCE = 18;

type HeaderProps = { portfolioPage: boolean; darkTheme: boolean; themeControl: ReactNode };

export function Header({ portfolioPage, darkTheme, themeControl }: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const reduceMotion = useReducedMotion();
  const activePage = portfolioPage ? "/portfolio" : "/";

  function closeMenu() {
    setIsOpen(false);
  }

  useEffect(() => {
    let lastY = Math.max(window.scrollY, 0);
    let direction = 0;
    let distance = 0;
    let frame: number | null = null;

    function updateHeader() {
      frame = null;
      const y = Math.max(window.scrollY, 0);
      const delta = y - lastY;
      const nextDirection = Math.sign(delta);
      lastY = y;

      if (nextDirection && nextDirection !== direction) {
        direction = nextDirection;
        distance = 0;
      }

      distance += Math.abs(delta);
      setIsScrolled(y > 0);

      if (isOpen || y < TOP_ZONE) {
        setIsHidden(false);
        distance = 0;
      } else if (direction > 0 && distance > HIDE_DISTANCE) {
        setIsHidden(true);
        distance = 0;
      } else if (direction < 0 && distance > REVEAL_DISTANCE) {
        setIsHidden(false);
        distance = 0;
      }
    }

    function onScroll() {
      if (frame === null) {
        frame = requestAnimationFrame(updateHeader);
      }
    }

    updateHeader();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const desktop = window.matchMedia("(min-width: 1024px)");
    desktop.addEventListener("change", closeMenu);
    return () => desktop.removeEventListener("change", closeMenu);
  }, [isOpen]);

  return (
    <header
      className={styles.header}
      data-current-theme={darkTheme ? "dark" : "light"}
      data-scrolled={isScrolled}
      data-hidden={isHidden && !isOpen}
      data-menu-open={isOpen}
    >
      <div className="pointer-events-auto mx-auto flex h-[92px] w-full max-w-[1760px] items-center justify-between px-5 sm:px-8 lg:px-[76px]">
        <Link href="/" onClick={closeMenu} className={styles.brand}>
          Gabriel Arkhé
        </Link>

        <nav className="hidden items-center gap-7 lg:flex xl:gap-12 2xl:gap-[60px]" aria-label="Navegação principal">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.href === activePage ? "page" : undefined}
              className={styles.navLink}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          {themeControl}
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
            className={`hidden h-12 items-center gap-3 rounded-[7px] border px-5 text-sm font-semibold sm:flex ${styles.whatsapp} ${styles.control}`}
          >
            <FaWhatsapp className="h-4 w-4" aria-hidden="true" />
            WhatsApp
          </a>

          <button
            type="button"
            aria-label={isOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={isOpen}
            aria-controls={isOpen ? "mobile-navigation" : undefined}
            onClick={() => setIsOpen((value) => !value)}
            className={`flex h-12 w-12 items-center justify-center rounded-lg border lg:hidden ${styles.control}`}
          >
            {isOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.nav
            id="mobile-navigation"
            data-lenis-prevent
            aria-label="Navegação principal"
            className={styles.mobileMenu}
            initial={{ opacity: 0, y: reduceMotion ? 0 : -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : -8 }}
            transition={{ duration: reduceMotion ? 0 : 0.22 }}
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.href === activePage ? "page" : undefined}
                onClick={closeMenu}
                className={styles.mobileLink}
              >
                {item.label}
              </Link>
            ))}
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
              className={styles.mobileWhatsapp}
            >
              <FaWhatsapp className="h-4 w-4" aria-hidden="true" />
              Falar no WhatsApp
            </a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
