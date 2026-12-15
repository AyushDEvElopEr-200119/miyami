"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Clock3, MapPin, Zap } from "lucide-react";
import { activities, hotels, img, usd } from "@/lib/data";

/* ---------------- Flash deals with a live countdown ---------------- */

function useCountdownToMidnight() {
  // null until mounted, so server HTML and first client render match
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(24, 0, 0, 0);
      setLeft(Math.max(0, end.getTime() - now.getTime()));
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  return left;
}

function TimeBox({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="w-16 rounded-2xl bg-white/15 py-2 text-center font-display text-4xl font-semibold tabular-nums backdrop-blur">
        {value}
      </span>
      <span className="mt-1.5 text-[11px] font-semibold uppercase tracking-widest text-white/70">{label}</span>
    </div>
  );
}

export function FlashDeals() {
  const left = useCountdownToMidnight();
  const pad = (n: number) => String(n).padStart(2, "0");
  const h = left === null ? "--" : pad(Math.floor(left / 3_600_000));
  const m = left === null ? "--" : pad(Math.floor((left % 3_600_000) / 60_000));
  const s = left === null ? "--" : pad(Math.floor((left % 60_000) / 1000));

  const deals = [
    ...hotels
      .filter((x) => x.originalPrice)
      .slice(0, 2)
      .map((x) => ({ href: `/hotels/${x.slug}`, kind: "Hotel", title: x.name, where: `${x.city}, ${x.state}`, image: x.images[0], price: x.price, was: x.originalPrice!, unit: "/night" })),
    ...activities
      .filter((x) => x.originalPrice)
      .slice(-2)
      .map((x) => ({ href: `/activities/${x.slug}`, kind: "Experience", title: x.title, where: `${x.city}, ${x.state}`, image: x.images[0], price: x.price, was: x.originalPrice!, unit: "/adult" })),
  ];

  return (
    <div className="bg-sunset relative overflow-hidden rounded-[2.5rem] p-6 text-white sm:p-10">
      <div className="deco-stripes absolute inset-y-0 right-0 w-1/3 opacity-20" />
      <div className="relative flex flex-wrap items-end justify-between gap-8">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.2em] text-white/85">
            <Zap className="size-4 fill-current" /> Flash sale
          </p>
          <h2 className="mt-2 text-4xl text-white sm:text-5xl">Today only. Up to 27% off.</h2>
        </div>
        <div className="flex items-start gap-2" aria-live="polite" aria-label="Time left in sale">
          <TimeBox value={h} label="hrs" />
          <span className="pt-2 font-display text-3xl">:</span>
          <TimeBox value={m} label="min" />
          <span className="pt-2 font-display text-3xl">:</span>
          <TimeBox value={s} label="sec" />
        </div>
      </div>

      <div data-stagger className="relative mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {deals.map((d) => {
          const off = Math.round((1 - d.price / d.was) * 100);
          return (
            <Link key={d.href} href={d.href} className="group overflow-hidden rounded-3xl bg-paper text-ink transition hover:-translate-y-1 hover:shadow-2xl">
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image src={d.image} alt={d.title} fill sizes="(max-width: 640px) 100vw, 25vw" className="object-cover transition duration-700 group-hover:scale-105" />
                <span className="absolute left-3 top-3 rounded-full bg-ink px-3 py-1 text-xs font-bold text-white">−{off}%</span>
                <span className="absolute right-3 top-3 rounded-full bg-paper/90 px-3 py-1 text-[11px] font-semibold">{d.kind}</span>
              </div>
              <div className="p-4">
                <p className="truncate font-display text-lg font-semibold">{d.title}</p>
                <p className="text-xs text-muted">{d.where}</p>
                <p className="mt-2 text-sm">
                  <span className="mr-1.5 text-muted line-through">{usd(d.was)}</span>
                  <b className="text-xl">{usd(d.price)}</b>
                  <span className="text-muted">{d.unit}</span>
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- Miami neighborhood guide ---------------- */

const hoods = [
  {
    name: "South Beach",
    tagline: "Neon, nightlife & the Atlantic at your door",
    image: img("1533106497176-45ae19e68ba2", 1200),
    blurb: "Pastel Art Deco hotels line Ocean Drive, Lummus Park's palms lean toward the surf, and the party goes until sunrise.",
    bestFor: ["Beach days", "Nightlife", "Art Deco walks"],
    stayFrom: 189,
    walk: 96,
  },
  {
    name: "Little Havana",
    tagline: "Cafecito, dominoes & Calle Ocho rhythm",
    image: img("1500759285222-a95626b934cb", 1200),
    blurb: "Sip a colada at a ventanita, watch the dominoes in Máximo Gómez Park and catch live salsa after dark.",
    bestFor: ["Food tours", "Culture", "Live music"],
    stayFrom: 139,
    walk: 88,
  },
  {
    name: "Brickell",
    tagline: "Skyline views & rooftop happy hours",
    image: img("1535498730771-e735b998cd64", 1200),
    blurb: "Miami's glossy financial district — sky-high pools, chef-driven restaurants and sunset views over Biscayne Bay.",
    bestFor: ["Business trips", "Rooftops", "Dining"],
    stayFrom: 219,
    walk: 92,
  },
  {
    name: "Wynwood",
    tagline: "Street art, breweries & craft cocktails",
    image: img("1551024709-8f23befc6f87", 1200),
    blurb: "Warehouses turned galleries, block after block of murals, and some of the city's most creative bars.",
    bestFor: ["Art lovers", "Bar hopping", "Shopping"],
    stayFrom: 159,
    walk: 85,
  },
  {
    name: "Key Biscayne",
    tagline: "Quiet sand, lighthouses & calm water",
    image: img("1519046904884-53103b34b206", 1200),
    blurb: "Just across the causeway: shady palms, gentle waves and a 19th-century lighthouse at Bill Baggs park.",
    bestFor: ["Families", "Kayaking", "Slow mornings"],
    stayFrom: 249,
    walk: 64,
  },
];

export function NeighborhoodGuide() {
  const [i, setI] = useState(0);
  const h = hoods[i];
  return (
    <div className="overflow-hidden rounded-[2.5rem] border border-line bg-paper">
      <div className="no-scrollbar flex gap-1 overflow-x-auto border-b border-line p-2" role="tablist">
        {hoods.map((x, n) => (
          <button
            key={x.name}
            role="tab"
            aria-selected={n === i}
            onClick={() => setI(n)}
            className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              n === i ? "bg-sea-700 text-white" : "text-ink/70 hover:bg-sea-100"
            }`}
          >
            {x.name}
          </button>
        ))}
      </div>
      <div className="grid lg:grid-cols-2">
        <div className="relative min-h-[320px] lg:min-h-[460px]">
          {hoods.map((x, n) => (
            <Image
              key={x.name}
              src={x.image}
              alt={x.name}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className={`object-cover transition-opacity duration-500 ${n === i ? "opacity-100" : "opacity-0"}`}
            />
          ))}
          <span className="absolute bottom-5 left-5 flex items-center gap-1.5 rounded-full bg-paper/90 px-4 py-2 text-sm font-semibold backdrop-blur">
            <MapPin className="size-4 text-sun-500" /> Miami, FL
          </span>
        </div>
        <div className="flex flex-col p-8 sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sea-600">{h.tagline}</p>
          <p className="mt-3 font-display text-5xl font-semibold">{h.name}</p>
          <p className="mt-4 text-lg leading-relaxed text-ink/75">{h.blurb}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {h.bestFor.map((b) => (
              <span key={b} className="rounded-full bg-sea-100 px-3.5 py-1.5 text-sm font-semibold text-sea-800">
                {b}
              </span>
            ))}
          </div>
          <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-line pt-6">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Hotels from</dt>
              <dd className="mt-1 font-display text-3xl font-semibold">
                {usd(h.stayFrom)}
                <span className="font-sans text-sm font-normal text-muted">/night</span>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-muted">Walkability</dt>
              <dd className="mt-2">
                <div className="h-2.5 overflow-hidden rounded-full bg-sea-100">
                  <div className="h-full rounded-full bg-sea-500 transition-all duration-700" style={{ width: `${h.walk}%` }} />
                </div>
                <p className="mt-1 flex items-center gap-1 text-sm text-muted">
                  <Clock3 className="size-3.5" /> {h.walk}/100
                </p>
              </dd>
            </div>
          </dl>
          <Link href="/hotels" className="mt-auto inline-flex items-center gap-2 self-start rounded-full bg-sun-500 px-6 py-3 font-semibold text-white hover:bg-sun-600 max-lg:mt-8">
            Hotels in {h.name} <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
