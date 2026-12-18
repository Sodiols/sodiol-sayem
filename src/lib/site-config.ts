const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
if (!configuredUrl && process.env.NODE_ENV === "production") {
  throw new Error("Set NEXT_PUBLIC_SITE_URL to the canonical HTTPS production origin before building.");
}
const origin = new URL(configuredUrl || "http://localhost:3200");
if (origin.username || origin.password || origin.search || origin.hash || origin.pathname !== "/" ||
    (process.env.NODE_ENV === "production" && origin.protocol !== "https:")) {
  throw new Error("NEXT_PUBLIC_SITE_URL must be a plain HTTPS origin without a path or credentials.");
}
export const site = {
  origin: origin.origin,
  name: "Sodiol Sayem",
  title: "Sodiol Sayem | Full-Stack Developer in Sylhet, Bangladesh",
  description: "Sodiol Sayem is a full-stack developer in Sylhet, Bangladesh. Explore his e-commerce, esports and real-time chat projects built with Next.js and Supabase.",
  locale: "en_US",
} as const;

// The same registry drives metadata, sitemap and analytics' safe route names.
export const pages = {
  "/": { title: site.title, description: site.description, image: "home", index: true },
  "/faq": { title: "Frequently Asked Questions | Sodiol Sayem", description: "Learn how Sodiol Sayem builds storefronts and web apps, which tools he uses, what he built at Meka Agency and how to discuss a project.", image: "faq", index: true },
  "/privacy-policy": { title: "Privacy Policy | Sodiol Sayem", description: "Learn how Sodiol Sayem’s portfolio website handles contact form information, analytics, cookies, and privacy preferences.", image: "privacy", index: true },
  "/thank-you": { title: "Message Received | Sodiol Sayem", description: "Confirmation page for project inquiries sent through Sodiol Sayem’s portfolio.", image: "thank-you", index: false },
} as const;
export type PagePath = keyof typeof pages;
