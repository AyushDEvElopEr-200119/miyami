"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { activities, hotels, img, usd } from "@/lib/data";

/* ---------------- Hero slideshow ---------------- */

const slides = [
  { image: img("1589083130544-0d6a2926e519", 2200), place: "Miami Beach", state: "Florida", temp: "79°F" },
  { image: img("1533106497176-45ae19e68ba2", 2200), place: "Ocean Drive, South Beach", state: "Florida", temp: "76°F" },
  { image: img("1535498730771-e735b998cd64", 2200), place: "Biscayne Bay at sunset", state: "Florida", temp: "77°F" },
  { image: img("1514214246283-d427a95c5d2f", 2200), place: "Lummus Park", state: "Florida", temp: "80°F" },
];

export function HeroSlideshow() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 6500);
    return () => clearInterval(t);
  }, []);
  const s = slides[i];

  return (
    <div className="absolute inset-0 -z-10 overflow-hidden bg-ink">
      {slides.map((sl, n) => (
        <div key={sl.image} className={`absolute inset-0 transition-opacity duration-1000 ${n === i ? "opacity-100" : "opacity-0"}`}>
          <Image
            src={sl.image}
            alt=""
            fill
            priority={n === 0}
            sizes="100vw"
            className={`object-cover ${n === i ? "animate-kenburns" : ""}`}
          />
        </div>
      ))}
      <div className="absolute inset-0 bg-gradient-to-b from-sea-900/65 via-sea-900/35 to-sea-900/90" />

      {/* Now showing */}
      <div className="absolute bottom-[200px] right-6 hidden text-right text-white md:block lg:bottom-[150px] lg:right-10">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/70">Now showing</p>
        <p className="mt-1 font-display text-2xl italic">{s.place}</p>
        <p className="text-sm text-white/80">
          {s.state} · {s.temp} today
        </p>
        <div className="mt-3 flex justify-end gap-1.5">
          {slides.map((sl, n) => (
            <button
              key={sl.place}
              aria-label={`Show ${sl.place}`}
              onClick={() => setI(n)}
              className={`h-1.5 rounded-full transition-all ${n === i ? "w-8 bg-white" : "w-3 bg-white/40"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Budget planner ---------------- */

export function BudgetPlanner() {
  const [budget, setBudget] = useState(900);

  const trips = useMemo(() => {
    const out: { hotel: (typeof hotels)[number]; activity: (typeof activities)[number]; total: number }[] = [];
    for (const h of hotels) {
      const a = activities.find((x) => x.state === h.state) ?? activities.find((x) => x.city === h.city);
      if (!a) continue;
      const total = (h.price + h.taxesAndFees) * 2 + a.price * 2;
      out.push({ hotel: h, activity: a, total });
    }
    return out.sort((x, y) => x.total - y.total);
  }, []);

  const fits = trips.filter((t) => t.total <= budget);

  return (
    <div className="grid gap-10 [&>*]:min-w-0 lg:grid-cols-[380px_1fr]">
      <div className="rounded-[2rem] bg-ocean p-8 text-white">
        <p className="text-sm font-semibold text-sea-300">Total budget for 2 travelers</p>
        <p className="mt-2 font-display text-7xl font-semibold">{usd(budget)}</p>
        <input
          type="range"
          min={300}
          max={1600}
          step={50}
          value={budget}
          onChange={(e) => setBudget(Number(e.target.value))}
          aria-label="Trip budget"
          className="mt-8 w-full accent-flamingo"
        />
        <div className="mt-2 flex justify-between text-xs text-white/60">
          <span>$300</span>
          <span>$1,600</span>
        </div>
        <ul className="mt-8 space-y-2 border-t border-white/15 pt-6 text-sm text-white/80">
          <li>✓ 2 nights, taxes & fees included</li>
          <li>✓ 1 experience for 2 adults</li>
          <li>✓ Free cancellation on most trips</li>
        </ul>
      </div>

      <div>
        <p className="mb-4 text-sm font-semibold text-muted">
          {fits.length} {fits.length === 1 ? "getaway fits" : "getaways fit"} your budget
        </p>
        <div className="grid gap-3 [&>*]:min-w-0">
          {trips.map((t) => {
            const ok = t.total <= budget;
            return (
              <Link
                key={t.hotel.slug}
                href={`/hotels/${t.hotel.slug}`}
                aria-disabled={!ok}
                className={`group flex items-center gap-4 rounded-3xl bg-paper p-3 pr-5 transition ${
                  ok ? "hover:shadow-xl" : "pointer-events-none opacity-35 grayscale"
                }`}
              >
                <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl">
                  <Image src={t.hotel.images[0]} alt="" fill sizes="80px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-xl font-semibold">
                    {t.hotel.city}, {t.hotel.state}
                  </p>
                  <p className="truncate text-sm text-muted">
                    {t.hotel.name} + {t.activity.title}
                  </p>
                </div>
                <p className="text-right">
                  <span className="block text-xl font-bold">{usd(t.total)}</span>
                  <span className="text-xs text-muted">{ok ? "fits your budget" : `${usd(t.total - budget)} over`}</span>
                </p>
                <ArrowUpRight className="hidden size-5 text-muted group-hover:text-ink sm:block" />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Region explorer ---------------- */

const regions = [
  { name: "The Northeast", blurb: "Broadway, fall foliage and lobster rolls.", cities: "New York · Boston · Portland, ME", image: img("1496442226666-8d4d0e62e6e9", 1200) },
  { name: "The South", blurb: "Beaches, barbecue and live music on every corner.", cities: "Miami · Nashville · New Orleans", image: img("1533106497176-45ae19e68ba2", 1200) },
  { name: "The Midwest", blurb: "Lakefront skylines and serious deep dish.", cities: "Chicago · Minneapolis · Detroit", image: img("1494522855154-9297ac14b55f", 1200) },
  { name: "The Southwest", blurb: "Red rocks, big skies and the Grand Canyon.", cities: "Las Vegas · Sedona · Santa Fe", image: img("1500530855697-b586d89ba3ee", 1200) },
  { name: "The West Coast", blurb: "Wine country, surf towns and the Golden Gate.", cities: "San Francisco · Los Angeles · Seattle", image: img("1501594907352-04cda38ebc29", 1200) },
  { name: "Hawaii", blurb: "Reefs, volcanoes and the aloha spirit.", cities: "Honolulu · Maui · Kona", image: img("1507525428034-b723cf961d3e", 1200) },
];

export function RegionExplorer() {
  const [active, setActive] = useState(0);
  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <ul className="divide-y divide-line border-y border-line">
        {regions.map((r, n) => (
          <li key={r.name}>
            <Link
              href="/hotels"
              onMouseEnter={() => setActive(n)}
              onFocus={() => setActive(n)}
              className="group flex items-center gap-6 py-5"
            >
              <span className="w-8 text-sm font-semibold text-muted">{String(n + 1).padStart(2, "0")}</span>
              <span className="flex-1">
                <span className={`block font-display text-3xl font-semibold transition sm:text-4xl ${n === active ? "text-sea-600 italic" : "text-ink"}`}>
                  {r.name}
                </span>
                <span className={`block overflow-hidden text-sm text-muted transition-all ${n === active ? "mt-1 max-h-10" : "max-h-0"}`}>
                  {r.cities}
                </span>
              </span>
              <ArrowRight className={`size-6 transition ${n === active ? "translate-x-0 text-sea-600" : "-translate-x-2 text-line"}`} />
            </Link>
          </li>
        ))}
      </ul>

      <div className="relative hidden min-h-[480px] overflow-hidden rounded-[2.5rem] lg:block">
        {regions.map((r, n) => (
          <Image
            key={r.name}
            src={r.image}
            alt={r.name}
            fill
            sizes="50vw"
            className={`object-cover transition-opacity duration-500 ${n === active ? "opacity-100" : "opacity-0"}`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-8 text-white">
          <p className="font-display text-3xl italic">{regions[active].blurb}</p>
        </div>
      </div>
    </div>
  );
}
