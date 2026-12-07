import type { Metadata } from "next";
import { HomePreloader } from "@/components/layout/HomePreloader";
import { HeroSection } from "@/components/sections/HeroSection";
import { ManifestoSection } from "@/components/sections/ManifestoSection";
import { FeaturedProjectsSection } from "@/components/sections/FeaturedProjectsSection";
import { Showcase3DSection } from "@/components/sections/Showcase3DSection";
import { CreationProcessSection } from "@/components/sections/CreationProcessSection";
import { AboutGabrielSection } from "@/components/sections/AboutGabrielSection";
import { CallToActionSection } from "@/components/sections/CallToActionSection";
const siteName = "Arkhé";
const siteUrl = "https://www.byarkhe.com/";
const title = "Arkhé | Sites, lojas e sistemas por Gabriel Arkhé";
const description =
  "A Arkhé desenvolve sites, lojas virtuais, landing pages e sistemas sob medida. Conheça o portfólio de Gabriel Arkhé.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: siteUrl },
  openGraph: {
    title,
    description,
    url: siteUrl,
    siteName,
    locale: "pt_BR",
    type: "website",
  },
};

const website = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: siteName,
  alternateName: ["Gabriel Arkhé", "By Arkhé"],
  url: siteUrl,
};

export default function Home() {
  return (
    <main className="home-page">
      <HomePreloader />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(website).replace(/</g, "\\u003c"),
        }}
      />
      <HeroSection />
      <ManifestoSection />
      <FeaturedProjectsSection />
      <Showcase3DSection />
      <CreationProcessSection />
      <AboutGabrielSection />
      <CallToActionSection />
    </main>
  );
}