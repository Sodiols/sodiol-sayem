import Image from "next/image";
import Link from "next/link";
import { projects } from "@/data/projects";
import styles from "./AboutSection.module.css";

const stores = projects.filter(({ slug }) => slug === "husnalogy" || slug === "tara");

export function AboutSection() {
  return (
    <div className={styles.profile}>
      <section id="about" className={styles.chapter} aria-labelledby="about-title">
        <figure className={styles.portrait} data-print>
          <div className={styles.photo}>
            <Image src="/images/sodiol-about.webp" alt="Sodiol Sayem sitting beside a tree in the sunlight" width={904} height={859} unoptimized />
          </div>
          <figcaption><span>Sodiol Sayem</span> Sylhet, Bangladesh</figcaption>
        </figure>
        <div className={styles.content}>
          <h2 id="about-title" className="chapter-label" tabIndex={-1} data-rise>About me</h2>
          <p className={styles.intro} data-split>I’m Sodiol Sayem, a full-stack developer based in Sylhet, Bangladesh.</p>
          <p className={styles.copy} data-rise>I care about what happens on both sides of the screen. On a storefront, I follow a purchase from the product page through checkout to the order the shop receives. In a chat app, I make sure only the right people can join a conversation.</p>
          <div className={styles.links} data-rise>
            <a href="#experience">See my experience <span aria-hidden="true">↓</span></a>
            <a href="#contact">Get in touch <span aria-hidden="true">↓</span></a>
          </div>
        </div>
      </section>

      <section id="experience" className={styles.chapter} aria-labelledby="experience-title">
        <div className={styles.content}>
          <h2 id="experience-title" className="chapter-label" data-rise>Experience</h2>
          <h3 className={styles.role} data-split>Senior Developer</h3>
          <div className={styles.jobMeta} data-rise>
            <p>Meka Agency</p>
            <p><time dateTime="2026-07-01">July 2026</time> – present</p>
          </div>
          <p className={styles.copy} data-rise>I was the sole developer on Husnalogy and TARA. I built the customer-facing storefronts and the systems the shops use to manage products and orders.</p>
          <ul aria-label="Case studies from Meka Agency" className={styles.cases}>
            {stores.map(({ name, slug }) => (
              <li key={slug} data-rise>
                <Link href={`/work/${slug}`}>
                  <span>{name}</span>
                  <span className={styles.action}>Case study <span aria-hidden="true">→</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.stack} aria-hidden="true">
          {stores.map(({ slug, image }) => (
            <div key={slug} data-sheet>
              <Image src={image} alt="" unoptimized draggable={false} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
