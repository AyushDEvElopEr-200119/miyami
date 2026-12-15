"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Anchor, ArrowRight, ChevronDown, Compass, MapPin, Moon, Ship, Users } from "lucide-react";
import { RatingBadge } from "@/components/Cards";
import { addDays, fmtDate, fromISO, plural, useToday, type ISO } from "@/components/DatePicker";
import { ListingHero, NoResults, Pill, SelectCell } from "@/components/ListingParts";
import { usd } from "@/lib/data";
import { CABINS, cruisePrice, cruises, type Cruise } from "@/lib/rentals";

const ANY = "Anywhere";
const REGIONS = [ANY, ...new Set(cruises.map((c) => c.region))];
const PORTS = ["Any port", ...new Set(cruises.map((c) => c.port))];
const LENGTHS = ["Any length", "3–5 nights", "6+ nights"];

/** Next departures at least a week away, on the ship's sailing day and in season. */
export function departures(cruise: Cruise, today: ISO, count = 4): ISO[] {
  const out: ISO[] = [];
  let d = addDays(today, 7);
  while (fromISO(d).getDay() !== cruise.weekday) d = addDays(d, 1);
  for (let i = 0; out.length < count && i < 60; i++, d = addDays(d, 7)) {
    if (!cruise.months || cruise.months.includes(fromISO(d).getMonth() + 1)) out.push(d);
  }
  return out;
}

export default function CruisesBrowser() {
  const [region, setRegion] = useState(ANY);
  const [port, setPort] = useState(PORTS[0]);
  const [length, setLength] = useState(LENGTHS[0]);
  const [guests, setGuests] = useState(2);
  const [sort, setSort] = useState("recommended");
  const today = useToday();

  const results = cruises.filter(
    (c) =>
      (region === ANY || c.region === region) &&
      (port === PORTS[0] || c.port === port) &&
      (length === LENGTHS[0] || (length === LENGTHS[1] ? c.nights <= 5 : c.nights >= 6)),
  );
  if (sort === "price") results.sort((a, b) => a.price - b.price);
  if (sort === "rating") results.sort((a, b) => b.rating - a.rating);
  if (sort === "short") results.sort((a, b) => a.nights - b.nights || a.price - b.price);

  const reset = () => {
    setRegion(ANY);
    setPort(PORTS[0]);
    setLength(LENGTHS[0]);
  };

  return (
    <>
      <ListingHero photo="1559599746-8823b38544c6" title="Set sail on a" accent="cruise." text="Unpack once and wake up somewhere new. Every total includes port taxes and fees.">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <SelectCell icon={<Compass className="size-5" />} label="Where to?" value={region} onChange={setRegion} options={REGIONS} />
          <SelectCell icon={<MapPin className="size-5" />} label="Leaving from" value={port} onChange={setPort} options={PORTS} />
          <SelectCell icon={<Moon className="size-5" />} label="Length" value={length} onChange={setLength} options={LENGTHS} />
          <SelectCell
            icon={<Users className="size-5" />}
            label="Travelers"
            value={String(guests)}
            onChange={(v) => setGuests(Number(v))}
            options={[1, 2, 3, 4].map((n) => ({ value: String(n), label: plural(n, "traveler") }))}
          />
        </div>
      </ListingHero>

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="font-semibold" aria-live="polite">
            {plural(results.length, "cruise")} found
          </p>
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by" className="rounded-xl border border-line bg-white px-4 py-2 text-sm font-semibold">
            <option value="recommended">Sort: Recommended</option>
            <option value="price">Price: low to high</option>
            <option value="rating">Guest rating</option>
            <option value="short">Shortest first</option>
          </select>
        </div>
        {results.length === 0 ? (
          <NoResults what="cruises" onReset={reset} />
        ) : (
          <div data-stagger className="space-y-6">
            {results.map((c) => (
              <CruiseCard key={c.slug} cruise={c} guests={guests} today={today} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function CruiseCard({ cruise, guests, today }: { cruise: Cruise; guests: number; today: ISO }) {
  const [cabinId, setCabinId] = useState<string>("inside");
  const [picked, setPicked] = useState(0);
  const [open, setOpen] = useState(false);
  // Empty until the browser tells us today's date.
  const dates = today ? departures(cruise, today) : [];
  const sail = dates[picked];
  const p = cruisePrice(cruise, cabinId, guests);
  const discount = cruise.originalPrice ? Math.round((1 - cruise.price / cruise.originalPrice) * 100) : 0;
  const href = `/checkout?${new URLSearchParams({ type: "cruise", slug: cruise.slug, cabin: cabinId, guests: String(guests), sail: sail ?? "" })}`;
  const ports = cruise.stops
    .slice(1, -1)
    .map((s) => s.split(" · ")[0])
    .filter((s, i, all) => s !== "Day at sea" && all.indexOf(s) === i);

  return (
    <article className="group rounded-[2rem] bg-paper p-3 transition-shadow hover:shadow-2xl hover:shadow-brand-950/10">
      <div className="flex flex-col gap-5 lg:flex-row">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[1.5rem] lg:aspect-auto lg:w-96 lg:shrink-0">
          <Image src={cruise.image} alt={cruise.name} fill sizes="(max-width: 1024px) 100vw, 384px" className="object-cover transition duration-700 group-hover:scale-105" />
          {discount > 0 && <span className="absolute left-4 top-4 rounded-full bg-sun-500 px-3 py-1 text-xs font-bold text-white">−{discount}%</span>}
          <span className="absolute bottom-4 left-4 rounded-full bg-paper/95 px-3 py-1 text-xs font-bold text-ink">{plural(cruise.nights, "night")}</span>
        </div>

        <div className="flex min-w-0 flex-1 flex-col px-2 py-2 lg:pr-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
              <Ship className="size-4 text-brand-600" /> {cruise.ship}
            </p>
            <RatingBadge rating={cruise.rating} reviews={cruise.reviews} />
          </div>
          <h3 className="mt-2 font-display text-2xl font-semibold leading-tight">{cruise.name}</h3>
          <p className="mt-1 text-sm text-ink/70">{cruise.description}</p>
          <p className="mt-3 flex items-start gap-1.5 text-sm">
            <Anchor className="mt-0.5 size-4 shrink-0 text-brand-600" />
            <span>
              <b>Round trip from {cruise.port}</b> · {ports.join(" → ")}
            </span>
          </p>

          <div className="mt-5 grid gap-4 xl:grid-cols-2">
            <div>
              <p className="mb-2 text-sm font-semibold">Departure</p>
              <div className="flex min-h-9 flex-wrap gap-2">
                {dates.map((d, i) => (
                  <Pill key={d} on={i === picked} onClick={() => setPicked(i)}>
                    {fmtDate(d)}
                  </Pill>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold">Cabin</p>
              <div className="flex flex-wrap gap-2">
                {CABINS.map((c) => (
                  <Pill key={c.id} on={c.id === cabinId} onClick={() => setCabinId(c.id)}>
                    {c.label}
                  </Pill>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-5">
            <div className="text-xs">
              <p className="text-muted">Includes {cruise.includes.join(", ").toLowerCase()}</p>
              {cruise.freeCancellation && <p className="mt-1 font-semibold text-emerald-700">✓ Free cancellation</p>}
            </div>
            <div className="ml-auto flex items-end gap-4">
              <div className="text-right">
                <p className="text-sm text-muted">
                  {cruise.originalPrice && cabinId === "inside" && <span className="mr-1.5 line-through">{usd(cruise.originalPrice)}</span>}
                  <span className="text-2xl font-bold text-ink">{usd(p.perPerson)}</span> /person
                </p>
                <p className="text-[11px] text-muted">
                  {usd(p.total)} total for {guests}
                  {guests === 1 && " (solo pays two fares)"}
                </p>
              </div>
              <Link
                href={href}
                aria-label={`Book ${cruise.name}`}
                className="flex shrink-0 items-center gap-1.5 rounded-full bg-sun-500 px-5 py-3 text-sm font-semibold text-white hover:bg-sun-600"
              >
                Book <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
      >
        {open ? "Hide" : "See"} day-by-day itinerary <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ol className="animate-menu grid gap-3 px-2 pb-3 pt-2 sm:grid-cols-2 lg:grid-cols-4">
          {cruise.stops.map((s, i) => (
            <li key={i} className="rounded-2xl border border-line bg-white p-4 text-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
                Day {i + 1}
                {sail && ` · ${fmtDate(addDays(sail, i))}`}
              </p>
              <p className="mt-1 font-semibold">{s}</p>
            </li>
          ))}
        </ol>
      )}
    </article>
  );
}
