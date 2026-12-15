"use client";

/**
 * Site-wide motion layer.
 * - Lenis smooth (inertia) scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync.
 * - Declarative scroll animations: add data attributes in any page and they animate.
 *
 *   data-hero-title      SplitText word reveal on load
 *   data-hero-fade       fade/slide in on load (staggered)
 *   data-hero / data-hero-content   hero content drifts up & fades as you scroll away
 *   <h2> inside <main>   line-by-line masked reveal (opt out with data-no-split)
 *   data-reveal          fade up when scrolled into view
 *   data-stagger         children fade up one after another
 *   data-clip            image "opens" with a clip-path reveal
 *   data-parallax        inner image drifts slower than the page
 *   data-marquee         infinite ticker that speeds up with scroll velocity
 *   data-arch            hero arches rise in from the center outward
 *   data-float           pops in, then bobs gently forever
 *   data-draw            line grows top→bottom with scroll (scrubbed)
 *   data-bars            bars (.origin-bottom) grow from the baseline
 *   data-count="6"       number counts up from 0
 *   data-marquee="reverse"  ticker running the other way
 *   data-hscroll / data-hscroll-track   pinned horizontal scroll on desktop (must sit alone in a plain wrapper <div>)
 *
 * Everything is skipped for users with prefers-reduced-motion.
 */

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const EASE = "expo.out";

/**
 * Lives in the root layout: Lenis smooth scrolling.
 * Only touches layout-owned DOM, so it can never race page hydration.
 */
export function SmoothScroll() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const lastPath = useRef(pathname);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, anchors: { offset: -96 } });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // On navigation: drop leftover scroll inertia and fade the new page in.
  // Opacity only, because a transform on <main> would break sticky and pinned sections.
  // Web Animations API rather than GSAP: its clock starts at the first painted frame, so a slow render cannot skip the fade.
  useLayoutEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    const lenis = lenisRef.current;
    if (!lenis) return; // reduced motion
    lenis.stop();
    lenis.start();
    const fade = document.querySelector("main")?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: "ease-out" });
    return () => fade?.cancel();
  }, [pathname]);

  return null;
}

/**
 * SplitText rewrites an element's HTML. Doing that to a heading React rendered
 * breaks React's next update of it ("removeChild: not a child of this node").
 * So we split a throwaway copy shown in its place, and put the original back
 * when the reveal ends, when anything changes the original, or on cleanup.
 */
function revealCopy(el: HTMLElement, type: "lines" | "lines,words", animate: (split: SplitText, copy: HTMLElement, done: () => void) => void) {
  const copy = el.cloneNode(true) as HTMLElement;
  copy.removeAttribute("id");
  copy.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
  el.after(copy);
  el.style.display = "none";

  const split = SplitText.create(copy, { type, mask: "lines" });
  gsap.set(split.masks, { paddingBottom: "0.16em", marginBottom: "-0.16em" });

  let finished = false;
  const observer = new MutationObserver(() => done());
  function done() {
    if (finished) return;
    finished = true;
    observer.disconnect();
    split.revert();
    copy.remove();
    el.style.removeProperty("display");
  }
  observer.observe(el, { childList: true, characterData: true, subtree: true });
  animate(split, copy, done);
  return done;
}

/**
 * Render <PageMotion /> as the last child of a page. It hydrates together with the page,
 * so SplitText and friends only touch DOM React has already claimed.
 */
export function PageMotion() {
  const pathname = usePathname();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = <T extends Element = HTMLElement>(sel: string) => gsap.utils.toArray<T>(sel);
        const pending: (() => void)[] = [];
        // Line breaks are measured once; if the width changes, show the real heading.
        let width = window.innerWidth;
        const onResize = () => {
          if (window.innerWidth === width) return;
          width = window.innerWidth;
          pending.forEach((done) => done());
        };
        window.addEventListener("resize", onResize);

        /* Hero intro */
        q("[data-hero-title]").forEach((el) => {
          pending.push(
            revealCopy(el, "lines,words", (split, _copy, done) => {
              gsap.from(split.words, { yPercent: 120, rotate: 4, duration: 1.3, ease: EASE, stagger: 0.07, delay: 0.15, onComplete: done });
            })
          );
        });
        /* Arches rise from the center outward, then chips bob gently */
        const arches = q("[data-arch]");
        if (arches.length) {
          const mid = (arches.length - 1) / 2;
          gsap.from(arches, {
            yPercent: 35,
            autoAlpha: 0,
            duration: 1.5,
            ease: EASE,
            delay: (i: number) => 0.35 + Math.abs(i - mid) * 0.12,
          });
        }
        q("[data-float]").forEach((el, i) => {
          gsap.from(el, { scale: 0.85, autoAlpha: 0, duration: 0.9, ease: "back.out(1.7)", delay: 1.1 + i * 0.15 });
          gsap.to(el, { y: -10, duration: 2.6 + i * 0.4, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 2 });
        });

        const fades = q("[data-hero-fade]");
        if (fades.length) gsap.from(fades, { y: 40, autoAlpha: 0, duration: 1.2, ease: "power3.out", stagger: 0.12, delay: 0.55 });

        q("[data-hero]").forEach((hero) => {
          const content = hero.querySelector("[data-hero-content]");
          if (!content) return;
          gsap.to(content, {
            yPercent: -18,
            autoAlpha: 0.15,
            ease: "none",
            scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
          });
        });

        /* Section headings: masked line reveal */
        q("main h2:not([data-no-split])").forEach((el) => {
          pending.push(
            revealCopy(el, "lines", (split, copy, done) => {
              gsap.from(split.lines, {
                yPercent: 105,
                duration: 1.2,
                ease: EASE,
                stagger: 0.1,
                onComplete: done,
                scrollTrigger: { trigger: copy, start: "top 88%", once: true },
              });
            })
          );
        });

        /* Fade-ups */
        q("[data-reveal]").forEach((el) => {
          gsap.fromTo(el, { y: 56, autoAlpha: 0 }, {
            y: 0,
            autoAlpha: 1,
            duration: 1.2,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          });
        });

        q("[data-stagger]").forEach((el) => {
          gsap.fromTo(el.children, { y: 70, autoAlpha: 0 }, {
            y: 0,
            autoAlpha: 1,
            duration: 1.1,
            ease: "power3.out",
            stagger: 0.1,
            scrollTrigger: { trigger: el, start: "top 86%", once: true },
          });
        });

        /* Clip-path image reveal */
        q("[data-clip]").forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: "inset(14% 10% 14% 10% round 3rem)" },
            {
              clipPath: "inset(0% 0% 0% 0% round 2.5rem)",
              duration: 1.6,
              ease: EASE,
              scrollTrigger: { trigger: el, start: "top 85%", once: true },
            }
          );
        });

        /* Parallax images */
        q("[data-parallax]").forEach((el) => {
          const target = el.querySelector("img");
          if (!target) return;
          gsap.fromTo(
            target,
            { yPercent: -7, scale: 1.16 },
            { yPercent: 7, scale: 1.16, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } }
          );
        });

        /* Velocity-reactive marquee */
        q("[data-marquee]").forEach((el) => {
          const reverse = el.dataset.marquee === "reverse";
          const loop = gsap.fromTo(el, { xPercent: reverse ? -50 : 0 }, { xPercent: reverse ? 0 : -50, duration: 38, ease: "none", repeat: -1 });
          // Start deep into the loop so scrolling up (negative timeScale) never hits the beginning
          loop.totalTime(38 * 500);
          let dir = 1;
          ScrollTrigger.create({
            start: 0,
            end: "max",
            onUpdate: (self) => {
              dir = self.direction;
              const boost = Math.min(Math.abs(self.getVelocity()) / 250, 6);
              gsap.to(loop, { timeScale: dir * (1 + boost), duration: 0.2, overwrite: true });
              gsap.to(loop, { timeScale: dir, duration: 1.2, delay: 0.2, ease: "power2.out" });
            },
          });
        });


        /* Timeline line draws itself as you scroll */
        q("[data-draw]").forEach((el) => {
          gsap.fromTo(
            el,
            { scaleY: 0 },
            { scaleY: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 70%", end: "bottom 60%", scrub: 0.6 } }
          );
        });

        /* Bar charts grow from the baseline */
        q("[data-bars]").forEach((el) => {
          gsap.from(el.querySelectorAll(".origin-bottom"), {
            scaleY: 0,
            duration: 1.1,
            ease: "power3.out",
            stagger: 0.05,
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
          });
        });

        /* Count-up numbers */
        q("[data-count]").forEach((el) => {
          const target = Number(el.dataset.count);
          const obj = { v: 0 };
          gsap.to(obj, {
            v: target,
            duration: 1.6,
            ease: "power2.out",
            onUpdate: () => {
              // Update React's own text node rather than replacing it.
              const node = el.firstChild;
              if (node && node.nodeType === Node.TEXT_NODE) node.nodeValue = String(Math.round(obj.v));
            },
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          });
        });

        return () => {
          window.removeEventListener("resize", onResize);
          pending.forEach((done) => done());
        };
      });

      /* Pinned horizontal scroll — desktop only */
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-hscroll]").forEach((section) => {
          const track = section.querySelector<HTMLElement>("[data-hscroll-track]");
          if (!track) return;
          const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
          gsap.to(track, {
            x: () => -distance(),
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: () => `+=${distance()}`,
              pin: true,
              scrub: 1,
              invalidateOnRefresh: true,
            },
          });
        });
      });

      // Images and fonts change layout after mount; recompute trigger positions.
      const refresh = () => ScrollTrigger.refresh();
      const t = window.setTimeout(refresh, 400);
      window.addEventListener("load", refresh);
      return () => {
        window.clearTimeout(t);
        window.removeEventListener("load", refresh);
      };
    },
    { dependencies: [pathname], revertOnUpdate: true }
  );

  return null;
}
