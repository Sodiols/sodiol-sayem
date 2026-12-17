"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { setLenis } from "@/lib/scroll";

gsap.registerPlugin(ScrollTrigger, SplitText);

function animateHome() {
  const all = gsap.utils.toArray<HTMLElement>;
  const entrance = (trigger: Element, start = "top 92%") => ({ trigger, start, once: true });
  const travel = (trigger: Element, end = "bottom top") => ({
    trigger, start: "top bottom", end, scrub: .45,
  });

  // Keep the poster's two ink layers aligned while the print lifts away.
  const poster = document.querySelector<HTMLElement>("[data-poster]");
  if (poster) {
    gsap.fromTo(poster, { "--exit": 0 }, {
      "--exit": 1, ease: "none",
      scrollTrigger: { trigger: "#home", start: "top top", end: "bottom top", scrub: .35 },
    });
  }

  all("[data-rise]").forEach((element, i) => {
    gsap.from(element, {
      y: 26, opacity: 0, duration: .76, ease: "power3.out",
      delay: element.matches("li") ? (i % 4) * .06 : 0,
      scrollTrigger: entrance(element, "top 96%"),
    });
  });
  all("[data-split]").forEach(heading => {
    SplitText.create(heading, {
      type: "lines,words", autoSplit: true,
      onSplit: split => gsap.from(split.words, {
        yPercent: 40, rotationX: -65, transformPerspective: 550, opacity: 0,
        transformOrigin: "50% 100%", duration: .88, ease: "power3.out", stagger: .046,
        scrollTrigger: entrance(heading),
      }),
    });
  });
  all("[data-print]").forEach(print => {
    gsap.fromTo(print, { yPercent: 14, rotation: -11 }, {
      yPercent: -8, rotation: 9, ease: "none", scrollTrigger: travel(print.parentElement!),
    });
    gsap.fromTo(print.querySelector("img"), { scale: 1.18 }, {
      scale: 1, ease: "none", scrollTrigger: travel(print.parentElement!),
    });
  });
  all("[data-sheet]").forEach((sheet, i) => {
    const side = i === 0 ? -1 : 1;
    gsap.from(sheet, {
      rotation: -side * 16, xPercent: -side * 18, yPercent: 35 - side * 18,
      ease: "power2.out", scrollTrigger: travel(sheet.parentElement!, "center 46%"),
    });
  });
  all("[data-letter]").forEach(letter => {
    gsap.from(letter, {
      y: 60, rotation: 4, transformOrigin: "0 0", duration: 1, ease: "power3.out",
      clearProps: "transform,transformOrigin", scrollTrigger: entrance(letter),
    });
  });
  all("[data-flight]").forEach(flight => {
    gsap.timeline({ scrollTrigger: entrance(flight) })
      .fromTo(flight.querySelector("path"), { strokeDasharray: 1, strokeDashoffset: 1 },
        { strokeDashoffset: 0, ease: "power1.inOut", duration: 1.15 })
      .from(flight.querySelector("g"), { x: -52, y: 44, opacity: 0, duration: .56, ease: "power3.out" }, "-=.28");
  });
  all("[data-columns]").forEach(columns => {
    gsap.from(columns.children, { opacity: 0, y: 34, duration: .8, stagger: .075, ease: "power3.out", scrollTrigger: entrance(columns) });
  });
  all("[data-signature]").forEach(brand => {
    gsap.from(brand.querySelector("svg"), {
      yPercent: 85, rotate: 6, duration: 1.2, ease: "expo.out", scrollTrigger: entrance(brand, "top 98%"),
    });
  });
}

export function ScrollMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const shell = document.querySelector<HTMLElement>("[data-intro]");
    const media = gsap.matchMedia();
    let lenis: Lenis | null = null;
    const raf = (time: number) => lenis?.raf(time*1000);

    const start = () => {
      media.add("(prefers-reduced-motion: no-preference)", () => {
        lenis = new Lenis({ lerp: .1, wheelMultiplier: .9 });
        lenis.on("scroll", ScrollTrigger.update);
        setLenis(lenis);
        gsap.ticker.add(raf);
        gsap.ticker.lagSmoothing(0);
        if (document.getElementById("home")) animateHome();
        return () => {
          gsap.ticker.remove(raf);
          lenis?.destroy();
          setLenis(null);
        };
      });
      ScrollTrigger.refresh();
    };
    if (shell?.dataset.intro === "complete") start();
    else window.addEventListener("sodiol:intro-complete", start, { once: true });

    // Images, fonts and the opened case study move things; keep trigger positions true.
    // A refresh restores the scroll position, so it waits for a smooth scroll (opening a case) to land.
    let pending = 0, lastScroll = 0;
    const onScroll = () => { lastScroll = performance.now(); };
    const refresh = () => {
      clearTimeout(pending);
      pending = window.setTimeout(() => performance.now() - lastScroll < 200 ? refresh() : ScrollTrigger.refresh(), 200);
    };
    const resized = new ResizeObserver(refresh);
    resized.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      resized.disconnect();
      window.removeEventListener("scroll", onScroll);
      clearTimeout(pending);
      window.removeEventListener("sodiol:intro-complete", start);
      media.revert();
    };
  }, [pathname]);

  return null;
}
