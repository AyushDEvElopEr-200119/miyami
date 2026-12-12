"use client";

/**
 * Things to Do results: filter sidebar, sort tabs, list/grid views and
 * price-comparison style result rows.
 */

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Heart,
  LayoutGrid,
  List,
  Lock,
  MapPin,
  SlidersHorizontal,
  Sparkles,
  Star,
  Tag,
  Ticket,
  Undo2,
  X,
  Zap,
} from "lucide-react";
import { activities, activityCategories, usd, type Activity } from "@/lib/data";

/* ---------------- helpers ---------------- */

const hours = (d: string) => (d.includes("minute") ? parseFloat(d) / 60 : parseFloat(d));
const label = (r: number) => (r >= 4.85 ? "Exceptional" : r >= 4.7 ? "Excellent" : "Very good");
const TAX = 0.08; // shown in "total price" mode
const MEMBER_DEALS = new Set(["grand-canyon-helicopter-tour", "napa-valley-wine-tour"]);
const PAGE = 5;

/** Three departure times per experience, with small price differences. */
function slots(a: Activity) {
  const base = a.price;
  return [
    { time: "9:00 AM", price: base, note: "Most popular" },
    { time: "12:30 PM", price: Math.round(base * 1.06), note: "Few spots left" },
    { time: a.slug.includes("sunset") ? "5:30 PM" : "3:00 PM", price: Math.round(base * 1.12), note: "Golden hour" },
  ];
}

const SORTS = [
  { id: "best", label: "Best match" },
  { id: "price", label: "Lowest price" },
  { id: "rating", label: "Top reviewed" },
  { id: "duration", label: "Shortest" },
] as const;
type SortId = (typeof SORTS)[number]["id"];

const DURATIONS = [
  { id: "any", label: "Any" },
  { id: "short", label: "< 3 hrs" },
  { id: "half", label: "3–6 hrs" },
  { id: "full", label: "Full day" },
];

const POPULAR = [
  { id: "free", label: "Free cancellation", icon: Undo2, test: (a: Activity) => a.freeCancellation },
  { id: "skip", label: "Skip the line", icon: Zap, test: (a: Activity) => !!a.skipTheLine },
  { id: "best", label: "Bestsellers", icon: Flame, test: (a: Activity) => !!a.bestseller },
  { id: "sale", label: "On sale", icon: Tag, test: (a: Activity) => !!a.originalPrice },
] as const;

/* ---------------- browser ---------------- */

export default function ActivitiesBrowser() {
  const maxPrice = Math.ceil(Math.max(...activities.map((a) => a.price)) / 50) * 50;
  const [toggles, setToggles] = useState<Record<string, boolean>>({});
  const [cats, setCats] = useState<string[]>([]);
  const [dur, setDur] = useState("any");
  const [cap, setCap] = useState(maxPrice);
  const [sort, setSort] = useState<SortId>("best");
  const [view, setView] = useState<"list" | "grid">("list");
  const [total, setTotal] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const [mobileFilters, setMobileFilters] = useState(false);

  const results = useMemo(() => {
    const r = activities.filter((a) => {
      const h = hours(a.duration);
      return (
        POPULAR.every((p) => !toggles[p.id] || p.test(a)) &&
        (cats.length === 0 || cats.includes(a.category)) &&
        a.price <= cap &&
        (dur === "any" || (dur === "short" && h < 3) || (dur === "half" && h >= 3 && h <= 6) || (dur === "full" && h > 6))
      );
    });
    if (sort === "best") r.sort((a, b) => b.rating * Math.log(b.reviews) - a.rating * Math.log(a.reviews));
    if (sort === "price") r.sort((a, b) => a.price - b.price);
    if (sort === "rating") r.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    if (sort === "duration") r.sort((a, b) => hours(a.duration) - hours(b.duration));
    return r;
  }, [toggles, cats, dur, cap, sort]);

  const activeCount = Object.values(toggles).filter(Boolean).length + cats.length + (dur !== "any" ? 1 : 0) + (cap < maxPrice ? 1 : 0);
  const reset = () => {
    setToggles({});
    setCats([]);
    setDur("any");
    setCap(maxPrice);
  };
  const visible = results.slice(0, shown);

  const filters = (
    <Filters
      toggles={toggles}
      setToggles={setToggles}
      cats={cats}
      setCats={setCats}
      dur={dur}
      setDur={setDur}
      cap={cap}
      setCap={setCap}
      maxPrice={maxPrice}
      activeCount={activeCount}
      reset={reset}
    />
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[300px_1fr] [&>*]:min-w-0">
      {/* sidebar (desktop) */}
      <aside className="hidden lg:sticky lg:top-28 lg:block lg:self-start">{filters}</aside>

      {/* mobile filter sheet */}
      {mobileFilters && (
        <div className="fixed inset-0 z-[60] flex flex-col bg-canvas lg:hidden">
          <div className="flex items-center justify-between border-b border-line bg-paper px-4 py-3">
            <p className="font-display text-xl font-semibold">Filters</p>
            <button type="button" onClick={() => setMobileFilters(false)} aria-label="Close filters" className="grid size-10 place-items-center rounded-full hover:bg-canvas">
              <X className="size-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4" data-lenis-prevent>
            {filters}
          </div>
          <div className="border-t border-line bg-paper p-4">
            <button type="button" onClick={() => setMobileFilters(false)} className="w-full rounded-full bg-ink py-3.5 font-semibold text-white">
              Show {results.length} experiences
            </button>
          </div>
        </div>
      )}

      <div>
        {/* toolbar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="no-scrollbar flex max-w-full overflow-x-auto rounded-full bg-paper p-1 text-sm font-semibold">
            {SORTS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSort(s.id)}
                className={`shrink-0 rounded-full px-4 py-2 transition ${sort === s.id ? "bg-white text-ink shadow" : "text-muted hover:text-ink"}`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setMobileFilters(true)}
            className="flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2.5 text-sm font-semibold lg:hidden"
          >
            <SlidersHorizontal className="size-4" /> Filters {activeCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-sea-600 text-[11px] text-white">{activeCount}</span>}
          </button>
          <div className="ml-auto flex items-center gap-4">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold">
              Total price
              <Switch on={total} onChange={setTotal} label="Show total price for 2 adults" />
            </label>
            <div className="hidden rounded-full bg-paper p-1 sm:flex">
              {(
                [
                  ["grid", LayoutGrid, "Grid"],
                  ["list", List, "List"],
                ] as const
              ).map(([id, Icon, text]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setView(id)}
                  aria-pressed={view === id}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition ${view === id ? "bg-ink text-white" : "text-muted hover:text-ink"}`}
                >
                  <Icon className="size-4" /> {text}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-4 text-sm text-muted">
          <b className="text-ink">{results.length}</b> of {activities.length} experiences
          {total && <span> · prices for 2 adults, taxes & fees included</span>}
        </p>

        {/* results */}
        {results.length === 0 ? (
          <div className="mt-6 rounded-[2rem] border-2 border-dashed border-line p-14 text-center">
            <p className="font-display text-2xl font-semibold">No experiences match those filters.</p>
            <button type="button" onClick={reset} className="mt-4 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white">
              Clear all filters
            </button>
          </div>
        ) : (
          <div className={`mt-5 ${view === "grid" ? "grid gap-5 sm:grid-cols-2 xl:grid-cols-3" : "space-y-5"}`}>
            {visible.map((a, i) => (
              <ResultsItem key={a.slug} index={i} view={view}>
                <ResultCard activity={a} view={view} total={total} />
              </ResultsItem>
            ))}
          </div>
        )}

        {/* load more */}
        {results.length > 0 && (
          <div className="mt-10 flex flex-col items-center gap-3">
            <div className="h-1 w-48 overflow-hidden rounded-full bg-line">
              <div className="h-full rounded-full bg-sea-600 transition-all" style={{ width: `${(Math.min(shown, results.length) / results.length) * 100}%` }} />
            </div>
            <p className="text-sm text-muted">
              Showing {Math.min(shown, results.length)} of {results.length}
            </p>
            {shown < results.length && (
              <button type="button" onClick={() => setShown(shown + PAGE)} className="rounded-full bg-ink px-7 py-3 font-semibold text-white hover:bg-black">
                Show more experiences
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/** Puts the "members see lower prices" banner after the 4th result in list view. */
function ResultsItem({ index, view, children }: { index: number; view: "list" | "grid"; children: React.ReactNode }) {
  if (view === "list" && index === 4) {
    return (
      <>
        <MemberBanner />
        {children}
      </>
    );
  }
  return <>{children}</>;
}

function MemberBanner() {
  return (
    <div className="bg-ocean flex flex-wrap items-center gap-4 rounded-[1.75rem] px-6 py-5 text-white">
      <span className="grid size-11 place-items-center rounded-full bg-white/15">
        <Lock className="size-5" />
      </span>
      <div className="flex-1">
        <p className="font-semibold">Members see lower prices</p>
        <p className="text-sm text-white/75">Sign in to unlock member-only rates on these experiences.</p>
      </div>
      <Link href="/signin" className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-paper">
        Sign in for free
      </Link>
    </div>
  );
}

/* ---------------- filters ---------------- */

function Filters(p: {
  toggles: Record<string, boolean>;
  setToggles: (t: Record<string, boolean>) => void;
  cats: string[];
  setCats: (c: string[]) => void;
  dur: string;
  setDur: (d: string) => void;
  cap: number;
  setCap: (n: number) => void;
  maxPrice: number;
  activeCount: number;
  reset: () => void;
}) {
  // price histogram: 10 buckets
  const buckets = 10;
  const counts = Array.from({ length: buckets }, (_, i) => activities.filter((a) => Math.min(buckets - 1, Math.floor((a.price / p.maxPrice) * buckets)) === i).length);
  const peak = Math.max(...counts, 1);

  return (
    <div className="rounded-[1.75rem] bg-paper p-5">
      <div className="flex items-center justify-between">
        <p className="font-display text-xl font-semibold">Filters</p>
        {p.activeCount > 0 && (
          <button type="button" onClick={p.reset} className="text-sm font-semibold text-sea-700 hover:underline">
            Clear all ({p.activeCount})
          </button>
        )}
      </div>

      <Section title="Popular">
        <ul className="space-y-1">
          {POPULAR.map(({ id, label: l, icon: Icon, test }) => (
            <li key={id}>
              <label className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2 hover:bg-canvas">
                <span className="grid size-8 place-items-center rounded-full bg-canvas text-ink/70">
                  <Icon className="size-4" />
                </span>
                <span className="flex-1 text-sm font-medium">{l}</span>
                <span className="text-xs text-muted">{activities.filter(test).length}</span>
                <Switch on={!!p.toggles[id]} onChange={(v) => p.setToggles({ ...p.toggles, [id]: v })} label={l} />
              </label>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Price per adult">
        <div className="flex h-16 items-end gap-1.5" aria-hidden>
          {counts.map((c, i) => {
            const inRange = ((i + 0.5) / buckets) * p.maxPrice <= p.cap;
            return <span key={i} className={`flex-1 rounded-t-md transition-colors ${inRange ? "bg-sea-600" : "bg-line"}`} style={{ height: `${Math.max(10, (c / peak) * 100)}%` }} />;
          })}
        </div>
        <input
          type="range"
          min={50}
          max={p.maxPrice}
          step={10}
          value={p.cap}
          onChange={(e) => p.setCap(Number(e.target.value))}
          aria-label="Maximum price per adult"
          className="mt-2 w-full accent-sea-600"
        />
        <div className="flex justify-between text-xs font-semibold text-muted">
          <span>$0</span>
          <span className="text-ink">Up to {usd(p.cap)}</span>
        </div>
      </Section>

      <Section title="Category">
        <ul className="space-y-1">
          {activityCategories.map((c) => {
            const n = activities.filter((a) => a.category === c).length;
            const on = p.cats.includes(c);
            return (
              <li key={c}>
                <label className={`flex items-center gap-3 rounded-xl px-2 py-2 text-sm ${n ? "cursor-pointer hover:bg-canvas" : "opacity-40"}`}>
                  <input
                    type="checkbox"
                    disabled={!n}
                    checked={on}
                    onChange={() => p.setCats(on ? p.cats.filter((x) => x !== c) : [...p.cats, c])}
                    className="size-4 accent-sea-600"
                  />
                  <span className="flex-1 font-medium">{c}</span>
                  <span className="text-xs text-muted">{n}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section title="Duration">
        <div className="grid grid-cols-2 gap-2">
          {DURATIONS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => p.setDur(d.id)}
              className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${p.dur === d.id ? "border-sea-600 bg-sea-600 text-white" : "border-line hover:border-sea-500"}`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="mt-5 border-t border-line pt-4">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center justify-between text-sm font-bold">
        {title}
        <ChevronDown className={`size-4 transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}

function Switch({ on, onChange, label: l }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={l}
      onClick={(e) => {
        e.preventDefault();
        onChange(!on);
      }}
      className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${on ? "bg-sea-600" : "bg-line"}`}
    >
      <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${on ? "left-[18px]" : "left-0.5"}`} />
    </button>
  );
}

/* ---------------- result card ---------------- */

function ResultCard({ activity: a, view, total }: { activity: Activity; view: "list" | "grid"; total: boolean }) {
  const [photo, setPhoto] = useState(0);
  const [saved, setSaved] = useState(false);
  const [compare, setCompare] = useState(false);
  const member = MEMBER_DEALS.has(a.slug);
  const save = a.originalPrice ? Math.round((1 - a.price / a.originalPrice) * 100) : 0;
  const shownPrice = (n: number) => (total ? Math.round(n * 2 * (1 + TAX)) : n);
  const unit = total ? "total · 2 adults" : "/ adult · incl. taxes";
  const badge = member ? { text: "Member deal", icon: Lock } : a.bestseller ? { text: "Bestseller", icon: Flame } : save ? { text: "Great deal", icon: Sparkles } : null;
  const href = `/activities/${a.slug}`;
  const list = view === "list";

  const chips = [
    a.freeCancellation && { text: "Free cancellation", icon: Undo2, cls: "bg-emerald-50 text-emerald-700" },
    a.skipTheLine && { text: "Skip the line", icon: Zap, cls: "bg-sun-100 text-sun-600" },
    { text: "Instant confirmation", icon: BadgeCheck, cls: "bg-sea-100 text-sea-800" },
  ].filter(Boolean) as { text: string; icon: React.ElementType; cls: string }[];

  return (
    <article className={`group rounded-[1.75rem] bg-paper p-2.5 transition hover:shadow-xl hover:shadow-sea-900/5 ${list ? "grid md:grid-cols-[250px_1fr_220px]" : "flex flex-col"}`}>
      {/* photo carousel */}
      <div className={`relative overflow-hidden rounded-[1.25rem] ${list ? "h-56 md:h-auto md:min-h-[210px]" : "h-52"}`}>
        {a.images.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt={i === 0 ? a.title : ""}
            fill
            sizes="(max-width: 768px) 100vw, 260px"
            className={`object-cover transition-opacity duration-500 ${i === photo ? "opacity-100" : "opacity-0"}`}
          />
        ))}
        {badge && (
          <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-paper/95 px-3 py-1 text-xs font-bold text-ink shadow">
            <badge.icon className="size-3.5 text-sun-500" /> {badge.text}
          </span>
        )}
        <button
          type="button"
          onClick={() => setSaved(!saved)}
          aria-label={saved ? "Remove from saved" : "Save"}
          aria-pressed={saved}
          className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-paper/95 shadow transition hover:scale-110"
        >
          <Heart className={`size-4 ${saved ? "fill-sun-500 text-sun-500" : "text-ink"}`} />
        </button>
        {a.images.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              onClick={() => setPhoto((photo - 1 + a.images.length) % a.images.length)}
              className="absolute left-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-paper/90 opacity-0 shadow transition group-hover:opacity-100"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={() => setPhoto((photo + 1) % a.images.length)}
              className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-paper/90 opacity-0 shadow transition group-hover:opacity-100"
            >
              <ChevronRight className="size-4" />
            </button>
            <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
              {a.images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  aria-label={`Photo ${i + 1}`}
                  onClick={() => setPhoto(i)}
                  className={`h-1.5 rounded-full bg-white transition-all ${i === photo ? "w-5" : "w-1.5 opacity-60"}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* details */}
      <div className={`flex min-w-0 flex-col p-4 ${list ? "md:px-6 md:py-3" : "flex-1"}`}>
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
          <Ticket className="size-3.5 text-sea-600" /> {a.category}
          <span className="text-line">•</span>
          <Clock className="size-3.5" /> {a.duration}
        </p>
        <Link href={href} className="mt-1.5 font-display text-xl font-semibold leading-snug text-ink hover:text-sea-700">
          {a.title}
        </Link>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
          <MapPin className="size-3.5" /> {a.city}, {a.state}
        </p>
        <div className="mt-3 flex items-center gap-2.5">
          <span className="grid h-9 min-w-9 place-items-center rounded-lg bg-sea-600 px-1.5 text-sm font-bold text-white">{a.rating.toFixed(1)}</span>
          <div className="leading-tight">
            <p className="flex items-center gap-1 text-sm font-bold">
              {label(a.rating)}
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
            </p>
            <p className="text-xs text-muted">{a.reviews.toLocaleString("en-US")} reviews</p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {chips.slice(0, list ? 3 : 2).map((c) => (
            <span key={c.text} className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${c.cls}`}>
              <c.icon className="size-3.5" /> {c.text}
            </span>
          ))}
        </div>
        {list && (
          <p className="mt-3 line-clamp-1 text-sm text-ink/70">
            {a.highlights.slice(0, 3).join(" · ")}
            {a.highlights.length > 3 && <span className="text-muted"> · +{a.highlights.length - 3} more</span>}
          </p>
        )}
        <button type="button" onClick={() => setCompare(!compare)} aria-expanded={compare} className="mt-3 flex items-center gap-1 self-start text-sm font-bold text-sea-700">
          Compare 3 times <ChevronDown className={`size-4 transition ${compare ? "rotate-180" : ""}`} />
        </button>
        {compare && (
          <ul className="mt-2 divide-y divide-line rounded-xl border border-line text-sm">
            {slots(a).map((s) => (
              <li key={s.time} className="flex items-center justify-between gap-3 px-3 py-2">
                <span className="font-semibold">{s.time}</span>
                <span className="flex-1 text-xs text-muted">{s.note}</span>
                <span className="font-semibold">{usd(shownPrice(s.price))}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* price box */}
      <div className={`flex flex-col justify-center rounded-[1.25rem] bg-canvas p-5 ${list ? "md:items-end md:text-right" : "mt-auto"}`}>
        {save > 0 && !member && <span className="mb-2 self-start rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white md:self-auto">Save {save}%</span>}
        <p className="text-xs text-muted">
          Best price via <b className="text-sea-700">BooyahGo</b>
        </p>
        <p className="mt-1 flex items-baseline gap-2 md:justify-end">
          {a.originalPrice && <span className="text-sm text-muted line-through">{usd(shownPrice(a.originalPrice))}</span>}
          {member ? (
            <span className="select-none font-display text-3xl font-semibold text-ink blur-[6px]" aria-label="Member price hidden">
              {usd(shownPrice(Math.round(a.price * 0.9)))}
            </span>
          ) : (
            <span className="font-display text-3xl font-semibold text-ink">{usd(shownPrice(a.price))}</span>
          )}
        </p>
        <p className="text-xs text-muted">{unit}</p>
        {member ? (
          <Link href="/signin" className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-sea-700 px-5 py-3 text-sm font-semibold text-white hover:bg-sea-800">
            <Lock className="size-4" /> Unlock price
          </Link>
        ) : (
          <Link href={href} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white hover:bg-black">
            View deal <ArrowRight className="size-4" />
          </Link>
        )}
      </div>
    </article>
  );
}
