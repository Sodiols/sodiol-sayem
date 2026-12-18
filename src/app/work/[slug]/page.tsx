import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projects } from "@/data/projects";
import { projectMetadata } from "@/lib/metadata";
import { projectGraph } from "@/lib/structured-data";
import { CaseStudyContent } from "@/components/home/CaseStudyContent";
import { SiteFooter } from "@/components/layout/SiteFooter";
import styles from "@/components/home/ProjectShowcase.module.css";
import { JsonLd } from "@/components/seo/JsonLd";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return projects.map(project => ({ slug: project.slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find(item => item.slug === slug);
  if (!project) notFound();
  return projectMetadata(project);
}
export default async function Work({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex(item => item.slug === slug);
  if (index < 0) notFound();
  const project = projects[index], next = projects[(index + 1) % projects.length];
  return <><JsonLd data={projectGraph(project)} />
    <main id="main" className={`${styles.caseStudy} ${styles.standalone}`}>
    <nav className={styles.caseTop} aria-label="Case study navigation"><Link href="/#work">← Selected work</Link><Link href="/#contact">Discuss a project ↗</Link></nav>
    <CaseStudyContent project={project} />
    <nav aria-label="Next case study"><Link className={styles.nextProject} href={`/work/${next.slug}`}>
      <span>Next project</span><strong translate="no">{next.name} <span aria-hidden="true">→</span></strong></Link></nav>
  </main><SiteFooter /></>;
}
