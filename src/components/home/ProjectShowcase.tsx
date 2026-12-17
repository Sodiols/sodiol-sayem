"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { projects } from "@/data/projects";
import { projectMedia } from "@/data/projectMedia";
import { ProjectImage } from "./ProjectImage";
import { ProjectFilm } from "./ProjectFilm";
import { mountWorkStage } from "./workStage";
import styles from "./ProjectShowcase.module.css";
import { trackEvent } from "@/lib/analytics";
import { scrollToY } from "@/lib/scroll";

export function ProjectShowcase() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const orbit = useRef<ReturnType<typeof mountWorkStage> | null>(null);
  const [current, setCurrent] = useState(0);
  const [visible, setVisible] = useState(false);
  const [motion, setMotion] = useState(false);
  const item = projects[current];
  const router = useRouter();

  useEffect(() => {
    const shell = root.current!.closest<HTMLElement>("[data-intro]");
    const restoration = window.history.scrollRestoration;
    const startsAtTop = ["", "#home", "#main"].includes(window.location.hash);
    if (shell?.dataset.intro !== "complete" && startsAtTop) {
      window.history.scrollRestoration = "manual";
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    // Old in-page case links (#case-slug) now live on their own pages.
    const legacy = projects.find(item => window.location.hash === `#case-${item.slug}`);
    if (legacy) router.replace(`/work/${legacy.slug}`);
    const onIntroComplete = () => {
      window.history.scrollRestoration = restoration;
      if (startsAtTop) window.scrollTo({ top: 0, behavior: "instant" });
      else if (!legacy) {
        // A cold fragment navigation can start before the sticky layout and
        // Lenis have measured the page. Finish it after the intro releases.
        const target = document.getElementById(window.location.hash.slice(1));
        target?.scrollIntoView({ behavior: "instant" });
      }
    };
    if (shell?.dataset.intro !== "complete") window.addEventListener("sodiol:intro-complete", onIntroComplete, { once: true });
    return () => {
      window.history.scrollRestoration = restoration;
      window.removeEventListener("sodiol:intro-complete", onIntroComplete);
    };
  }, [router]);

  useLayoutEffect(() => {
    const section = root.current!;
    const view = stage.current!;
    const media = window.matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 500px)");
    const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const capable = CSS.supports("perspective", "1px") && CSS.supports("position", "sticky")
      && (device.deviceMemory ?? 4) > 2 && !device.connection?.saveData;
    function setup() {
      const bounds = section.getBoundingClientRect();
      const wasPinned = orbit.current && bounds.top <= 0 && bounds.bottom >= view.clientHeight;
      orbit.current?.destroy();
      const enabled = capable && media.matches;
      section.toggleAttribute("data-static", !enabled);
      section.toggleAttribute("data-orbit", enabled);
      orbit.current = enabled ? mountWorkStage(section, view, setCurrent) : null;
      if (!enabled && wasPinned) section.scrollIntoView({ behavior: "instant" });
      setMotion(enabled);
    }
    setup();
    media.addEventListener("change", setup);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= .65), { threshold: .65 });
    observer.observe(view);
    return () => {
      media.removeEventListener("change", setup);
      observer.disconnect();
      orbit.current?.destroy();
      orbit.current = null;
    };
  }, []);

  const seen = useRef(new Set<string>());
  useEffect(() => {
    if (!visible || seen.current.has(item.slug)) return;
    seen.current.add(item.slug);
    trackEvent("project_view", item.slug);
  }, [visible, item]);

  function select(index: number) {
    if (orbit.current) orbit.current.select(index);
    else setCurrent(index);
  }

  return <section ref={root} id="work" className={styles.work} aria-labelledby="work-title" data-scene="0.22">
    <div className={styles.stage} ref={stage} data-active={current}>
      <div className={styles.room}>
        <div className={styles.lighting} aria-hidden="true">
          {projects.map((project, index) =>
            <div key={project.slug} data-lit={index === current}
              style={{ "--light-color": projectMedia[project.slug]?.light } as CSSProperties} />)}
        </div>
        <div className={styles.floor} data-floor aria-hidden="true" />
        <header className={styles.head}>
          <h2 id="work-title">Selected work</h2>
          <a href="#about" className={styles.skipWork} onClick={event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            const about = document.getElementById("about");
            if (!about) return;
            // A layout refresh on return from a case can cancel a native smooth
            // scroll. Use the same scroller as the project controls.
            event.preventDefault();
            if (location.hash !== "#about") history.pushState(null, "", "#about");
            about.querySelector("h2")?.focus({ preventScroll: true });
            const inset = parseFloat(getComputedStyle(about).scrollMarginTop)
              + parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
            scrollToY(about.getBoundingClientRect().top + window.scrollY - inset);
          }}>About <span aria-hidden="true">↓</span></a>
        </header>
        <div className={styles.camera} data-camera>
          {projects.map((project, index) => {
            const active = index === current;
            const video = projectMedia[project.slug]?.video;
            return <div key={project.slug} data-screen={project.slug} data-front={active}
              className={styles.screen}
              style={{ "--reflection": `url("${(project.mockup ?? project.image).src}")` } as CSSProperties}>
              <ProjectImage project={project} />
              {active ? <>
                <Link className={styles.hit} tabIndex={-1} draggable={false}
                  href={`/work/${project.slug}`} prefetch={false}
                  aria-label={`Read the ${project.name} case study`}
                  onClick={() => trackEvent("case_study_open", project.slug)} />
                {visible && motion && video && <ProjectFilm video={video} />}
              </> :
                <button type="button" className={styles.hit} tabIndex={-1}
                  aria-label={`Bring ${project.name} to the front`} onClick={() => select(index)} />}
            </div>;
          })}
        </div>
        <div className={styles.credits}>
          <div className={styles.caption} aria-live="polite" aria-atomic="true">
            {projects.map((project, index) =>
              <div key={project.slug} aria-hidden={index !== current}>
                <h3 translate="no" aria-label={project.name}>
                  {Array.from(project.name, (letter, i) =>
                    <span key={i} aria-hidden="true" style={{ "--order": i } as CSSProperties}>{letter}</span>)}
                </h3>
                <p>{projectMedia[project.slug]?.category ?? project.category}</p>
              </div>)}
          </div>
          <nav aria-label="Projects" data-project-nav className={styles.index}>
            {projects.map((project, index) =>
              <button type="button" key={project.slug} data-project-index={project.name}
                aria-label={`Show ${project.name}`} aria-pressed={index === current}
                onKeyDown={event => {
                  const target = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: projects.length - 1 }[event.key];
                  if (target === undefined) return;
                  event.preventDefault();
                  const next = Math.max(0, Math.min(target, projects.length - 1));
                  event.currentTarget.parentElement?.querySelectorAll("button")[next]?.focus({ preventScroll: true });
                  select(next);
                }}
                onClick={() => select(index)}>
                {String(index + 1).padStart(2, "0")}
              </button>)}
          </nav>
          <div className={styles.actions}>
            <Link href={`/work/${item.slug}`} aria-label={`View project, ${item.name} case study`}
              onClick={() => trackEvent("case_study_open", item.slug)}>
              View project <span aria-hidden="true">→</span>
            </Link>
            <a href={item.href} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("live_site_click", item.slug)}>
              Live site <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
        <noscript>
          <nav aria-label="All case studies" className={styles.directory}>
            {projects.map(project => <a key={project.slug} href={`/work/${project.slug}`}>{project.name}</a>)}
          </nav>
        </noscript>
      </div>
    </div>
  </section>;
}
