import { projects } from "@/data/projects";
import { absoluteUrl, caseUrl } from "@/lib/metadata";
import { site } from "@/lib/site-config";

export const dynamic = "force-static";

export function GET() {
  const text = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    "## Portfolio",
    "",
    `- [Sodiol Sayem](${absoluteUrl("/")}): Profile and selected work.`,
    `- [Experience](${absoluteUrl("/#experience")}): Senior Developer at Meka Agency since July 2026.`,
    `- [Toolkit](${absoluteUrl("/#skills")}): Frontend, backend and development tools.`,
    "",
    "## Development case studies",
    "",
    ...projects.map(project => `- [${project.name}](${caseUrl(project)}): ${project.summary}`),
    "",
    "## Working together",
    "",
    `- [Frequently asked questions](${absoluteUrl("/faq")}): Project scope, process and technologies.`,
    `- [Contact](${absoluteUrl("/#contact")}): Project inquiries.`,
    "",
  ].join("\n");
  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" },
  });
}
