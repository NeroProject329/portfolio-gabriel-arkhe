import type { ReactNode } from "react";
import styles from "./Portfolio.module.css";

export default function PortfolioLayout({ children }: { children: ReactNode }) {
  return <main className={styles.page}>{children}</main>;
}
