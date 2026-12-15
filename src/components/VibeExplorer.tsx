"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Building2, Mountain, Palmtree, Star, Wine } from "lucide-react";
import { activities, hotels, img, usd } from "@/lib/data";

const vibes = [
  {
    id: "beach",
    label: "Beach Escapes",
    icon: Palmtree,
    image: img("1507525428034-b723cf961d3e", 1400),
    pitch: "Warm sand, turquoise water and zero alarm clocks.",
    hotels: ["ocean-drive-palms-miami", "aloha-shores-honolulu"],
    activities: ["molokini-snorkel-maui"],
  },
  {
    id: "city",
    label: "City Lights",
    icon: Building2,
    image: img("1514565131-fce0801e5785", 1400),
    pitch: "Rooftop bars, Broadway nights and skylines that never sleep.",
    hotels: ["the-hudson-grand-new-york", "lakeshore-hotel-chicago"],
    activities: ["statue-of-liberty-ellis-island"],
  },
  {
    id: "outdoors",
    label: "Great Outdoors",
    icon: Mountain,
    image: img("1469474968028-56623f02e42e", 1400),
    pitch: "Canyons, red rocks and national-park views worth the drive.",
    hotels: ["desert-rose-las-vegas"],
    activities: ["grand-canyon-helicopter-tour", "sedona-red-rock-jeep-tour"],
  },
  {
    id: "wine",
    label: "Food & Wine",
    icon: Wine,
    image: img("1506377247377-2a5b3b417ebb", 1400),
    pitch: "Sip, savor and slow down in America's tastiest regions.",
    hotels: ["golden-gate-lodge-san-francisco"],
    activities: ["napa-valley-wine-tour", "chicago-architecture-river-cruise"],
  },
];

export default function VibeExplorer() {
  const [active, setActive] = useState(vibes[0].id);
  const v = vibes.find((x) => x.id === active)!;
  const picks = [
    ...v.hotels.map((s) => {
      const h = hotels.find((x) => x.slug === s)!;
      return { kind: "Hotel", href: `/hotels/${h.slug}`, title: h.name, sub: `${h.city}, ${h.state}`, image: h.images[0], price: `${usd(h.price)}/night`, rating: `${h.rating.toFixed(1)}/10` };
    }),
    ...v.activities.map((s) => {
      const a = activities.find((x) => x.slug === s)!;
      return { kind: "Do", href: `/activities/${a.slug}`, title: a.title, sub: `${a.city}, ${a.state}`, image: a.images[0], price: `from ${usd(a.price)}`, rating: `${a.rating}★` };
    }),
  ];

  return (
    <div>
      <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
        {vibes.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActive(id)}
            className={`flex shrink-0 items-center gap-2.5 rounded-2xl border-2 px-5 py-3 font-bold transition ${
              active === id ? "border-brand-800 bg-brand-800 text-white" : "border-line bg-white text-ink hover:border-brand-400"
            }`}
          >
            <Icon className="size-5" /> {label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="relative min-h-[340px] overflow-hidden rounded-[2rem]">
          <Image key={v.image} src={v.image} alt={v.label} fill sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-950/90 via-brand-950/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-8 text-white">
            <p className="text-sm font-bold uppercase tracking-widest text-sun-400">Curated for you</p>
            <p className="mt-2 text-4xl font-extrabold">{v.label}</p>
            <p className="mt-2 max-w-sm text-white/85">{v.pitch}</p>
          </div>
        </div>

        <ol className="flex flex-col gap-3">
          {picks.map((p, i) => (
            <li key={p.href}>
              <Link href={p.href} className="group flex items-center gap-4 rounded-2xl border border-line bg-white p-3 transition hover:border-brand-400 hover:shadow-lg">
                <span className="w-8 text-center text-2xl font-extrabold text-brand-200">{String(i + 1).padStart(2, "0")}</span>
                <div className="relative size-20 shrink-0 overflow-hidden rounded-xl">
                  <Image src={p.image} alt="" fill sizes="80px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${p.kind === "Hotel" ? "bg-brand-100 text-brand-800" : "bg-sun-100 text-sun-600"}`}>
                    {p.kind}
                  </span>
                  <p className="mt-1 truncate font-bold group-hover:text-brand-700">{p.title}</p>
                  <p className="flex items-center gap-2 text-sm text-muted">
                    {p.sub} · <Star className="size-3.5 fill-amber-400 text-amber-400" /> {p.rating}
                  </p>
                </div>
                <div className="hidden text-right sm:block">
                  <p className="font-extrabold">{p.price}</p>
                </div>
                <ArrowUpRight className="size-5 shrink-0 text-muted transition group-hover:text-brand-700" />
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
