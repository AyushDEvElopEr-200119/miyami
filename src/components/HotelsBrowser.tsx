"use client";

import { useMemo, useState } from "react";
import { Map, SlidersHorizontal } from "lucide-react";
import { HotelCard } from "./Cards";
import { hotels, usd } from "@/lib/data";

const AMENITIES = ["Free Wi-Fi", "Pool", "Free breakfast", "Pet friendly", "Spa", "Fitness center"];

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 py-1.5 text-sm">
      <input type="checkbox" checked={checked} onChange={onChange} className="size-4 accent-sea-600" />
      {label}
    </label>
  );
}

export default function HotelsBrowser() {
  const [maxPrice, setMaxPrice] = useState(500);
  const [stars, setStars] = useState<number[]>([]);
  const [freeCancel, setFreeCancel] = useState(false);
  const [payLater, setPayLater] = useState(false);
  const [amen, setAmen] = useState<string[]>([]);
  const [sort, setSort] = useState("recommended");
  const [showFilters, setShowFilters] = useState(false);

  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const results = useMemo(() => {
    const r = hotels.filter(
      (h) =>
        h.price <= maxPrice &&
        (stars.length === 0 || stars.includes(h.stars)) &&
        (!freeCancel || h.freeCancellation) &&
        (!payLater || h.payLater) &&
        amen.every((a) => h.amenities.some((x) => x.toLowerCase().includes(a.toLowerCase())))
    );
    if (sort === "price-asc") r.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") r.sort((a, b) => b.price - a.price);
    if (sort === "rating") r.sort((a, b) => b.rating - a.rating);
    return r;
  }, [maxPrice, stars, freeCancel, payLater, amen, sort]);

  const filters = (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl border border-line bg-sea-100 p-4">
        <Map className="size-8 text-sea-600" />
        <p className="mt-2 font-bold">View on map</p>
        <p className="text-xs text-muted">See hotels by neighborhood</p>
      </div>
      <div>
        <h3 className="font-bold">Popular filters</h3>
        <Check label="Free cancellation" checked={freeCancel} onChange={() => setFreeCancel(!freeCancel)} />
        <Check label="Reserve now, pay later" checked={payLater} onChange={() => setPayLater(!payLater)} />
      </div>
      <div>
        <div className="flex justify-between">
          <h3 className="font-bold">Nightly price</h3>
          <span className="text-sm font-semibold text-sea-700">Up to {usd(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={100}
          max={500}
          step={10}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="mt-3 w-full accent-sea-600"
        />
        <div className="flex justify-between text-xs text-muted">
          <span>$100</span>
          <span>$500+</span>
        </div>
      </div>
      <div>
        <h3 className="mb-2 font-bold">Star rating</h3>
        <div className="flex gap-2">
          {[3, 4, 5].map((s) => (
            <button
              key={s}
              onClick={() => setStars(toggle(stars, s))}
              className={`flex-1 rounded-xl border py-2 text-sm font-semibold ${
                stars.includes(s) ? "border-sea-700 bg-sea-700 text-white" : "border-line hover:border-sea-500"
              }`}
            >
              {s}★
            </button>
          ))}
        </div>
      </div>
      <div>
        <h3 className="font-bold">Amenities</h3>
        {AMENITIES.map((a) => (
          <Check key={a} label={a} checked={amen.includes(a)} onChange={() => setAmen(toggle(amen, a))} />
        ))}
      </div>
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
      <aside className="hidden lg:block">{filters}</aside>

      <div>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="font-semibold">
            {results.length} {results.length === 1 ? "property" : "properties"} found
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 rounded-xl border border-line px-4 py-2 text-sm font-semibold lg:hidden"
            >
              <SlidersHorizontal className="size-4" /> Filters
            </button>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort by"
              className="rounded-xl border border-line bg-white px-4 py-2 text-sm font-semibold"
            >
              <option value="recommended">Sort: Recommended</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="rating">Guest rating</option>
            </select>
          </div>
        </div>

        {showFilters && <div className="mb-6 rounded-2xl border border-line p-4 lg:hidden">{filters}</div>}

        <div data-stagger className="space-y-5">
          {results.map((h) => (
            <HotelCard key={h.slug} hotel={h} layout="row" />
          ))}
          {results.length === 0 && (
            <div className="rounded-2xl border border-dashed border-line p-12 text-center">
              <p className="font-bold">No hotels match those filters.</p>
              <p className="text-sm text-muted">Try raising your price limit or clearing a filter.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
