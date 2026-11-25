"use client";

import { useEffect, useRef, useState } from "react";
import { hero } from "@/content/home";
import { TextLink, cx } from "@/components/ui/primitives";

/**
 * Full-viewport hero: background video (or an animated placeholder), huge title bottom-left,
 * feature blurb bottom-right, and a pause/play control. Motion starts paused when the
 * visitor prefers reduced motion.
 */
export function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      videoRef.current?.pause();
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with a browser preference on mount
      setPlaying(false);
    }
  }, []);

  const toggle = () => {
    const v = videoRef.current;
    if (v) {
      if (playing) v.pause();
      else void v.play();
    }
    setPlaying(!playing);
  };

  return (
    <section
      aria-labelledby="hero-title"
      className="theme-dark relative isolate flex min-h-[560px] items-end overflow-hidden bg-[#0f2b2c] lg:h-[calc(100svh-3.5rem)] lg:max-h-[900px]"
    >
      {hero.video ? (
        <video
          ref={videoRef}
          className="absolute inset-0 -z-10 h-full w-full object-cover"
          src={hero.video}
          poster={hero.poster}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden
        />
      ) : (
        <AnimatedBackdrop paused={!playing} />
      )}
      {/* Legibility gradient */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause background animation" : "Play background animation"}
        className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur hover:bg-white/30 sm:right-8 lg:right-12"
      >
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden>
          {playing ? (
            <path d="M4.5 3h2.2v10H4.5zM9.3 3h2.2v10H9.3z" fill="currentColor" />
          ) : (
            <path d="M5 3.2v9.6L12.5 8z" fill="currentColor" />
          )}
        </svg>
      </button>

      <div className="mx-auto grid w-full max-w-[1440px] gap-8 px-5 pb-12 pt-40 sm:px-8 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:px-24 lg:pb-16">
        <h1
          id="hero-title"
          className="text-balance text-5xl font-semibold leading-[1.05] tracking-tight sm:text-7xl lg:text-[5.25rem]"
        >
          {hero.title}
        </h1>
        <div className="max-w-sm lg:justify-self-end lg:pb-2">
          <h2 className="text-lg font-semibold">{hero.feature.title}</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink/90">{hero.feature.body}</p>
          <TextLink href={hero.feature.link.href} className="mt-6">
            {hero.feature.link.label}
          </TextLink>
        </div>
      </div>
    </section>
  );
}

/** Slow-drifting light fields and a rotating orbital — a stand-in until a real hero video exists. */
function AnimatedBackdrop({ paused }: { paused: boolean }) {
  const state = paused ? "[animation-play-state:paused]" : "";
  return (
    <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden bg-[radial-gradient(ellipse_at_30%_20%,#2c6e69_0%,#123334_45%,#0b1d1e_100%)]">
      <div className={cx("absolute -left-[10%] top-[5%] h-[70%] w-[60%] rounded-full bg-[#3fa69a]/30 blur-3xl animate-drift", state)} />
      <div
        className={cx(
          "absolute -right-[5%] bottom-[10%] h-[60%] w-[50%] rounded-full bg-[#1d4f9a]/40 blur-3xl animate-drift [animation-delay:-12s]",
          state,
        )}
      />
      <svg
        viewBox="0 0 600 600"
        className={cx("absolute left-1/2 top-[45%] h-[120%] max-h-[900px] -translate-x-1/2 -translate-y-1/2 opacity-60", state)}
      >
        <g className={cx("origin-center animate-spin-slow", state)} style={{ transformBox: "fill-box" }} fill="none" stroke="#8fe3d2">
          <circle cx="300" cy="300" r="190" strokeOpacity="0.35" />
          <ellipse cx="300" cy="300" rx="260" ry="90" strokeOpacity="0.45" transform="rotate(20 300 300)" />
          <ellipse cx="300" cy="300" rx="260" ry="90" strokeOpacity="0.3" transform="rotate(-35 300 300)" />
          <ellipse cx="300" cy="300" rx="90" ry="260" strokeOpacity="0.25" transform="rotate(10 300 300)" />
          <circle cx="545" cy="300" r="6" fill="#8fe3d2" stroke="none" />
          <circle cx="160" cy="180" r="4" fill="#8dc8e8" stroke="none" />
          <circle cx="300" cy="300" r="22" fill="#8fe3d2" fillOpacity="0.25" />
        </g>
      </svg>
    </div>
  );
}
