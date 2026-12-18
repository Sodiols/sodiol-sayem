import { socialProfiles } from "@/data/navigation";
import { projects, type Project } from "@/data/projects";
import { absoluteUrl, caseImage, caseTitle, caseUrl } from "./metadata";
import { pages, site } from "./site-config";

const home = absoluteUrl("/");
const author = {
  "@type": "Person", "@id": absoluteUrl("/#person"), name: site.name, url: home,
};
const website = {
  "@type": "WebSite", "@id": absoluteUrl("/#website"), url: home,
  name: site.name, inLanguage: "en", author: { "@id": author["@id"] },
};

function graph(...nodes: object[]) {
  return { "@context": "https://schema.org", "@graph": [website, ...nodes] };
}

function webPage(url: string, title: string, description: string) {
  return {
    "@type": "WebPage", "@id": url + "#webpage", name: title, url, description,
    inLanguage: "en", isPartOf: { "@id": website["@id"] }, author: { "@id": author["@id"] },
  };
}

function breadcrumbs(url: string, name: string) {
  return {
    "@type": "BreadcrumbList", "@id": url + "#breadcrumbs",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: home },
      { "@type": "ListItem", position: 2, name, item: url },
    ],
  };
}

export function profileGraph() {
  const person = {
    ...author, description: site.description, image: absoluteUrl("/images/sodiol-hero.webp"),
    jobTitle: "Senior Developer", worksFor: { "@type": "Organization", name: "Meka Agency" },
    homeLocation: {
      "@type": "Place", name: "Sylhet, Bangladesh",
      address: { "@type": "PostalAddress", addressLocality: "Sylhet", addressCountry: "BD" },
    },
    knowsAbout: ["Full-stack web development", "E-commerce development", "Next.js", "React", "TypeScript", "Supabase", "PostgreSQL", "Tailwind CSS"],
    sameAs: Object.values(socialProfiles).map(profile => profile.url).filter(Boolean),
  };
  const work = {
    "@type": "ItemList", "@id": absoluteUrl("/#work"), name: "Selected work",
    numberOfItems: projects.length,
    itemListElement: projects.map((project, index) => ({
      "@type": "ListItem", position: index + 1,
      item: {
        "@type": "Article", "@id": caseUrl(project) + "#article", url: caseUrl(project),
        headline: caseTitle(project), name: project.name, description: project.summary,
        image: caseImage(project).url, author: { "@id": person["@id"] },
      },
    })),
  };
  return graph(person, {
    ...webPage(home, site.title, site.description), "@type": "ProfilePage",
    mainEntity: { "@id": person["@id"] }, mentions: { "@id": work["@id"] },
  }, work);
}

export function projectGraph(project: Project) {
  const url = caseUrl(project);
  const page = webPage(url, caseTitle(project), project.description);
  const trail = breadcrumbs(url, project.name);
  const article = {
    "@type": "Article", "@id": url + "#article", url, headline: page.name,
    description: project.description, image: caseImage(project).url,
    mainEntityOfPage: { "@id": page["@id"] }, inLanguage: "en",
    author: { "@id": author["@id"] }, articleSection: project.category,
    keywords: project.technologies,
    // The live application and the article describing it have different identities.
    about: { "@type": "CreativeWork", name: project.name, url: project.href, description: project.summary },
  };
  return graph(author, {
    ...page, mainEntity: { "@id": article["@id"] }, breadcrumb: { "@id": trail["@id"] },
  }, article, trail);
}

export type Question = { question: string; answer: string };

export function editorialGraph(path: "/privacy-policy" | "/faq", questions?: readonly Question[]) {
  const url = absoluteUrl(path);
  const { title, description } = pages[path];
  const trail = breadcrumbs(url, path === "/faq" ? "FAQ" : "Privacy Policy");
  return graph(author, {
    ...webPage(url, title, description), breadcrumb: { "@id": trail["@id"] },
    ...(questions && {
      "@type": "FAQPage",
      mainEntity: questions.map(({ question, answer }) => ({
        "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    }),
  }, trail);
}
