import Link from "next/link";
import { EditorialPage } from "@/components/pages/EditorialPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageMetadata } from "@/lib/metadata";
import { editorialGraph, type Question } from "@/lib/structured-data";
import styles from "@/components/pages/EditorialPage.module.css";

export const metadata = pageMetadata("/faq");

const questions: (Question & { link?: { href: string; text: string } })[] = [
  {
    question: "Who is Sodiol Sayem?",
    answer: "I’m a full-stack developer based in Sylhet, Bangladesh. I’ve worked as a Senior Developer at Meka Agency since July 2026.",
    link: { href: "/#experience", text: "See my experience" },
  },
  {
    question: "What kind of projects do you work on?",
    answer: "I build online stores and web applications. My projects include Husnalogy and TARA, the Epic Elites esports site and publishing dashboard, and PriChat, a real-time chat app with browser calls.",
    link: { href: "/#work", text: "Explore selected work" },
  },
  {
    question: "Do you handle both frontend and backend development?",
    answer: "Yes. For an online store, I build the pages customers use and the systems that check prices, track inventory and process orders. For PriChat, I built the chat interface and connected it to authentication, room access rules and live messages.",
    link: { href: "/work/prichat", text: "Read the PriChat case study" },
  },
  {
    question: "What was your role on Husnalogy and TARA?",
    answer: "I was the sole developer on both stores at Meka Agency. I built Husnalogy’s product editor and order workflow, and TARA’s catalogue filters, checkout and inventory tools.",
  },
  {
    question: "What technologies do you use?",
    answer: "All four featured projects use TypeScript, React, Next.js, Tailwind CSS, Supabase and PostgreSQL. I also used Konva for Husnalogy’s design editor and WebRTC for PriChat’s calls.",
    link: { href: "/#skills", text: "View my toolkit" },
  },
  {
    question: "Can you work on an existing website?",
    answer: "Yes. Share the current site and what you want to change. Reviewing the code helps me identify what can stay and what needs to change.",
  },
  {
    question: "Can you build a website from an idea?",
    answer: "Yes. Start with who the site is for and what people should be able to do. We can use that to define the first version and plan the design and development work.",
  },
  {
    question: "How long does a website project take?",
    answer: "The timeline depends on the features, content and integrations. A catalogue with checkout and inventory management takes more work than a site with a few information pages. I can estimate the timing once we agree on the scope.",
  },
  {
    question: "How can I contact you about a project?",
    answer: "Use the contact form on my homepage. Include your name, email address and a short description of what you want to build or improve.",
    link: { href: "/#contact", text: "Open the contact form" },
  },
];

export default function FAQ() {
  return (
    <>
      <JsonLd data={editorialGraph("/faq", questions)} />
      <EditorialPage label="FAQ / THE DETAILS" title="A few good questions." description="Working with Sodiol Sayem, a full-stack developer in Sylhet, Bangladesh.">
        <div className={styles.faq}>
          {questions.map(({ question, answer, link }) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}{link && <> <Link href={link.href}>{link.text}</Link></>}</p>
            </details>
          ))}
        </div>
      </EditorialPage>
    </>
  );
}
