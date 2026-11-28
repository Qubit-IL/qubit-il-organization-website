"use client";

import { useEffect, useRef, useState } from "react";
import { hero } from "@/content/home";
import { Button, cx, type } from "@/components/ui/primitives";
import { FieldBackdrop } from "./FieldBackdrop";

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

  const field = hero.background === "field";

  return (
    <section
      aria-labelledby="hero-title"
      className={cx(
        "relative isolate flex min-h-[600px] items-end overflow-hidden lg:h-[calc(100svh-3.5rem)] lg:max-h-[900px]",
        // The field follows the site theme; the video is always shown on dark.
        field ? "bg-canvas text-ink" : "theme-dark bg-[#090c1c]",
      )}
    >
      {field ? (
        <FieldBackdrop paused={!playing} />
      ) : hero.video ? (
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
      <div
        aria-hidden
        className={cx(
          "pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t",
          field
            ? "from-canvas/80 via-canvas/20 to-transparent lg:from-canvas/60 lg:via-transparent"
            : "from-[#090c1c] via-[#090c1c]/70 to-[#090c1c]/10 lg:from-[#090c1c]/90 lg:via-[#090c1c]/30",
        )}
      />

      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause background animation" : "Play background animation"}
        className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-ink/10 text-ink backdrop-blur hover:bg-ink/20 sm:right-8 lg:right-12"
      >
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden>
          {playing ? (
            <path d="M4.5 3h2.2v10H4.5zM9.3 3h2.2v10H9.3z" fill="currentColor" />
          ) : (
            <path d="M5 3.2v9.6L12.5 8z" fill="currentColor" />
          )}
        </svg>
      </button>

      <div className="mx-auto grid w-full max-w-[1360px] gap-10 px-5 pb-14 pt-40 sm:px-8 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:px-12 lg:pb-20">
        <h1 id="hero-title" className={type.display}>
          {hero.title}
        </h1>
        <div className="max-w-sm lg:justify-self-end lg:pb-2">
          <h2 className="text-lg font-semibold">{hero.feature.title}</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink/85">{hero.feature.body}</p>
          <Button href={hero.feature.link.href} className="mt-6">
            {hero.feature.link.label}
          </Button>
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
