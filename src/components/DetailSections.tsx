/** Server-rendered sections shared by the hotel and experience detail pages. */

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarCheck, CalendarX, ExternalLink, Info, MapPin, Sparkles, Star } from "lucide-react";
import { img } from "@/lib/data";

export function SectionHead({ kicker, title, sub, action }: { kicker: string; title: string; sub?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-600">{kicker}</p>
        <h2 className="mt-2 text-3xl font-semibold text-ink sm:text-4xl">{title}</h2>
        {sub && <p className="mt-1 text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCards({ stats }: { stats: { icon: React.ElementType; value: string; label: string }[] }) {
  return (
    <div data-stagger className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map(({ icon: Icon, value, label }) => (
        <div key={label} className="rounded-2xl bg-paper p-4">
          <Icon className="size-5 text-brand-600" />
          <p className="mt-3 font-display text-2xl font-semibold">{value}</p>
          <p className="text-xs text-muted">{label}</p>
        </div>
      ))}
    </div>
  );
}

/** Approximate coordinates for the map embed. */
const COORDS: Record<string, [number, number]> = {
  "New York": [40.758, -73.9855],
  "Miami Beach": [25.7826, -80.1341],
  "San Francisco": [37.7879, -122.4075],
  "Las Vegas": [36.1147, -115.1728],
  Chicago: [41.8881, -87.6232],
  Honolulu: [21.2766, -157.827],
  Sedona: [34.8697, -111.761],
  Maui: [20.7922, -156.5103],
};

export function MapCard({ city, address, nearby }: { city: string; address: string; nearby: { place: string; dist: string }[] }) {
  const [lat, lon] = COORDS[city] ?? [39.5, -98.35];
  const d = 0.018;
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${lon - d * 1.6}%2C${lat - d}%2C${lon + d * 1.6}%2C${lat + d}&layer=mapnik&marker=${lat}%2C${lon}`;
  return (
    <div>
      <p className="flex items-center gap-2 text-sm text-ink/80">
        <MapPin className="size-4 text-brand-600" /> {address}
      </p>
      <div className="relative mt-3 h-80 overflow-hidden rounded-[1.75rem] bg-sea-100">
        <iframe title={`Map of ${address}`} src={src} loading="lazy" className="absolute inset-0 h-full w-full border-0 grayscale-[30%]" />
        <div className="absolute bottom-4 left-4 w-60 rounded-2xl bg-paper/95 p-4 text-sm shadow-xl backdrop-blur">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted">Nearby</p>
          <ul className="mt-2 space-y-1.5">
            {nearby.map((n) => (
              <li key={n.place} className="flex justify-between gap-3">
                <span className="truncate">{n.place}</span>
                <span className="shrink-0 font-semibold">{n.dist}</span>
              </li>
            ))}
          </ul>
        </div>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full bg-paper px-3.5 py-2 text-xs font-semibold shadow hover:bg-white"
        >
          Open in Maps <ExternalLink className="size-3.5" />
        </a>
      </div>
    </div>
  );
}

export function ReviewsBlock({
  score,
  outOf,
  label,
  count,
  categories,
  summary,
  reviews,
}: {
  score: number;
  outOf: number;
  label: string;
  count: number;
  categories: { name: string; value: number; top?: boolean }[];
  summary: string;
  reviews: { name: string; from: string; date: string; score: number; text: string }[];
}) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <>
      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <div className="bg-royal flex flex-col items-center justify-center rounded-[1.75rem] p-6 text-white">
          <div className="relative size-36">
            <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90" aria-hidden>
              <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="10" />
              <circle cx="60" cy="60" r={r} fill="none" stroke="var(--color-sun-400)" strokeWidth="10" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - score / outOf)} />
            </svg>
            <p className="absolute inset-0 grid place-items-center font-display text-4xl font-semibold">{score.toFixed(1)}</p>
          </div>
          <p className="mt-3 font-semibold">{label}</p>
          <p className="text-sm text-white/70">{count.toLocaleString("en-US")} verified reviews</p>
        </div>
        <div data-stagger className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {categories.map((k) => (
            <div key={k.name} className="relative rounded-2xl bg-paper p-4">
              {k.top && <span className="absolute right-3 top-3 rounded-full bg-sun-500 px-2 py-0.5 text-[10px] font-bold uppercase text-white">Top rated</span>}
              <p className="font-display text-2xl font-semibold">{k.value.toFixed(1)}</p>
              <p className="text-sm text-muted">{k.name}</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line">
                <div className="h-full rounded-full bg-brand-500" style={{ width: `${(k.value / outOf) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-[1.75rem] border border-brand-200 bg-brand-50 p-5">
        <p className="flex items-center gap-2 text-sm font-semibold text-brand-800">
          <Sparkles className="size-4" /> Summary of recent guest reviews
        </p>
        <p className="mt-2 leading-relaxed text-ink/80">{summary}</p>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {reviews.map((rv) => (
          <figure key={rv.name} className="rounded-[1.5rem] bg-paper p-5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 rounded-lg bg-brand-700 px-2 py-0.5 text-sm font-bold text-white">
                {rv.score} <Star className="size-3 fill-current" />
              </span>
              <span className="text-xs text-muted">{rv.date}</span>
            </div>
            <blockquote className="mt-3 leading-relaxed text-ink/85">“{rv.text}”</blockquote>
            <figcaption className="mt-4 flex items-center gap-3 text-sm">
              <span className="bg-sunset grid size-9 place-items-center rounded-full text-xs font-bold text-white">
                {rv.name
                  .split(" ")
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)}
              </span>
              <span>
                <b className="block">{rv.name}</b>
                <span className="text-muted">{rv.from}</span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <button type="button" className="rounded-full bg-brand-800 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-900">
          Read all {count.toLocaleString("en-US")} reviews
        </button>
        <p className="text-xs text-muted">Only verified BooyahGo guests can leave a review.</p>
      </div>
    </>
  );
}

export function PoliciesBlock({
  start,
  end,
  middle,
  cards,
}: {
  start: { label: string; value: React.ReactNode; sub: string };
  end: { label: string; value: React.ReactNode; sub: string };
  middle: React.ReactNode;
  cards: { title: string; text: string }[];
}) {
  return (
    <>
      <div className="bg-royal flex items-center gap-4 rounded-[1.75rem] p-6 text-white">
        <div className="flex-1">
          <CalendarCheck className="size-5 text-brand-200" />
          <p className="mt-2 text-xs uppercase tracking-widest text-white/60">{start.label}</p>
          <p className="font-display text-2xl font-semibold">{start.value}</p>
          <p className="text-sm text-white/70">{start.sub}</p>
        </div>
        <div className="hidden flex-1 items-center gap-3 sm:flex">
          <span className="h-px flex-1 border-t border-dashed border-white/30" />
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">{middle}</span>
          <span className="h-px flex-1 border-t border-dashed border-white/30" />
        </div>
        <div className="flex-1 text-right">
          <CalendarX className="ml-auto size-5 text-brand-200" />
          <p className="mt-2 text-xs uppercase tracking-widest text-white/60">{end.label}</p>
          <p className="font-display text-2xl font-semibold">{end.value}</p>
          <p className="text-sm text-white/70">{end.sub}</p>
        </div>
      </div>
      <div data-stagger className="mt-4 grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <div key={c.title} className="rounded-[1.5rem] bg-paper p-5">
            <Info className="size-5 text-brand-600" />
            <p className="mt-3 font-semibold">{c.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">{c.text}</p>
          </div>
        ))}
      </div>
    </>
  );
}

export function ClosingCta({ title, href, cta }: { title: string; href: string; cta: string }) {
  return (
    <section className="relative mt-24 overflow-hidden">
      <Image src={img("1504681869696-d977211a5f4c", 2000)} alt="" fill sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-brand-950/90 via-brand-900/60 to-transparent" />
      <div className="relative mx-auto max-w-7xl px-4 py-24 text-white sm:px-6">
        <h2 className="max-w-md text-4xl font-semibold sm:text-5xl">{title}</h2>
        <Link href={href} className="mt-8 inline-flex items-center gap-2 rounded-full bg-paper px-6 py-3.5 font-semibold text-ink hover:bg-white">
          {cta} <ArrowRight className="size-4" />
        </Link>
      </div>
    </section>
  );
}
