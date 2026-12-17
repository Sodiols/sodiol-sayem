"use client";

import { useEffect, useRef, useState } from "react";
import type { ProjectVideo } from "@/data/projectMedia";
import styles from "./ProjectShowcase.module.css";

// Mounted for the visible foreground screen only. Leave its poster underneath
// until the browser has a decoded frame, including when autoplay is blocked.
export function ProjectFilm({ video }: { video: ProjectVideo }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<"loading" | "playing" | "paused" | "blocked" | "failed">("loading");
  const userPaused = useRef(false);

  useEffect(() => {
    const element = ref.current!;
    let disposed = false;
    function sync() {
      if (document.hidden || userPaused.current) {
        element.pause();
        return;
      }
      if (!element.hasAttribute("src")) element.src = video.src;
      element.play().catch(error => {
        if (disposed || error.name === "AbortError") return;
        setStatus(error.name === "NotAllowedError" ? "blocked" : "failed");
      });
    }
    // Pass over intermediate projects during a quick jump without requesting their files.
    const timer = window.setTimeout(sync, 220);
    document.addEventListener("visibilitychange", sync);
    return () => {
      disposed = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
      element.pause();
      element.removeAttribute("src");
      element.load();
    };
  }, [video.src]);

  return <>
    <video ref={ref} className={styles.film} muted loop playsInline preload="none"
      aria-label={video.description} data-ready={status === "playing" || status === "paused"}
      onPlaying={() => setStatus("playing")} onError={() => setStatus("failed")} />
    {status !== "failed" && status !== "loading" &&
      <button className={styles.playback} type="button" onClick={() => {
        const el = ref.current!;
        userPaused.current = status === "playing";
        if (userPaused.current) {
          el.pause();
          setStatus("paused");
        } else {
          el.play().catch(() => setStatus("failed"));
        }
      }}>{status === "playing" ? "Pause video" : "Play video"}</button>}
  </>;
}
