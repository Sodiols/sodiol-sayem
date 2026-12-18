import type { Metadata } from "next";
import type { Project } from "@/data/projects";
import { pages, site, type PagePath } from "./site-config";

export const absoluteUrl = (path: string) => new URL(path, site.origin).href;
export const caseUrl = (project: Project) => absoluteUrl(`/work/${project.slug}`);
export const caseTitle = (project: Project) =>
  `${project.name} — ${project.category} Development Case Study | ${site.name}`;
export const caseImage = (project: Project) => {
  const image = project.mockup ?? project.image;
  return { url: absoluteUrl(image.src), width: image.width, height: image.height, alt: project.alt };
};

type ShareInfo = {
  title: string;
  description: string;
  url: string;
  index: boolean;
  type: "website" | "article";
  image: { url: string; width: number; height: number; alt: string };
};

function metadata({ title, description, url, index, type, image }: ShareInfo): Metadata {
  const indexable = index && process.env.VERCEL_ENV !== "preview";
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: indexable
      ? { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 }
      : { index: false, follow: true },
    openGraph: {
      title, description, url, siteName: site.name, locale: site.locale, images: [image],
      ...(type === "article" ? { type, authors: [site.origin] } : { type }),
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export function pageMetadata(path: PagePath): Metadata {
  const page = pages[path];
  return metadata({
    ...page, type: "website", url: absoluteUrl(path),
    image: { url: absoluteUrl(`/images/og/${page.image}.png`), width: 1200, height: 630, alt: page.title },
  });
}

export function projectMetadata(project: Project): Metadata {
  return metadata({
    title: caseTitle(project), description: project.description, url: caseUrl(project),
    type: "article", index: true, image: caseImage(project),
  });
}
