import Image from "next/image";
import styles from "./Hero.module.css";

// One set of letterforms keeps the solid and outlined layers in register.
function Wordmark({ outline = false }: { outline?: boolean }) {
  return (
    <svg
      className={outline ? styles.outline : styles.letters}
      viewBox="0 0 1430 358"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {outline ? (
        <use href="#sodiol-wordmark" />
      ) : (
        <g id="sodiol-wordmark" fillRule="evenodd">
          <path d="M0 241H83C85 268 99 283 132 283C159 283 172 274 172 256C172 238 160 231 130 224L93 215C32 200 5 170 5 111C5 42 50 0 129 0C207 0 248 37 251 112H170C168 88 156 75 128 75C102 75 90 85 90 101C90 117 101 124 130 131L170 141C231 156 257 185 257 245C257 318 211 358 130 358C47 358 2 321 0 241Z" />
          <path id="sodiol-o" d="M407 0C315 0 268 62 268 179S315 358 407 358S546 296 546 179S499 0 407 0ZM407 83C445 83 461 111 461 179S445 275 407 275S353 247 353 179S369 83 407 83Z" />
          <path d="M562 7H686C778 7 821 61 821 179S778 351 686 351H562ZM645 90V268H679C719 268 736 246 736 179S719 90 679 90Z" />
          <path d="M838 7H921V351H838Z" />
          <use href="#sodiol-o" x="669" />
          <path d="M1231 7H1314V265H1430V351H1231Z" />
        </g>
      )}
    </svg>
  );
}

export function Hero() {
  return (
    <section id="home" className={styles.hero} aria-labelledby="hero-title" data-scene="1">
      <div className={styles.artwork}>
        <div className={styles.poster} data-poster>
          <h1 id="hero-title" translate="no">
            <span className="sr-only">Sodiol Sayem, full-stack developer in Sylhet, Bangladesh</span>
            <Wordmark />
          </h1>
          <div className={styles.frame}>
            <div className={styles.print}>
              <Image
                src="/images/sodiol-hero.webp"
                alt="Sodiol Sayem in profile"
                width={959}
                height={1280}
                loading="eager"
                unoptimized
              />
            </div>
            <a className={styles.explore} href="#work" aria-label="Scroll to explore the frames, selected work">
              Scroll to<br />explore the<br />frames
            </a>
          </div>
          <Wordmark outline />
        </div>
        <a className={styles.circle} href="#work" aria-label="Reveal selected work" data-work-circle>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M12 3v17m-7-7 7 7 7-7" />
          </svg>
        </a>
      </div>
    </section>
  );
}
