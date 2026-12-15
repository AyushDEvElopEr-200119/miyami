"use client";

/**
 * "Postcards from Miami" hero.
 *
 * A full-screen slideshow of Miami scenes. Each change wipes the new photo in,
 * rolls the headline up line by line, and reshuffles a deck of postcards that
 * doubles as navigation. Chapters along the bottom fill up as the slide plays
 * (hover pauses). On scroll, the whole frame eases down into a rounded card;
 * Lenis (see Motion.tsx) keeps the scroll smooth.
 */

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import SearchBox from "@/components/SearchBox";
import { img } from "@/lib/data";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const SLIDE_SECONDS = 7;

const slides = [
  {
    place: "South Beach",
    state: "Miami Beach, FL",
    lines: ["Salt, sun", "& South Beach."],
    blurb: "Wake up steps from the sand. Oceanfront stays with the total price up front — taxes and fees included.",
    cta: "Beachfront hotels from $289",
    href: "/hotels",
    image: img("1589083130544-0d6a2926e519", 2000),
    alt: "Aerial view of Miami Beach with turquoise water",
  },
  {
    place: "Ocean Drive",
    state: "Art Deco District",
    lines: ["Neon nights,", "Ocean Drive."],
    blurb: "Pastel facades, rooftop pools and late dinners on the strip. Book the hotel and the table in one trip.",
    cta: "Ocean Drive Palms · $412/night",
    href: "/hotels/ocean-drive-palms-miami",
    image: img("1533106497176-45ae19e68ba2", 2000),
    alt: "Neon-lit Art Deco hotels on Ocean Drive at night",
  },
  {
    place: "Biscayne Bay",
    state: "Sunset sail",
    lines: ["Sail into", "golden hour."],
    blurb: "Two hours on a catamaran with the skyline turning pink. Free cancellation up to 24 hours before.",
    cta: "Sunset catamaran · from $79",
    href: "/activities/south-beach-sunset-catamaran",
    image: img("1473116763249-2faaef81ccda", 2000),
    alt: "Sun setting over the ocean from Miami Beach",
  },
  {
    place: "Little Havana",
    state: "Calle Ocho",
    lines: ["Cafecito on", "Calle Ocho."],
    blurb: "Cuban sandwiches, domino games and live music. Small-group food tours with a local guide.",
    cta: "Explore food tours",
    href: "/activities",
    image: img("1500759285222-a95626b934cb", 2000),
    alt: "Colorful street with a pink vintage car",
  },
];

const N = slides.length;

/** Where each postcard sits in the deck: 1 = top card, N-1 = bottom. 0 = the one now on screen. */
function deckPose(pos: number) {
  if (pos === 0) return { x: -340, y: 40, rotate: -18, scale: 0.9, autoAlpha: 0, zIndex: 5 };
  return { x: (pos - 1) * 26, y: (pos - 1) * -18, rotate: [-6, 5, 11][pos - 1] ?? 0, scale: 1 - (pos - 1) * 0.06, autoAlpha: 1, zIndex: 10 - pos };
}

export default function HeroPostcards() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const prev = useRef<number | null>(null);
  const timer = useRef<gsap.core.Tween | null>(null);
  const hovering = useRef(false);

  // Runs on every slide change.
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const first = prev.current === null || prev.current === active;
      const d = reduce ? 0 : 1;

      // photos: newcomer on top, wiped in from the right
      q("[data-hp-slide]").forEach((el, i) => {
        gsap.set(el, { zIndex: i === active ? 3 : i === prev.current ? 2 : 1, autoAlpha: i === active || i === prev.current ? 1 : 0 });
      });
      const slide = q(`[data-hp-slide="${active}"]`)[0];
      if (!first) {
        gsap.fromTo(slide, { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3 * d, ease: "expo.inOut" });
      }
      gsap.fromTo(slide.querySelector("img"), { scale: 1.25 }, { scale: 1.05, duration: (first ? 2.4 : 1.8) * d, ease: "expo.out" });

      // copy: hide the rest, roll the active block up line by line
      q("[data-hp-copy]").forEach((el, i) => gsap.set(el, { autoAlpha: i === active ? 1 : 0, pointerEvents: i === active ? "auto" : "none" }));
      const copy = q(`[data-hp-copy="${active}"]`)[0];
      gsap.fromTo(copy.querySelectorAll("[data-hp-line]"), { yPercent: 115 }, { yPercent: 0, duration: 1.2 * d, ease: "expo.out", stagger: 0.09, delay: first ? 0.3 : 0.45 });
      gsap.fromTo(copy.querySelectorAll("[data-hp-fade]"), { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9 * d, ease: "power3.out", stagger: 0.08, delay: first ? 0.7 : 0.75 });

      // postcard deck
      q("[data-hp-card]").forEach((el, i) => {
        const pos = (i - active + N) % N;
        const pose = deckPose(pos);
        if (first) gsap.set(el, { ...pose, autoAlpha: 0, y: pose.y + 80 });
        gsap.to(el, { ...pose, duration: (first ? 1.1 : 0.9) * d, ease: "power3.inOut", delay: first ? 0.9 + pos * 0.1 : 0 });
      });

      // counter
      gsap.fromTo(q("[data-hp-num]"), { yPercent: 100 }, { yPercent: 0, duration: 0.8 * d, ease: "expo.out" });

      // chapter progress + autoplay
      q("[data-hp-bar]").forEach((el, i) => gsap.set(el, { scaleX: i < active ? 1 : 0 }));
      timer.current?.kill();
      timer.current = reduce
        ? null
        : gsap.fromTo(
            q(`[data-hp-bar="${active}"]`),
            { scaleX: 0 },
            { scaleX: 1, duration: SLIDE_SECONDS, ease: "none", onComplete: () => setActive((a) => (a + 1) % N) }
          );

      if (hovering.current) timer.current?.pause();
      prev.current = active;
    },
    { scope: root, dependencies: [active] }
  );

  // Runs once: intro chrome + the scroll "shrink into a card" effect.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(root);
        gsap.fromTo(q("[data-hp-chrome]"), { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, ease: "power3.out", stagger: 0.1, delay: 0.6 });
        gsap.fromTo(q("[data-hp-search]"), { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.2, ease: "expo.out", delay: 0.9 });

        gsap.to(q("[data-hp-frame]"), {
          scale: 0.92,
          borderRadius: 40,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to(q("[data-hp-parallax]"), {
          yPercent: 14,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
      });
    },
    { scope: root }
  );

  const go = (i: number) => {
    if (i !== active) setActive(i);
  };

  return (
    <section ref={root} className="relative bg-canvas pb-10">
      <div
        data-hp-frame
        onMouseEnter={() => {
          hovering.current = true;
          timer.current?.pause();
        }}
        onMouseLeave={() => {
          hovering.current = false;
          timer.current?.resume();
        }}
        className="relative h-[calc(100svh-7.5rem)] min-h-[640px] origin-top overflow-hidden bg-sea-900 text-white"
      >
        {/* photos */}
        <div data-hp-parallax className="absolute inset-0">
          {slides.map((s, i) => (
            <div key={s.place} data-hp-slide={i} className={`absolute inset-0 ${i === 0 ? "" : "invisible"}`}>
              <Image src={s.image} alt={s.alt} fill priority={i === 0} sizes="100vw" className="object-cover" />
            </div>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-0 z-[4] bg-gradient-to-r from-sea-900/85 via-sea-900/35 to-transparent" />
        <div className="pointer-events-none absolute inset-0 z-[4] bg-gradient-to-t from-sea-900/80 via-transparent to-sea-900/30" />

        {/* slide counter */}
        <div data-hp-chrome className="absolute right-6 top-28 z-10 hidden items-baseline gap-2 font-display sm:flex lg:right-10">
          <span className="inline-block overflow-hidden text-6xl font-semibold leading-none">
            <span data-hp-num className="inline-block">{String(active + 1).padStart(2, "0")}</span>
          </span>
          <span className="text-lg text-white/60">/ {String(N).padStart(2, "0")}</span>
        </div>

        {/* copy, one block per slide, stacked */}
        <div className="absolute inset-x-0 bottom-36 z-10 mx-auto max-w-7xl px-5 sm:bottom-40 sm:px-8">
          <div className="relative min-h-[300px] sm:min-h-[330px] lg:max-w-[46rem]">
            {slides.map((s, i) => (
              <div key={s.place} data-hp-copy={i} className={`absolute inset-x-0 bottom-0 ${i === 0 ? "" : "invisible"}`} aria-hidden={i !== active}>
                <p data-hp-fade className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-sun-400 sm:text-xs sm:tracking-[0.28em]">
                  <span className="h-px w-6 bg-sun-400 sm:w-10" /> Postcard {String(i + 1).padStart(2, "0")} · {s.state}
                </p>
                {i === 0 ? (
                  <h1 className="mt-5 text-[2.6rem] font-semibold leading-[0.95] sm:text-7xl lg:text-[6.5rem]">
                    <Lines lines={s.lines} />
                  </h1>
                ) : (
                  <p className="mt-5 font-display text-[2.6rem] font-semibold leading-[0.95] sm:text-7xl lg:text-[6.5rem]">
                    <Lines lines={s.lines} />
                  </p>
                )}
                <p data-hp-fade className="mt-6 max-w-lg text-base text-white/80 sm:text-lg">{s.blurb}</p>
                <div data-hp-fade className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    href={s.href}
                    tabIndex={i === active ? 0 : -1}
                    className="inline-flex items-center gap-2 rounded-full bg-sun-500 px-6 py-3.5 font-semibold text-white shadow-xl shadow-sun-600/30 transition hover:bg-sun-600"
                  >
                    {s.cta} <ArrowRight className="size-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* postcard deck (desktop) */}
        <div data-hp-chrome className="absolute bottom-44 right-16 z-10 hidden h-[300px] w-[230px] lg:block xl:right-24">
          {slides.map((s, i) => (
            <button
              key={s.place}
              data-hp-card
              type="button"
              onClick={() => go(i)}
              aria-label={`Show ${s.place}`}
              className="group absolute inset-0 rounded-2xl bg-paper p-2.5 pb-0 text-left text-ink shadow-2xl shadow-black/40"
            >
              <span className="relative block h-[230px] overflow-hidden rounded-xl">
                <Image src={s.image} alt="" fill sizes="230px" className="object-cover transition duration-700 group-hover:scale-110" />
                <span className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-paper/90 opacity-0 transition group-hover:opacity-100">
                  <ArrowUpRight className="size-4" />
                </span>
              </span>
              <span className="flex items-center justify-between px-1 py-3">
                <span className="font-display text-lg italic">{s.place}</span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted">Next up</span>
              </span>
            </button>
          ))}
        </div>

        {/* chapters */}
        <div data-hp-chrome className="absolute inset-x-0 bottom-20 z-10 mx-auto max-w-7xl px-5 sm:bottom-24 sm:px-8">
          <div className="grid grid-cols-4 gap-3 sm:gap-6">
            {slides.map((s, i) => (
              <button key={s.place} type="button" onClick={() => go(i)} className="group text-left" aria-current={i === active}>
                <span className="block h-[3px] overflow-hidden rounded-full bg-white/25">
                  <span data-hp-bar={i} className="block h-full origin-left scale-x-0 bg-sun-400" />
                </span>
                <span className={`mt-3 block truncate text-xs font-semibold transition sm:text-sm ${i === active ? "text-white" : "text-white/55 group-hover:text-white"}`}>
                  <span className="mr-1.5 hidden text-white/40 sm:inline">{String(i + 1).padStart(2, "0")}</span>
                  {s.place}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* search docked across the bottom edge of the frame */}
      <div data-hp-search className="relative z-20 mx-auto -mt-16 max-w-6xl px-4 sm:px-6">
        <SearchBox />
      </div>
    </section>
  );
}

function Lines({ lines }: { lines: string[] }) {
  return (
    <>
      {lines.map((l, n) => (
        <span key={l} className="block overflow-hidden pb-[0.12em] -mb-[0.12em]">
          <span data-hp-line className={`block ${n === lines.length - 1 ? "italic font-normal text-flamingo" : ""}`}>
            {l}
          </span>
        </span>
      ))}
    </>
  );
}
