import type { Metadata } from "next";
import { PortfolioGallery } from "./PortfolioGallery";
import styles from "./Portfolio.module.css";

export const metadata: Metadata = {
  title: "Portfólio | Gabriel Arkhé",
  description: "Explore os projetos de Gabriel Arkhé em design e desenvolvimento de sites, lojas virtuais e sistemas.",
};

export default function PortfolioPage() {
  return (
    <div className={styles.shell}>
      <header className={styles.intro}>
        <h1>Portfólio<span>.</span></h1>
        <p>Sites, lojas e sistemas criados por Gabriel Arkhé.</p>
      </header>
      <PortfolioGallery />
    </div>
  );
}
