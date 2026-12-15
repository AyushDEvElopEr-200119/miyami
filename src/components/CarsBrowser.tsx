"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Briefcase, CalendarDays, Clock, DoorOpen, Fuel, MapPin, SlidersHorizontal, Users, Zap } from "lucide-react";
import { DatePicker, fmtDate, plural, useTrip } from "@/components/DatePicker";
import { ButtonCell, ListingHero, NoResults, Pill, SelectCell } from "@/components/ListingParts";
import { usd } from "@/lib/data";
import { CAR_EXTRAS, CAR_LOCATIONS, CAR_TIMES, CAR_TYPES, carPrice, cars, type Car, type CarType } from "@/lib/rentals";

const MAX = 250;
const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

export default function CarsBrowser() {
  const [place, setPlace] = useState(CAR_LOCATIONS[0]);
  const [time, setTime] = useState("10:00 AM");
  const [trip, setTrip, days] = useTrip();
  const [types, setTypes] = useState<CarType[]>([]);
  const [seats, setSeats] = useState(0);
  const [maxPrice, setMaxPrice] = useState(MAX);
  const [freeCancel, setFreeCancel] = useState(false);
  const [extras, setExtras] = useState<string[]>([]);
  const [sort, setSort] = useState("price-asc");
  const [showFilters, setShowFilters] = useState(false);

  const results = cars.filter((c) => (types.length === 0 || types.includes(c.type)) && c.seats >= seats && c.price <= maxPrice && (!freeCancel || c.freeCancellation));
  results.sort((a, b) => (sort === "price-desc" ? b.price - a.price : sort === "seats" ? b.seats - a.seats || a.price - b.price : a.price - b.price));

  const reset = () => {
    setTypes([]);
    setSeats(0);
    setMaxPrice(MAX);
    setFreeCancel(false);
  };

  const filters = (
    <div className="space-y-6">
      <div>
        <h3 className="font-bold">Car type</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {CAR_TYPES.map((t) => (
            <Pill key={t} on={types.includes(t)} onClick={() => setTypes(toggle(types, t))}>
              {t}
            </Pill>
          ))}
        </div>
      </div>
      <div>
        <h3 className="font-bold">Seats</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {[0, 5, 7].map((s) => (
            <Pill key={s} on={seats === s} onClick={() => setSeats(s)}>
              {s === 0 ? "Any" : `${s}+`}
            </Pill>
          ))}
        </div>
      </div>
      <div>
        <div className="flex justify-between">
          <h3 className="font-bold">Daily price</h3>
          <span className="text-sm font-semibold text-sea-700">Up to {usd(maxPrice)}</span>
        </div>
        <input
          type="range"
          aria-label="Highest daily price"
          min={30}
          max={MAX}
          step={10}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="mt-3 w-full accent-sea-600"
        />
      </div>
      <label className="flex cursor-pointer items-center gap-3 text-sm">
        <input type="checkbox" checked={freeCancel} onChange={() => setFreeCancel(!freeCancel)} className="size-4 accent-sea-600" /> Free cancellation
      </label>
      <div className="rounded-2xl border border-line bg-sea-100 p-4">
        <h3 className="font-bold">Add to your rental</h3>
        <p className="text-xs text-muted">Included in the totals shown</p>
        <div className="mt-2">
          {CAR_EXTRAS.map((e) => (
            <label key={e.id} className="flex cursor-pointer items-center gap-3 py-1.5 text-sm">
              <input type="checkbox" checked={extras.includes(e.id)} onChange={() => setExtras(toggle(extras, e.id))} className="size-4 accent-sea-600" />
              <span className="flex-1">{e.label}</span>
              <span className="text-muted">{usd(e.perDay)}/day</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <ListingHero photo="1500530855697-b586d89ba3ee" title="Car" accent="rentals." text="Pick up at the airport and go. Every total includes taxes and airport fees.">
        <div className="flex flex-col gap-2 lg:flex-row">
          <SelectCell icon={<MapPin className="size-5" />} label="Pick-up and drop-off" value={place} onChange={setPlace} options={CAR_LOCATIONS} className="lg:flex-[1.4]" />
          <DatePicker
            mode="range"
            title="Pick-up – drop-off"
            words={{ start: "pick-up", end: "drop-off", unit: "day" }}
            value={{ start: trip.checkIn, end: trip.checkOut }}
            onChange={(v) => setTrip({ checkIn: v.start, checkOut: v.end! })}
            className="flex flex-col gap-2 sm:flex-row lg:flex-[1.8]"
            trigger={(open, isOpen) => (
              <>
                <ButtonCell icon={<CalendarDays className="size-5" />} label="Pick-up" value={fmtDate(trip.checkIn)} onClick={open} active={isOpen} />
                <ButtonCell icon={<CalendarDays className="size-5" />} label="Drop-off" value={`${fmtDate(trip.checkOut)} · ${plural(days, "day")}`} onClick={open} active={isOpen} />
              </>
            )}
          />
          <SelectCell icon={<Clock className="size-5" />} label="Time" value={time} onChange={setTime} options={CAR_TIMES} className="lg:flex-[0.8]" />
        </div>
      </ListingHero>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 pt-10 sm:px-6 lg:grid-cols-[280px_1fr]">
        <aside className="hidden lg:block">{filters}</aside>
        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="font-semibold" aria-live="polite">
              {plural(results.length, "car")} at {place}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                aria-expanded={showFilters}
                className="flex items-center gap-2 rounded-xl border border-line px-4 py-2 text-sm font-semibold lg:hidden"
              >
                <SlidersHorizontal className="size-4" /> Filters & extras
              </button>
              <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by" className="rounded-xl border border-line bg-white px-4 py-2 text-sm font-semibold">
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="seats">Most seats</option>
              </select>
            </div>
          </div>
          {showFilters && <div className="mb-6 rounded-2xl border border-line p-4 lg:hidden">{filters}</div>}
          {results.length === 0 ? (
            <NoResults what="cars" onReset={reset} />
          ) : (
            <div data-stagger className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((c) => (
                <CarCard key={c.slug} car={c} days={days} extras={extras} option={`${place} · ${time}`} />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function CarCard({ car, days, extras, option }: { car: Car; days: number; extras: string[]; option: string }) {
  const p = carPrice(car, days, extras);
  const discount = car.originalPrice ? Math.round((1 - car.price / car.originalPrice) * 100) : 0;
  const href = `/checkout?${new URLSearchParams({ type: "car", slug: car.slug, option, extras: extras.join(",") })}`;
  return (
    <article className="group flex flex-col rounded-[2rem] bg-paper p-3 transition-shadow hover:shadow-2xl hover:shadow-brand-950/10">
      <div className="relative aspect-[3/2] overflow-hidden rounded-[1.5rem]">
        <Image
          src={car.image}
          alt={`${car.name}, ${car.group}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 320px"
          className="object-cover transition duration-700 group-hover:scale-105"
        />
        {discount > 0 && <span className="absolute left-3 top-3 rounded-full bg-sun-500 px-3 py-1 text-xs font-bold text-white">−{discount}%</span>}
      </div>
      <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">{car.group}</p>
        <h3 className="mt-1 font-display text-xl font-semibold leading-tight">
          {car.name} <span className="font-sans text-xs font-medium text-muted">or similar</span>
        </h3>
        <ul className="mt-3 grid grid-cols-2 gap-y-1.5 text-sm text-ink/80">
          <li className="flex items-center gap-2">
            <Users className="size-4 text-brand-600" /> {car.seats} seats
          </li>
          <li className="flex items-center gap-2">
            <Briefcase className="size-4 text-brand-600" /> {plural(car.bags, "bag")}
          </li>
          <li className="flex items-center gap-2">
            <DoorOpen className="size-4 text-brand-600" /> {car.doors} doors
          </li>
          <li className="flex items-center gap-2">
            {car.type === "Electric" ? <Zap className="size-4 text-brand-600" /> : <Fuel className="size-4 text-brand-600" />} {car.range}
          </li>
        </ul>
        <p className="mt-3 text-xs text-muted">Automatic · {car.features.join(" · ")}</p>
        {car.freeCancellation && <p className="mt-2 text-xs font-semibold text-emerald-700">✓ Free cancellation</p>}
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            <p className="text-sm text-muted">
              {car.originalPrice && <span className="mr-1.5 line-through">{usd(car.originalPrice)}</span>}
              <span className="text-2xl font-bold text-ink">{usd(car.price)}</span> /day
            </p>
            <p className="text-[11px] text-muted">
              {usd(p.total)} total, {plural(days, "day")}
              {extras.length > 0 && " with extras"}
            </p>
          </div>
          <Link
            href={href}
            aria-label={`Reserve ${car.name} or similar`}
            className="flex shrink-0 items-center gap-1.5 rounded-full bg-sun-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sun-600"
          >
            Reserve <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
