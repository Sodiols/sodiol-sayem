import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollToY } from "@/lib/scroll";

gsap.registerPlugin(ScrollTrigger);

const clamp = gsap.utils.clamp(0, 1);
function smooth(t: number) {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
}

// The camera looks down on the XZ circle. A small roll offsets the two wings.
// Keep a little travel on each end so the first and last projects can rest.
const bookend = .08;
const stops = (index: number, count: number) => bookend + (1 - 2 * bookend) * index / (count - 1);

export function mountWorkStage(
  section: HTMLElement,
  stage: HTMLElement,
  onFeature: (index: number) => void,
) {
  const screens = Array.from(stage.querySelectorAll<HTMLElement>("[data-screen]"));
  const camera = stage.querySelector<HTMLElement>("[data-camera]")!;
  const rail = stage.querySelector<HTMLElement>("[data-project-nav]")!;
  const floor = stage.querySelector<HTMLElement>("[data-floor]")!;
  const circle = document.querySelector<HTMLElement>("[data-work-circle]")!;
  const count = screens.length;
  // Some software compositors accept CSS perspective but flatten translateZ.
  // A screen one focal length behind the origin should project at half width.
  const probe = screens[0];
  probe.style.transform = "perspective(500px) translateZ(-500px)";
  const flat = probe.getBoundingClientRect().width > probe.offsetWidth * .75;
  probe.style.removeProperty("transform");
  let width = 0, height = 0, radius = 0, distance = 0, focal = 0;
  let compact = false;
  let active = -1;
  let travel = 0;
  let coverRadius = 0;

  function measure() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    compact = width < 768 || width <= height;
    radius = compact ? width * .64 : Math.min(width * .46, height * .81);
    distance = section.offsetHeight - height;
    focal = radius * (compact ? 1.4 : 1.95);
    const x = circle.offsetLeft + circle.offsetWidth / 2;
    const y = circle.offsetTop + circle.offsetHeight / 2;
    stage.style.setProperty("--origin-x", `${x}px`);
    stage.style.setProperty("--origin-y", `${y}px`);
    coverRadius = Math.hypot(width - x, y) + 2;
  }

  function draw(trigger: ScrollTrigger) {
    const y = trigger.scroll() - trigger.end + distance + height;
    const enter = clamp(1 + y / height);
    // Reveal the live gallery over the poster, then release it to the sticky stage.
    stage.toggleAttribute("data-opening", y < 0);
    if (y < 0) {
      stage.style.setProperty("--radius", `${coverRadius * smooth(enter / .92)}px`);
      stage.style.setProperty("--credits", String(smooth((enter - .25) / .42)));
    }
    const exit = clamp((y - distance) / height);
    travel = clamp((y / distance - bookend) / (1 - 2 * bookend)) * (count - 1);
    const step = Math.floor(travel);
    // Ease into each quarter-turn without catching or snapping the page scroll.
    const turn = step + smooth((travel - step - .06) / .88);
    const next = Math.round(turn);
    if (active !== next) {
      active = next;
      onFeature(next);
    }

    const release = smooth(exit / .8);
    // Pull back between stops to reveal the far side of the cylinder. The
    // camera eases forward again as the arriving screen takes the light.
    const crossing = Math.sin(turn * Math.PI) ** 2;
    const dolly = crossing * (compact ? .33 : .48) + release * .82;
    rail.style.setProperty("--turn", String(turn));
    floor.style.setProperty("--orbit-scale", String((1 - .15 * crossing) * smooth(enter) * (1 - release)));
    floor.style.setProperty("--beam", `${50 - 40 * Math.sin(turn * 2 * Math.PI)}%`);
    stage.style.setProperty("--light", String(1 - smooth((exit - .38) / .57)));
    stage.style.setProperty("--head", String(smooth((enter - .6) / .23)));
    screens.forEach((screen, i) => {
      const drop = 1 - smooth((enter - .04 - .075 * i) / .6);
      const angle = (i - turn) * 2 * Math.PI / count + drop * 1.45 - release * .85;
      const side = Math.sin(angle);
      const front = Math.cos(angle);
      const depth = (front + 1) / 2;
      const x = radius * side;
      const z = radius * (front - 1 - drop * .8 - dolly);
      const rise = compact ? Math.min(width * .46, height * .25) : radius * .12;
      const lift = (front - 1) * rise - side * radius * (compact ? .09 : .075);
      const top = lift - height * (drop * 1.1 - release * .18 - crossing * front * .09);
      const lean = i % 2 === 0 ? 1 : -1;
      const yaw = -side * (compact ? 54 : 72) - front * lean * (compact ? 5 : 11);
      const roll = side * (compact ? 12 : 8) - front * lean * 3 + drop * 26 + crossing * side * 6;
      const scale = focal / (focal - z);
      const position = flat
        ? `translate(${x * scale}px,${top * scale}px) scale(${scale})`
        : `perspective(${focal}px) translate3d(${x}px,${top}px,${z}px)`;
      const facing = flat ? yaw + Math.atan(x / (focal - z)) * 180 / Math.PI : yaw;
      screen.style.transform = `${position} rotateY(${facing}deg) rotateX(${-5 + drop * 36 + crossing * 12}deg) rotateZ(${roll}deg)`;
      screen.style.zIndex = String(Math.round(depth * 100));
      screen.style.opacity = String(smooth((1 - drop) * 2) * (1 - .85 * release));
      screen.style.setProperty("--shade", String(.66 * (1 - depth ** 1.6)));
      screen.style.setProperty("--glint", `${Math.max(-1, Math.min(1, .96 - side * 3)) * 100}%`);
    });
  }

  measure();
  const trigger = ScrollTrigger.create({
    trigger: section,
    start: "top bottom",
    end: "bottom top",
    onRefresh(self) { measure(); draw(self); },
    onUpdate: draw,
  });
  draw(trigger);

  // A keyboard visitor can reach a gallery link before scrolling the circle open.
  const showFocus = () => {
    if (stage.hasAttribute("data-opening")) section.scrollIntoView({ behavior: "instant" });
  };
  const showHero = (event: FocusEvent) => {
    if (event.target instanceof Element && event.target.matches(":focus-visible")) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  };
  const hero = circle.closest("section")!;
  hero.addEventListener("focusin", showHero);
  stage.addEventListener("focusin", showFocus);

  const scrollAt = (index: number) => trigger.end - height - distance + distance * stops(index, count);
  const select = (index: number) => scrollToY(scrollAt(index));
  const detach = bindCamera(camera, count, () => travel, scrollAt, select);
  return {
    select,
    destroy() {
      hero.removeEventListener("focusin", showHero);
      stage.removeEventListener("focusin", showFocus);
      stage.removeAttribute("data-opening");
      detach();
      trigger.kill();
    },
  };
}

// The same document position drives wheel, keyboard, numbered jumps and drag.
// Capture only a deliberate horizontal drag, leaving vertical pans to the browser.
function bindCamera(
  camera: HTMLElement, count: number, current: () => number,
  scrollAt: (index: number) => number, select: (index: number) => void,
) {
  const panX = gsap.quickTo(camera, "x", { duration: .7, ease: "power3.out" });
  const panY = gsap.quickTo(camera, "y", { duration: .7, ease: "power3.out" });
  const bound = gsap.utils.clamp(0, count - 1);
  let start: { id: number; x: number; y: number; turn: number; span: number } | null = null;
  let dragging = false;
  function center() { panX(0); panY(0); }
  function down(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return;
    dragging = false;
    if ((e.target as Element).closest("video,button:not([tabindex])")) return;
    start = { id: e.pointerId, x: e.clientX, y: e.clientY, turn: current(), span: Math.min(innerWidth * .62, 650) };
  }
  function move(e: PointerEvent) {
    if (!e.isPrimary) return;
    if (!start) {
      if (e.pointerType === "mouse" && !e.buttons) {
        panX((.5 - e.clientX / innerWidth) * 30);
        panY((.5 - e.clientY / innerHeight) * 24);
      }
      return;
    }
    const dx = start.x - e.clientX;
    if (!dragging) {
      if (Math.abs(e.clientY - start.y) > Math.max(8, Math.abs(dx))) { start = null; return; }
      if (Math.abs(dx) < 8) return;
      camera.setPointerCapture(e.pointerId);
      camera.toggleAttribute("data-dragging", true);
      dragging = true;
      center();
    }
    window.scrollTo({ top: scrollAt(bound(start.turn + dx / start.span)), behavior: "instant" });
  }
  function up(e: PointerEvent) {
    if (start?.id !== e.pointerId) return;
    if (dragging) {
      const delta = (start.x - e.clientX) / start.span;
      // A short, intentional flick advances one stop.
      const target = Math.abs(delta) > .22 && Math.abs(delta) < .5
        ? Math.round(start.turn) + Math.sign(delta) : Math.round(start.turn + delta);
      camera.removeAttribute("data-dragging");
      if (e.type === "pointerup") select(bound(target));
    }
    start = null;
  }
  function click(e: MouseEvent) {
    if (!dragging || !e.detail) return;
    e.preventDefault();
    e.stopPropagation();
  }
  const controller = new AbortController();
  const { signal } = controller;
  camera.addEventListener("pointerdown", down, { signal });
  camera.addEventListener("pointermove", move, { signal });
  camera.addEventListener("pointerleave", center, { signal });
  window.addEventListener("pointerup", up, { signal });
  window.addEventListener("pointercancel", up, { signal });
  camera.addEventListener("click", click, { capture: true, signal });
  return () => {
    controller.abort();
    panX.tween.kill();
    panY.tween.kill();
    camera.removeAttribute("data-dragging");
    gsap.set(camera, { clearProps: "transform" });
  };
}
