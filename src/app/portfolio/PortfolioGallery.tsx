"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { projectCategories, projectPath, projects } from "@/lib/projects";
import styles from "./Portfolio.module.css";

const filters = ["Todos", ...projectCategories] as const;

export function PortfolioGallery() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("Todos");
  const visibleProjects = filter === "Todos"
    ? projects
    : projects.filter((project) => project.category === filter);

  return (
    <section aria-label="Galeria de projetos">
      <div className={styles.toolbar}>
        <div className={styles.filters} role="group" aria-label="Filtrar por categoria">
          {filters.map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={filter === category}
              aria-controls="portfolio-projects"
              onClick={() => setFilter(category)}
            >
              {category}
            </button>
          ))}
        </div>
        <p role="status" className={styles.count}>
          {visibleProjects.length} {visibleProjects.length === 1 ? "projeto" : "projetos"}
        </p>
      </div>
      <ul className={styles.grid} id="portfolio-projects">
        {visibleProjects.map((project, index) => (
          <li key={project.slug}>
            <Link href={projectPath(project.slug)} className={styles.project} aria-labelledby={project.slug}>
              <div className={styles.cover}>
                <Image
                  src={project.image}
                  alt=""
                  fill
                  sizes="(max-width: 560px) 92vw, (max-width: 1000px) 46vw, (max-width: 1450px) 31vw, 450px"
                  loading={index < 3 ? "eager" : "lazy"}
                  fetchPriority={index === 0 ? "high" : undefined}
                />
              </div>
              <div className={styles.caption}>
                <div>
                  <p>{project.category}</p>
                  <h2 id={project.slug}>{project.title}</h2>
                </div>
                <ArrowUpRight aria-hidden="true" />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
