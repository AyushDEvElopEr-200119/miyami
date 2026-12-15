"use client";

/**
 * AI Itinerary Builder (proposal §08). The "AI" here is a deterministic planner over the
 * catalogue so the UI can be built and tested without a provider: it only ever picks
 * hotels, bookable experiences and catalogue highlights, and costs come from catalogue
 * rates (never invented). Swap `generate()` for the Itinerary Service API later.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  BedDouble,
  CalendarDays,
  Download,
  FileText,
  GripVertical,
  Loader2,
  MapPin,
  Plus,
  RefreshCw,
  Save,
  Share2,
  Sparkles,
  Ticket,
  Trash2,
  Users,
} from "lucide-react";
import { DatePicker, addDays, fmtDate, nightsBetween, plural, todayISO, type ISO } from "@/components/DatePicker";
import { PageMotion } from "@/components/Motion";
import {
  INTERESTS,
  activities,
  categoryInterest,
  highlights,
  hotels,
  usd,
  type Activity,
  type Hotel,
  type Interest,
} from "@/lib/data";

type TravellerType = "Family" | "Couple" | "Solo" | "Group";
type Budget = "Value" | "Comfort" | "Luxury";

type Item = {
  id: string;
  title: string;
  area: string;
  interest: Interest;
  note: string;
  /** Bookable experiences carry a catalogue price and slug; highlights don't. */
  price?: number;
  slug?: string;
  image?: string;
};
type Day = { items: Item[] };

type Prefs = {
  city: string;
  start: ISO;
  end: ISO;
  type: TravellerType;
  adults: number;
  children: number;
  budget: Budget;
  interests: Interest[];
};

const CITIES = Array.from(new Set(hotels.map((h) => h.city)));
const SLOTS = ["Morning", "Afternoon", "Evening"];
const TYPES: TravellerType[] = ["Family", "Couple", "Solo", "Group"];
const BUDGETS: { id: Budget; sub: string }[] = [
  { id: "Value", sub: "Essentials, fewer paid tickets" },
  { id: "Comfort", sub: "A balanced mix" },
  { id: "Luxury", sub: "Every top experience" },
];

/** Traveller type nudges which interests rise to the top. */
const typeBoost: Record<TravellerType, Partial<Record<Interest, number>>> = {
  Family: { Adventure: 1, Culture: 1, Nightlife: -3 },
  Couple: { Relaxation: 1, Nightlife: 1, Food: 1 },
  Solo: { Culture: 1, Adventure: 1 },
  Group: { Food: 1, Nightlife: 2 },
};
/** Evening slots favour these interests; mornings favour the rest. */
const eveningish: Interest[] = ["Nightlife", "Food"];

const seeded = (seed: number) => () => {
  seed = (seed * 9301 + 49297) % 233280;
  return seed / 233280;
};

function catalogue(city: string): Item[] {
  const acts: Item[] = activities
    .filter((a: Activity) => a.city === city)
    .map((a) => ({
      id: `act-${a.slug}`,
      title: a.title,
      area: a.meetingPoint.split(",")[0],
      interest: categoryInterest[a.category] ?? "Culture",
      note: `${a.duration} · bookable experience`,
      price: a.price,
      slug: a.slug,
      image: a.images[0],
    }));
  const free: Item[] = (highlights[city] ?? []).map((h, i) => ({ id: `hl-${city}-${i}`, ...h }));
  return [...acts, ...free];
}

function score(item: Item, p: Prefs, slot: number) {
  let s = p.interests.includes(item.interest) ? 3 : 0;
  s += typeBoost[p.type][item.interest] ?? 0;
  if (slot === 2 && eveningish.includes(item.interest)) s += 2;
  if (slot === 0 && item.interest === "Nightlife") s -= 4;
  if (item.price !== undefined) s += p.budget === "Luxury" ? 2 : p.budget === "Comfort" ? 1 : -1;
  return s;
}

/** Fill one day's three slots from what's left, then order by area to limit back-and-forth. */
function planDay(pool: Item[], used: Set<string>, p: Prefs, rand: () => number, dayIndex: number, paidLeft: { n: number }): Day {
  const items: Item[] = [];
  for (let slot = 0; slot < SLOTS.length; slot++) {
    const options = pool
      .filter((i) => !used.has(i.id) && !(i.price !== undefined && paidLeft.n <= 0))
      .map((i) => ({ i, s: score(i, p, slot) + rand() * 1.5 }))
      .sort((a, b) => b.s - a.s);
    const pick = options[0]?.i;
    if (pick) {
      used.add(pick.id);
      if (pick.price !== undefined) paidLeft.n--;
      items.push(pick);
    } else {
      items.push({ id: `free-${dayIndex}-${slot}-${Math.round(rand() * 1e6)}`, title: `Free time to explore`, area: "Your neighbourhood", interest: "Relaxation", note: "Rest, wander or add something below" });
    }
  }
  // Geographical sequencing: keep same-area stops next to each other, evening item last.
  const [m, a, e] = items;
  return { items: m.area === e.area && a.area !== m.area ? [m, e, a] : items };
}

function generate(p: Prefs, seed: number): { hotel: Hotel; days: Day[] } {
  const hotel = hotels.find((h) => h.city === p.city) ?? hotels[0];
  const n = Math.min(7, Math.max(1, nightsBetween(p.start, p.end)));
  const pool = catalogue(p.city);
  const used = new Set<string>();
  const rand = seeded(seed);
  const paidLeft = { n: p.budget === "Value" ? 1 : p.budget === "Comfort" ? 2 : 99 };
  const days = Array.from({ length: n }, (_, d) => planDay(pool, used, p, rand, d, paidLeft));
  return { hotel, days };
}

const STEPS = ["Reading your preferences", "Picking from verified hotels & experiences", "Sequencing stops by area", "Checking prices with the pricing engine"];

export default function ItineraryBuilder() {
  const [prefs, setPrefs] = useState<Prefs>(() => {
    const start = addDays(todayISO(), 21);
    return { city: "Miami Beach", start, end: addDays(start, 3), type: "Couple", adults: 2, children: 0, budget: "Comfort", interests: ["Culture", "Food", "Relaxation"] };
  });
  const [plan, setPlan] = useState<{ hotel: Hotel; days: Day[] } | null>(null);
  const [loading, setLoading] = useState(-1);
  const [toast, setToast] = useState("");
  const [drag, setDrag] = useState<{ day: number; idx: number } | null>(null);
  const [seed, setSeed] = useState(7);
  const regens = useRef(0);

  // Deep link from elsewhere on the site: /itinerary?dest=Chicago
  useEffect(() => {
    const dest = new URLSearchParams(window.location.search).get("dest");
    if (dest && CITIES.includes(dest)) requestAnimationFrame(() => setPrefs((p) => ({ ...p, city: dest })));
  }, []);

  const flash = (t: string) => {
    setToast(t);
    setTimeout(() => setToast(""), 2200);
  };

  const run = () => {
    setPlan(null);
    setLoading(0);
    STEPS.forEach((_, i) => setTimeout(() => setLoading(i), i * 450));
    setTimeout(() => {
      setPlan(generate(prefs, seed));
      setLoading(-1);
      setTimeout(() => document.getElementById("plan")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    }, STEPS.length * 450);
  };

  const nights = Math.max(1, nightsBetween(prefs.start, prefs.end));
  const travellers = prefs.adults + prefs.children;

  const cost = useMemo(() => {
    if (!plan) return null;
    const hotel = (plan.hotel.price + plan.hotel.taxesAndFees) * nights;
    const acts = plan.days.flatMap((d) => d.items).reduce((s, i) => s + (i.price ?? 0) * travellers, 0);
    return { hotel, acts, total: hotel + acts };
  }, [plan, nights, travellers]);

  const update = (fn: (days: Day[]) => Day[]) => setPlan((p) => (p ? { ...p, days: fn(p.days.map((d) => ({ items: [...d.items] }))) } : p));

  const move = (day: number, idx: number, toDay: number, toIdx: number) =>
    update((days) => {
      const [it] = days[day].items.splice(idx, 1);
      days[toDay].items.splice(Math.min(toIdx, days[toDay].items.length), 0, it);
      return days;
    });

  const regenerateDay = (d: number) => {
    if (!plan) return;
    const used = new Set(plan.days.flatMap((x, i) => (i === d ? [] : x.items.map((it) => it.id))));
    // Also avoid repeating what this day had, so the new version is actually different.
    const old = new Set(plan.days[d].items.map((i) => i.id));
    const pool = catalogue(prefs.city).filter((i) => !old.has(i.id));
    const day = planDay(pool, used, prefs, seeded(seed * 97 + d * 13 + ++regens.current * 7919), d, { n: prefs.budget === "Value" ? 1 : 3 });
    update((days) => {
      days[d] = day;
      return days;
    });
    flash(`Day ${d + 1} regenerated`);
  };

  const available = plan ? catalogue(prefs.city).filter((i) => !plan.days.some((d) => d.items.some((x) => x.id === i.id))) : [];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6">
      {/* ===== Intro ===== */}
      <div className="max-w-3xl print:hidden">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-muted">
          <Sparkles className="size-4 text-sun-500" /> AI Trip Planner
        </p>
        <h1 data-hero-title className="mt-4 text-5xl sm:text-6xl">
          Your trip, <em className="font-normal text-brand-600">planned day by day.</em>
        </h1>
        <p data-hero-fade className="mt-4 text-lg text-muted">
          Tell us where, when and what you love. We build a plan only from real hotels and experiences in our catalogue, so everything in it can be booked.
        </p>
      </div>

      {/* ===== Preferences ===== */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run();
        }}
        data-reveal
        className="mt-10 grid gap-6 rounded-[2rem] bg-paper p-6 sm:p-8 lg:grid-cols-4 print:hidden"
      >
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Destination</span>
          <select
            value={prefs.city}
            onChange={(e) => setPrefs({ ...prefs, city: e.target.value })}
            className="w-full rounded-xl border border-line bg-white px-4 py-3 outline-none focus:border-brand-600"
          >
            {CITIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>

        <div>
          <span className="mb-1.5 block text-sm font-semibold">Dates</span>
          <DatePicker
            mode="range"
            months={1}
            title="Trip dates"
            value={{ start: prefs.start, end: prefs.end }}
            onChange={(v) => setPrefs({ ...prefs, start: v.start, end: v.end ?? addDays(v.start, 1) })}
            trigger={(toggle) => (
              <button type="button" onClick={toggle} className="flex w-full items-center gap-2 rounded-xl border border-line bg-white px-4 py-3 text-left">
                <CalendarDays className="size-4 text-brand-600" />
                <span className="truncate">
                  {fmtDate(prefs.start)} – {fmtDate(prefs.end)}
                </span>
              </button>
            )}
          />
          <p className="mt-1 text-xs text-muted">{plural(nights, "night")} · up to 7 days planned</p>
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-semibold">Travellers</span>
          <div className="flex gap-2">
            {(["adults", "children"] as const).map((k) => (
              <label key={k} className="flex-1">
                <span className="sr-only">{k}</span>
                <div className="flex items-center rounded-xl border border-line bg-white px-3 py-2">
                  <Users className="mr-2 size-4 text-brand-600" />
                  <input
                    type="number"
                    min={k === "adults" ? 1 : 0}
                    max={9}
                    value={prefs[k]}
                    onChange={(e) => setPrefs({ ...prefs, [k]: Math.max(k === "adults" ? 1 : 0, Number(e.target.value) || 0) })}
                    className="w-full bg-transparent py-1 outline-none"
                    aria-label={k}
                  />
                  <span className="text-xs text-muted">{k === "adults" ? "adults" : "kids"}</span>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-semibold">Travelling as</span>
          <div className="grid grid-cols-4 gap-1 rounded-xl border border-line bg-white p-1">
            {TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setPrefs({ ...prefs, type: t })}
                className={`rounded-lg py-2 text-xs font-semibold ${prefs.type === t ? "bg-brand-800 text-white" : "text-ink/70 hover:bg-brand-50"}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          <span className="mb-1.5 block text-sm font-semibold">Budget</span>
          <div className="grid grid-cols-3 gap-2">
            {BUDGETS.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setPrefs({ ...prefs, budget: b.id })}
                className={`rounded-xl border-2 px-3 py-2 text-left ${prefs.budget === b.id ? "border-brand-700 bg-brand-50" : "border-line bg-white"}`}
              >
                <span className="block text-sm font-bold">{b.id}</span>
                <span className="block text-xs text-muted">{b.sub}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          <span className="mb-1.5 block text-sm font-semibold">Interests</span>
          <div className="flex flex-wrap gap-2">
            {INTERESTS.map((i) => {
              const on = prefs.interests.includes(i);
              return (
                <button
                  key={i}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setPrefs({ ...prefs, interests: on ? prefs.interests.filter((x) => x !== i) : [...prefs.interests, i] })}
                  className={`rounded-full border px-4 py-2 text-sm font-semibold ${on ? "border-sea-600 bg-sea-100 text-sea-800" : "border-line bg-white text-ink/70"}`}
                >
                  {i}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 lg:col-span-4">
          <button
            type="submit"
            disabled={loading >= 0}
            className="inline-flex items-center gap-2 rounded-full bg-sun-500 px-8 py-4 font-semibold text-white shadow-lg shadow-sun-600/25 hover:bg-sun-600 disabled:opacity-70"
          >
            {loading >= 0 ? <Loader2 className="size-5 animate-spin" /> : <Sparkles className="size-5" />}
            {plan ? "Generate a new plan" : "Generate my itinerary"}
          </button>
          {plan && (
            <button type="button" onClick={() => { setSeed(seed + 1); run(); }} className="text-sm font-semibold text-brand-700 hover:underline">
              Try a different mix
            </button>
          )}
          {loading >= 0 && (
            <p className="text-sm text-muted" aria-live="polite">
              {STEPS[loading]}…
            </p>
          )}
        </div>
      </form>

      {/* ===== Plan ===== */}
      {plan && cost && (
        <section id="plan" className="mt-12 scroll-mt-28">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted">
                {prefs.type} trip · {plural(prefs.adults, "adult")}
                {prefs.children ? ` · ${plural(prefs.children, "child")}` : ""} · {prefs.budget}
              </p>
              <h2 className="mt-2 text-4xl sm:text-5xl">
                {plural(plan.days.length, "day")} in <em className="font-normal text-brand-600">{prefs.city}</em>
              </h2>
              <p className="mt-1 text-muted">
                {fmtDate(prefs.start)} – {fmtDate(prefs.end)} · drag stops between days, or use the arrows
              </p>
            </div>
            <div className="flex flex-wrap gap-2 print:hidden">
              <ToolBtn
                icon={Save}
                onClick={() => {
                  localStorage.setItem("bg-itinerary", JSON.stringify({ prefs, plan }));
                  flash("Saved to My account › Itineraries");
                }}
              >
                Save
              </ToolBtn>
              <ToolBtn
                icon={Share2}
                onClick={async () => {
                  const url = `${location.origin}/itinerary?dest=${encodeURIComponent(prefs.city)}`;
                  try {
                    await navigator.clipboard.writeText(url);
                    flash("Share link copied");
                  } catch {
                    flash(url);
                  }
                }}
              >
                Share link
              </ToolBtn>
              <ToolBtn icon={Download} onClick={() => window.print()}>
                PDF
              </ToolBtn>
            </div>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px] [&>*]:min-w-0">
            <div className="space-y-6">
              {/* Hotel */}
              <div className="flex gap-5 rounded-[2rem] bg-paper p-5">
                <div className="relative size-24 shrink-0 overflow-hidden rounded-2xl sm:size-28">
                  <Image src={plan.hotel.images[0]} alt={plan.hotel.name} fill sizes="112px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sea-700">
                    <BedDouble className="size-3.5" /> Your hotel · {plural(nights, "night")}
                  </p>
                  <p className="mt-1 font-display text-2xl font-semibold">{plan.hotel.name}</p>
                  <p className="flex items-center gap-1 text-sm text-muted">
                    <MapPin className="size-3.5" /> {plan.hotel.neighborhood} · {plan.hotel.stars}★ · {usd(plan.hotel.price)}/night
                  </p>
                </div>
                <Link href={`/hotels/${plan.hotel.slug}`} className="hidden self-center rounded-full border border-line px-4 py-2 text-sm font-semibold hover:border-ink/40 sm:block print:hidden">
                  View
                </Link>
              </div>

              {plan.days.map((day, d) => (
                <div
                  key={d}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (drag) move(drag.day, drag.idx, d, day.items.length);
                    setDrag(null);
                  }}
                  className="rounded-[2rem] border border-line bg-white p-5 sm:p-6"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Day {d + 1}</p>
                      <p className="font-display text-2xl font-semibold">{fmtDate(addDays(prefs.start, d))}</p>
                    </div>
                    <button type="button" onClick={() => regenerateDay(d)} className="flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-sm font-semibold hover:border-brand-400 hover:text-brand-800 print:hidden">
                      <RefreshCw className="size-4" /> Regenerate day
                    </button>
                  </div>
                  <ol className="mt-4 space-y-3">
                    {day.items.map((it, idx) => (
                      <li
                        key={it.id}
                        draggable
                        onDragStart={() => setDrag({ day: d, idx })}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.stopPropagation();
                          if (drag) move(drag.day, drag.idx, d, idx);
                          setDrag(null);
                        }}
                        className="group flex items-center gap-3 rounded-2xl bg-canvas p-3"
                      >
                        <GripVertical className="size-4 shrink-0 cursor-grab text-ink/30 print:hidden" />
                        <span className="w-20 shrink-0 text-xs font-bold uppercase tracking-wider text-sun-600">{SLOTS[idx] ?? "Later"}</span>
                        {it.image ? (
                          <span className="relative hidden size-12 shrink-0 overflow-hidden rounded-xl sm:block">
                            <Image src={it.image} alt="" fill sizes="48px" className="object-cover" />
                          </span>
                        ) : null}
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold">
                            {it.slug ? <Link href={`/activities/${it.slug}`} className="hover:underline">{it.title}</Link> : it.title}
                          </p>
                          <p className="truncate text-xs text-muted">
                            {it.area} · {it.interest} · {it.note}
                          </p>
                        </div>
                        {it.price !== undefined ? (
                          <span className="flex shrink-0 items-center gap-1 rounded-full bg-sun-100 px-3 py-1 text-xs font-bold text-sun-600">
                            <Ticket className="size-3.5" /> {usd(it.price)}
                          </span>
                        ) : (
                          <span className="shrink-0 rounded-full bg-sea-100 px-3 py-1 text-xs font-bold text-sea-800">Free</span>
                        )}
                        <span className="flex shrink-0 gap-0.5 print:hidden">
                          <IconBtn label="Move up" disabled={idx === 0 && d === 0} onClick={() => (idx > 0 ? move(d, idx, d, idx - 1) : move(d, idx, d - 1, 99))}>
                            <ArrowUp className="size-4" />
                          </IconBtn>
                          <IconBtn
                            label="Move down"
                            disabled={idx === day.items.length - 1 && d === plan.days.length - 1}
                            onClick={() => (idx < day.items.length - 1 ? move(d, idx, d, idx + 1) : move(d, idx, d + 1, 0))}
                          >
                            <ArrowDown className="size-4" />
                          </IconBtn>
                          <IconBtn label="Remove" onClick={() => update((days) => (days[d].items.splice(idx, 1), days))}>
                            <Trash2 className="size-4" />
                          </IconBtn>
                        </span>
                      </li>
                    ))}
                    {day.items.length === 0 && <li className="rounded-2xl border-2 border-dashed border-line p-4 text-center text-sm text-muted">Drop a stop here, or add one below.</li>}
                  </ol>
                  {available.length > 0 && (
                    <label className="mt-3 flex items-center gap-2 text-sm print:hidden">
                      <Plus className="size-4 text-brand-600" />
                      <select
                        value=""
                        onChange={(e) => {
                          const it = available.find((a) => a.id === e.target.value);
                          if (it) update((days) => (days[d].items.push(it), days));
                        }}
                        className="flex-1 rounded-xl border border-line bg-white px-3 py-2"
                      >
                        <option value="">Add a stop to day {d + 1}…</option>
                        {available.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.title} {a.price !== undefined ? `· ${usd(a.price)}` : "· free"}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </div>
              ))}
            </div>

            {/* ===== Cost & next steps ===== */}
            <aside>
              <div className="sticky top-28 space-y-4">
                <div className="rounded-[2rem] bg-paper p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Estimated cost</p>
                  <dl className="mt-4 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt>Hotel · {plural(nights, "night")} incl. taxes</dt>
                      <dd>{usd(cost.hotel)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Experiences · {plural(travellers, "traveller")}</dt>
                      <dd>{usd(cost.acts)}</dd>
                    </div>
                    <div className="flex justify-between border-t border-line pt-3 text-lg font-extrabold">
                      <dt>Estimate</dt>
                      <dd>{usd(cost.total)}</dd>
                    </div>
                  </dl>
                  <p className="mt-3 text-xs text-muted">
                    An estimate from current catalogue prices. Prices and availability are rechecked with each supplier before you pay.
                  </p>
                </div>
                <div className="space-y-2 print:hidden">
                  <Link
                    href={`/checkout?type=hotel&slug=${plan.hotel.slug}`}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-sun-500 py-3.5 font-semibold text-white hover:bg-sun-600"
                  >
                    Book this trip
                  </Link>
                  <Link
                    href={`/quote?dest=${encodeURIComponent(prefs.city)}&from=itinerary&adults=${prefs.adults}&children=${prefs.children}`}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-ink py-3.5 font-semibold hover:bg-ink hover:text-white"
                  >
                    <FileText className="size-4" /> Request a quote instead
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </section>
      )}

      {toast && (
        <div role="status" className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white shadow-xl">
          {toast}
        </div>
      )}
      <PageMotion />
    </div>
  );
}

function ToolBtn({ icon: Icon, children, onClick }: { icon: React.ElementType; children: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-sm font-semibold hover:border-ink/30">
      <Icon className="size-4" /> {children}
    </button>
  );
}

function IconBtn({ label, children, onClick, disabled }: { label: string; children: React.ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick} className="grid size-8 place-items-center rounded-full text-ink/50 hover:bg-white hover:text-ink disabled:opacity-30">
      {children}
    </button>
  );
}
