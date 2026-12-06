"use client";

import { useRef } from "react";
import { ArrowRight, LockKeyhole, TrendingUp, Zap } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import {
  motion,
  useScroll,
  useTransform,
} from "motion/react";
import stageStyles from "@/components/three/HeroSaturn.module.css";
import { HeroSaturn } from "@/components/three/HeroSaturn";
import { Button } from "@/components/ui/Button";
import details from "./HeroDetails.module.css";

const WHATSAPP_URL =
  "https://wa.me/5511925995735?text=Ol%C3%A1%2C%20Gabriel.%20Quero%20criar%20um%20projeto%20digital%20premium.";

const heroTitleLines = [
  "Sites, lojas e sistemas",
  "criados para vender mais",
  "com design, tecnologia",
  "e performance.",
];

const features = [
  {
    label: "Performance",
    icon: Zap,
  },
  {
    label: "Segurança",
    icon: LockKeyhole,
  },
  {
    label: "Escalabilidade",
    icon: TrendingUp,
  },
];

const trustItems = ["Nexora", "Lumina", "Verdade", "Pixora", "Núcleo"];

const smoothEase: [number, number, number, number] = [0.16, 1, 0.3, 1];

const revealContainer = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.075,
      delayChildren: 0.12,
    },
  },
};

const lineReveal = {
  hidden: {
    y: "112%",
    opacity: 0,
    rotateX: -18,
    filter: "blur(16px)",
  },
  show: {
    y: "0%",
    opacity: 1,
    rotateX: 0,
    filter: "blur(0px)",
    transition: {
      duration: 1.05,
      ease: smoothEase,
    },
  },
};

export function HeroSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const contentY = useTransform(scrollYProgress, [0, 0.82], [0, -92]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);

  const backgroundWordY = useTransform(scrollYProgress, [0, 1], [0, -130]);
  const backgroundWordScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const backgroundWordOpacity = useTransform(
    scrollYProgress,
    [0, 0.52],
    [0.13, 0],
  );

  const smokeOpacity = useTransform(scrollYProgress, [0, 0.6], [0.72, 0.2]);
  const scrollCueOpacity = useTransform(scrollYProgress, [0, 0.16], [1, 0]);

  return (
    <section
      ref={sectionRef}
      id="inicio"
      data-header-theme="dark"
      className={`hero-section relative min-h-[100svh] overflow-hidden bg-[#030303] text-white ${stageStyles.hero} ${details.theme}`}
    >
      <div className={details.backdrop} aria-hidden="true" />

      <div className="grain-overlay" />
      <div className="hero-cinematic-vignette" />

      <div
        className="pointer-events-none absolute left-1/2 top-[16%] z-[1] hidden -translate-x-1/2 select-none text-center font-display text-[clamp(8rem,13.5vw,17rem)] font-normal uppercase leading-[0.72] tracking-[-0.085em] text-white lg:block"
        aria-hidden="true"
      >
        <motion.div
          initial={{ opacity: 0, y: 44, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.2, delay: 0.05, ease: smoothEase }}
          style={{
            y: backgroundWordY,
            scale: backgroundWordScale,
            opacity: backgroundWordOpacity,
          }}
          className="hero-background-word"
        >

        </motion.div>
      </div>

      <motion.span
        className="hero-smoke-light"
        aria-hidden="true"
        style={{ opacity: smokeOpacity }}
      />

      <motion.span className="hero-smoke-haze" aria-hidden="true" />
      <div className={details.stars} aria-hidden="true" />

      <div className="relative mx-auto flex min-h-[100svh] w-full max-w-[1760px] flex-col px-5 pb-10 pt-[122px] sm:px-8 lg:px-[76px] lg:pt-[112px]">
        <div className="grid flex-1 items-center gap-8 lg:grid-cols-[0.73fr_1.27fr] lg:gap-0">
          <motion.div
            style={{ y: contentY, opacity: contentOpacity }}
            className="relative z-40 max-w-[700px] pt-0 lg:pl-[0px] lg:pt-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 18, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.78, ease: smoothEase }}
              className="mb-7 hidden items-center gap-3 overflow-hidden text-[10px] font-semibold uppercase tracking-[0.55em] text-[color:var(--site-muted)] sm:flex"
            >
              <motion.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: 0.85,
                  delay: 0.16,
                  ease: smoothEase,
                }}
                className={`h-px w-10 origin-left ${details.eyebrowRule}`}
              />

              Studio digital premium
            </motion.div>

            <motion.h1
              variants={revealContainer}
              initial="hidden"
              animate="show"
              className="font-display max-w-[630px] text-[clamp(3.05rem,3.45vw,4.95rem)] font-normal leading-[0.98] tracking-[-0.055em] text-white"
            >
              {heroTitleLines.map((line, index) => (
                <span
                  key={line}
                  className="hero-title-mask block overflow-hidden [perspective:900px]"
                >
                  <motion.span
                    variants={lineReveal}
                    className="block will-change-transform"
                  >
                    {index === 0 ? (
                      <span className={details.shortUnderline}>{line}</span>
                    ) : index === heroTitleLines.length - 1 ? (
                      <span className={details.longUnderline}>{line}</span>
                    ) : line}
                  </motion.span>
                </span>
              ))}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 28, filter: "blur(12px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{
                duration: 0.86,
                delay: 0.45,
                ease: smoothEase,
              }}
              className="mt-7 max-w-[520px] text-[16px] leading-[1.6] tracking-[-0.02em] text-white/58 lg:text-[17px]"
            >
              Soluções digitais completas que unem estratégia, experiência e
              código de <span className={details.accent}>alta performance</span>.
            </motion.p>

            <motion.div
              variants={revealContainer}
              initial="hidden"
              animate="show"
              className="mt-9 flex flex-col gap-4 sm:flex-row"
            >
              <motion.div variants={lineReveal}>
                <Button
                  href="/portfolio"
                  variant="light"
                  data-hero-primary
                  className="sm:min-w-[222px]"
                >
                  Ver portfólio
                  <ArrowRight className="h-4 w-4 transition duration-300 group-hover:translate-x-1" />
                </Button>
              </motion.div>

              <motion.div variants={lineReveal}>
                <Button
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  variant="outline"
                  data-hero-secondary
                  className="sm:min-w-[255px]"
                >
                  <FaWhatsapp className="h-5 w-5" />
                  Falar no WhatsApp
                </Button>
              </motion.div>
            </motion.div>

            <motion.div
              initial="hidden"
              animate="show"
              variants={{
                hidden: {},
                show: {
                  transition: {
                    staggerChildren: 0.075,
                    delayChildren: 0.66,
                  },
                },
              }}
              className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4 text-white/48 sm:gap-x-9"
            >
              {features.map((feature, index) => {
                const Icon = feature.icon;

                return (
                  <motion.div
                    key={feature.label}
                    variants={{
                      hidden: {
                        opacity: 0,
                        y: 18,
                        filter: "blur(8px)",
                      },
                      show: {
                        opacity: 1,
                        y: 0,
                        filter: "blur(0px)",
                        transition: {
                          duration: 0.72,
                          ease: smoothEase,
                        },
                      },
                    }}
                    className="flex items-center gap-3"
                  >
                    <Icon className={`h-5 w-5 ${details.accent}`} aria-hidden="true" />

                    <span className="text-[15px] font-medium tracking-[-0.02em] sm:text-[16px]">
                      {feature.label}
                    </span>

                    {index < features.length - 1 && (
                      <span className="ml-3 hidden h-5 w-px bg-white/10 sm:block" />
                    )}
                  </motion.div>
                );
              })}
            </motion.div>
          </motion.div>

          <HeroSaturn />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24, filter: "blur(12px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{
            duration: 0.82,
            delay: 0.92,
            ease: smoothEase,
          }}
          style={{ opacity: scrollCueOpacity }}
          className="hero-scroll-cue pointer-events-none absolute bottom-8 left-1/2 z-40 hidden -translate-x-1/2 flex-col items-center gap-3 text-white/34 lg:flex"
          aria-hidden="true"
        >
          

        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.8,
            delay: 1.02,
            ease: smoothEase,
          }}
          className="relative z-30 mx-auto mt-3 w-full max-w-[900px] lg:-mt-3"
        >
          <div className="mb-5 flex items-center gap-5 text-center">
            <motion.span
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{
                duration: 1,
                delay: 1.02,
                ease: smoothEase,
              }}
              className={`h-[0.5px] flex-1 origin-right ${details.eyebrowRule}`}
            />

            <span className="text-[10px] font-semibold uppercase tracking-[0.5em] text-[color:var(--site-muted)]">
              Confiança de marcas que inovam
            </span>

            <motion.span
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{
                duration: 1,
                delay: 1.02,
                ease: smoothEase,
              }}
              className={`h-[0.5px] flex-1 origin-left ${details.eyebrowRule}`}
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 sm:gap-x-12">
            {trustItems.map((item, index) => (
              <motion.div
                key={item}
                initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{
                  duration: 0.65,
                  delay: 1.12 + index * 0.08,
                  ease: smoothEase,
                }}
                className="flex items-center gap-3 text-[13px] font-semibold uppercase tracking-[0.22em] text-[color:var(--site-muted)]"
              >
                <span className="h-5 w-5 rounded-[5px] border border-[color:var(--site-line)] bg-[color:var(--home-card)]" aria-hidden="true" />
                {item}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}