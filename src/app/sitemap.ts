import type { MetadataRoute } from "next";
import { pages } from "@/lib/site-config";
import { absoluteUrl, caseImage, caseUrl } from "@/lib/metadata";
import { projects } from "@/data/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const portraits = ["/images/sodiol-hero.webp", "/images/sodiol-about.webp"].map(absoluteUrl);
  const cases = projects.map(project => ({
    url: caseUrl(project),
    images: [caseImage(project).url],
  }));

  return [
    ...Object.entries(pages).filter(([, page]) => page.index).map(([path]) => ({
      url: absoluteUrl(path),
      ...(path === "/" && { images: [...portraits, ...cases.flatMap(item => item.images)] }),
    })),
    ...cases,
  ];
}
