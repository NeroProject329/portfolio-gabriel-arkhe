import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { projectPath, projects } from "@/lib/projects";
import styles from "../Portfolio.module.css";

type ProjectPageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();

  return {
    title: `${project.title} | Gabriel Arkhé`,
    description: project.description,
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const index = projects.findIndex((item) => item.slug === slug);
  const project = projects[index];
  if (!project) notFound();

  const nextProject = projects[(index + 1) % projects.length];

  return (
    <article className={`${styles.shell} ${styles.detail}`}>
      <Link className={styles.back} href="/portfolio">
        <ArrowLeft size={17} aria-hidden="true" /> Todos os projetos
      </Link>
      <header className={styles.detailHeading}>
        <h1>{project.title}</h1>
        <p>{project.category}</p>
      </header>
      <figure className={styles.preview}>
        <a href={project.image} target="_blank" rel="noreferrer" className={styles.previewLink}>
          <Image
            src={project.image}
            alt={`Prévia da interface de ${project.title}`}
            width={1448}
            height={1086}
            sizes="(max-width: 1450px) 94vw, 1400px"
            loading="eager"
            fetchPriority="high"
          />
          <span>Ampliar prévia <ArrowUpRight size={15} aria-hidden="true" /></span>
        </a>
      </figure>
      <section className={styles.description} aria-labelledby="sobre-o-projeto">
        <h2 id="sobre-o-projeto">Sobre o projeto</h2>
        <div>
          <p>{project.description}</p>
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noreferrer" className={styles.back}>
              Visitar o site <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          )}
        </div>
      </section>
      <Link href={projectPath(nextProject.slug)} className={styles.next}>
        <div>
          <p>Próximo projeto</p>
          <h2>{nextProject.title}</h2>
        </div>
        <ArrowRight aria-hidden="true" />
      </Link>
    </article>
  );
}
