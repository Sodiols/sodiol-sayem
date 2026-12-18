import { Hero } from "@/components/home/Hero";
import { ProjectShowcase } from "@/components/home/ProjectShowcase";
import { Toolboard } from "@/components/home/Toolboard";
import { AboutSection } from "@/components/home/AboutSection";
import { ContactSection } from "@/components/home/ContactSection";
import { SiteFooter } from "@/components/layout/SiteFooter";
import type { Viewport } from "next";
import { pageMetadata } from "@/lib/metadata";
import { profileGraph } from "@/lib/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata = pageMetadata("/");

export const viewport: Viewport = { themeColor: "#e5e8ce" };

export default function Home() {
  return <>
    <JsonLd data={profileGraph()} />
    <main id="main">
      <Hero />
      <ProjectShowcase />
      <AboutSection />
      <Toolboard />
      <ContactSection />
    </main>
    <SiteFooter invite={false} />
  </>;
}
