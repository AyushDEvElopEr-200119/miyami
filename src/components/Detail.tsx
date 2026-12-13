"use client";

/**
 * Interactive pieces shared by the hotel and experience detail pages:
 * photo hero + full-screen gallery, sticky section tabs, option/room cards,
 * the booking card and the searchable FAQ.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { DatePicker, fmtDate, plural, useTrip } from "@/components/DatePicker";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  BedDouble,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Grid2x2,
  Heart,
  Images,
  Lock,
  MapPin,
  Maximize,
  Search,
  Share2,
  Ticket,
  Users,
  X,
} from "lucide-react";
import { usd } from "@/lib/data";

/* ================= Photo hero + gallery ================= */

export function PhotoHero({
  images,
  title,
  chips,
  rating,
  ratingText,
  reviews,
  back,
}: {
  images: string[];
  title: string;
  chips: string[];
  rating: string;
  ratingText: string;
  reviews: number;
  back: { href: string; label: string };
}) {
  const [open, setOpen] = useState<number | null>(null);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title, url: location.href });
      else {
        await navigator.clipboard.writeText(location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      /* user closed the share sheet */
    }
  };

  return (
    <>
      <section className="relative h-[500px] overflow-hidden bg-brand-950 text-white sm:h-[540px]">
        <button type="button" onClick={() => setOpen(0)} aria-label="Open photo gallery" className="absolute inset-0 block">
          <Image src={images[0]} alt={title} fill priority sizes="100vw" className="object-cover" />
        </button>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-900 via-brand-900/40 to-brand-900/50" />

        <div className="relative mx-auto flex h-full max-w-7xl flex-col px-4 pb-10 pt-6 sm:px-6">
          <div className="flex items-center justify-between">
            <Link href={back.href} className="flex items-center gap-2 rounded-full bg-paper/95 px-4 py-2 text-sm font-semibold text-ink shadow hover:bg-white">
              <ArrowLeft className="size-4" /> {back.label}
            </Link>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSaved(!saved)}
                aria-pressed={saved}
                aria-label={saved ? "Remove from saved" : "Save"}
                className="grid size-10 place-items-center rounded-full bg-paper/95 text-ink shadow hover:bg-white"
              >
                <Heart className={`size-4 ${saved ? "fill-sun-500 text-sun-500" : ""}`} />
              </button>
              <button type="button" onClick={share} className="flex items-center gap-2 rounded-full bg-paper/95 px-4 py-2 text-sm font-semibold text-ink shadow hover:bg-white">
                <Share2 className="size-4" /> {copied ? "Link copied" : "Share"}
              </button>
            </div>
          </div>

          <div className="pointer-events-none mt-auto flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="pointer-events-auto">
              <div data-hero-fade className="flex flex-wrap gap-2">
                {chips.map((c, i) => (
                  <span key={c} className={`rounded-full px-3 py-1 text-xs font-bold ${i === 0 ? "bg-sun-400 text-ink" : "border border-white/30 bg-white/10 backdrop-blur"}`}>
                    {c}
                  </span>
                ))}
              </div>
              <h1 data-hero-title className="mt-4 max-w-3xl text-4xl font-semibold leading-[1.02] sm:text-6xl">
                {title}
              </h1>
              <div data-hero-fade className="mt-5 flex items-center gap-3">
                <span className="grid h-11 min-w-11 place-items-center rounded-xl bg-brand-500 px-2 font-bold">{rating}</span>
                <div className="leading-tight">
                  <p className="font-bold">{ratingText}</p>
                  <p className="text-sm text-white/75">{reviews.toLocaleString("en-US")} verified reviews</p>
                </div>
              </div>
            </div>

            <div data-hero-fade className="pointer-events-auto flex items-center gap-2">
              {images.slice(1, 4).map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setOpen(i + 1)}
                  aria-label={`Open photo ${i + 2}`}
                  className="relative hidden h-16 w-24 overflow-hidden rounded-xl ring-2 ring-white/70 transition hover:-translate-y-1 hover:ring-white sm:block"
                >
                  <Image src={src} alt="" fill sizes="96px" className="object-cover" />
                </button>
              ))}
              <button type="button" onClick={() => setOpen(0)} className="flex h-16 items-center gap-2 rounded-xl bg-paper px-4 text-sm font-semibold text-ink shadow-lg hover:bg-white">
                <Images className="size-4" /> {images.length} photos
              </button>
            </div>
          </div>
        </div>
      </section>

      {open !== null && <Lightbox images={images} title={title} start={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function Lightbox({ images, title, start, onClose }: { images: string[]; title: string; start: number; onClose: () => void }) {
  const [i, setI] = useState(start);
  const [grid, setGrid] = useState(false);
  const n = images.length;
  const prev = useCallback(() => setI((v) => (v - 1 + n) % n), [n]);
  const next = useCallback(() => setI((v) => (v + 1) % n), [n]);
  const rail = useRef<HTMLDivElement>(null);
  const touch = useRef<number | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = overflow;
    };
  }, [onClose, prev, next]);

  useEffect(() => {
    rail.current?.querySelector<HTMLElement>(`[data-thumb="${i}"]`)?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [i]);

  return (
    <div role="dialog" aria-modal="true" aria-label={`${title} photos`} data-lenis-prevent className="fixed inset-0 z-[100] flex flex-col bg-brand-900/95 text-white backdrop-blur-md">
      <div className="flex items-center gap-4 px-4 py-4 sm:px-8">
        <p className="min-w-0 flex-1 truncate font-display text-lg font-semibold">{title}</p>
        <span className="text-sm tabular-nums text-white/70">
          {i + 1} / {n}
        </span>
        <button
          type="button"
          onClick={() => setGrid(!grid)}
          aria-pressed={grid}
          className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/20"
        >
          <Grid2x2 className="size-4" /> {grid ? "Single" : "All photos"}
        </button>
        <button type="button" onClick={onClose} aria-label="Close gallery" className="grid size-10 place-items-center rounded-full bg-white/10 hover:bg-white/20">
          <X className="size-5" />
        </button>
      </div>

      {grid ? (
        <div className="flex-1 overflow-y-auto px-4 pb-8 sm:px-8">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 md:grid-cols-3">
            {images.map((src, k) => (
              <button
                key={src + k}
                type="button"
                onClick={() => {
                  setI(k);
                  setGrid(false);
                }}
                className={`relative overflow-hidden rounded-2xl ${k % 5 === 0 ? "col-span-2 aspect-[16/9]" : "aspect-[4/3]"}`}
              >
                <Image src={src} alt={`${title} photo ${k + 1}`} fill sizes="(max-width: 768px) 50vw, 33vw" className="object-cover transition duration-500 hover:scale-105" />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div
            className="relative flex-1"
            onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touch.current === null) return;
              const dx = e.changedTouches[0].clientX - touch.current;
              if (Math.abs(dx) > 40) (dx > 0 ? prev : next)();
              touch.current = null;
            }}
          >
            {images.map((src, k) => (
              <Image
                key={src + k}
                src={src}
                alt={`${title} photo ${k + 1}`}
                fill
                sizes="100vw"
                className={`object-contain px-4 transition-opacity duration-500 sm:px-24 ${k === i ? "opacity-100" : "opacity-0"}`}
              />
            ))}
            <button type="button" onClick={prev} aria-label="Previous photo" className="absolute left-3 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 hover:bg-white/30 sm:left-8">
              <ChevronLeft className="size-6" />
            </button>
            <button type="button" onClick={next} aria-label="Next photo" className="absolute right-3 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 hover:bg-white/30 sm:right-8">
              <ChevronRight className="size-6" />
            </button>
          </div>
          <div ref={rail} className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-4 sm:justify-center sm:px-8">
            {images.map((src, k) => (
              <button
                key={src + k}
                data-thumb={k}
                type="button"
                onClick={() => setI(k)}
                aria-label={`Show photo ${k + 1}`}
                className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-xl transition ${k === i ? "ring-2 ring-sun-400" : "opacity-50 hover:opacity-100"}`}
              >
                <Image src={src} alt="" fill sizes="96px" className="object-cover" />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ================= Sticky section tabs ================= */

export function SectionTabs({ tabs }: { tabs: { id: string; label: string }[] }) {
  const [active, setActive] = useState(tabs[0].id);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-140px 0px -55% 0px" }
    );
    tabs.forEach((t) => {
      const el = document.getElementById(t.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [tabs]);

  return (
    <div className="pointer-events-none sticky top-[calc(4rem+11px)] z-30 md:top-[calc(5rem+11px)] mx-auto mt-4 max-w-7xl px-3 sm:px-6">
      <nav
        aria-label="Sections"
        className="no-scrollbar pointer-events-auto flex w-fit max-w-full gap-1 overflow-x-auto rounded-full border border-white/60 bg-paper/90 p-1 shadow-lg shadow-brand-950/10 backdrop-blur-md"
      >
        {tabs.map((t) => (
          <a
            key={t.id}
            href={`#${t.id}`}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold transition ${active === t.id ? "bg-brand-800 text-white shadow-md shadow-brand-800/25" : "text-ink/70 hover:bg-brand-50 hover:text-brand-800"}`}
          >
            {t.label}
          </a>
        ))}
      </nav>
    </div>
  );
}

/* ================= Option / room cards ================= */

const SPEC_ICONS = { bed: BedDouble, users: Users, size: Maximize, clock: Clock, ticket: Ticket, pin: MapPin } as const;
export type Spec = { icon: keyof typeof SPEC_ICONS; label: string };
export type Rate = { label: string; perks: string[]; price: number; badge?: string };
export type OptionItem = { name: string; images: string[]; specs: Spec[]; note: string; rates: Rate[] };

export function OptionCards({
  items,
  qty,
  qtyLabel,
  unit,
  checkoutBase,
  cta,
  perNight = false,
}: {
  items: OptionItem[];
  qty?: number;
  qtyLabel?: string;
  unit: string;
  checkoutBase: string;
  cta: string;
  /** Multiply by the nights picked in the calendar (hotels). */
  perNight?: boolean;
}) {
  const [, , nights] = useTrip();
  const count = perNight ? nights : (qty ?? 1);
  const countLabel = perNight ? plural(nights, "night") : (qtyLabel ?? "");
  return (
    <div className="space-y-5">
      {items.map((item) => (
        <OptionCard key={item.name} item={item} qty={count} qtyLabel={countLabel} unit={unit} checkoutBase={checkoutBase} cta={cta} />
      ))}
    </div>
  );
}

function OptionCard({
  item,
  qty,
  qtyLabel,
  unit,
  checkoutBase,
  cta,
}: {
  item: OptionItem;
  qty: number;
  qtyLabel: string;
  unit: string;
  checkoutBase: string;
  cta: string;
}) {
  const [rate, setRate] = useState(0);
  const [photo, setPhoto] = useState(0);
  const chosen = item.rates[rate];

  return (
    <article className="grid overflow-hidden rounded-[1.75rem] bg-paper p-2.5 md:grid-cols-[300px_1fr]">
      <div className="relative h-56 overflow-hidden rounded-[1.25rem] md:h-auto md:min-h-[300px]">
        {item.images.map((src, i) => (
          <Image key={src + i} src={src} alt={i === 0 ? item.name : ""} fill sizes="300px" className={`object-cover transition-opacity duration-500 ${i === photo ? "opacity-100" : "opacity-0"}`} />
        ))}
        {item.images.length > 1 && (
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
            {item.images.map((src, i) => (
              <button key={src + i} type="button" aria-label={`Photo ${i + 1}`} onClick={() => setPhoto(i)} className={`h-1.5 rounded-full bg-white transition-all ${i === photo ? "w-5" : "w-1.5 opacity-60"}`} />
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col p-4 sm:p-6">
        <h3 className="font-display text-2xl font-semibold">{item.name}</h3>
        <ul className="mt-3 flex flex-wrap gap-2">
          {item.specs.map((s) => {
            const Icon = SPEC_ICONS[s.icon];
            return (
              <li key={s.label} className="flex items-center gap-1.5 rounded-full bg-canvas px-3 py-1.5 text-sm font-medium">
                <Icon className="size-4 text-brand-600" /> {s.label}
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-sm text-muted">{item.note}</p>

        <p className="mt-5 text-xs font-bold uppercase tracking-widest text-muted">Choose your rate</p>
        <div role="radiogroup" className="mt-2 space-y-2">
          {item.rates.map((r, i) => (
            <label
              key={r.label}
              className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3 transition ${i === rate ? "border-brand-600 bg-brand-100/40" : "border-line hover:border-brand-400"}`}
            >
              <input type="radio" name={item.name} checked={i === rate} onChange={() => setRate(i)} className="size-4 accent-brand-600" />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-semibold">
                  {r.label}
                  {r.badge && <span className="rounded-full bg-sun-500 px-2 py-0.5 text-[10px] font-bold uppercase text-white">{r.badge}</span>}
                </p>
                <p className="text-xs text-muted">{r.perks.join(" · ")}</p>
              </div>
              <div className="text-right">
                <p className="font-bold">{usd(r.price)}</p>
                <p className="text-[11px] text-muted">{unit}</p>
              </div>
            </label>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p>
            <span className="font-display text-2xl font-semibold">{usd(chosen.price * qty)}</span> <span className="text-sm text-muted">total · {qtyLabel}</span>
          </p>
          <Link href={`${checkoutBase}&option=${encodeURIComponent(`${item.name} · ${chosen.label}`)}`} className="flex items-center gap-2 rounded-full bg-brand-800 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-900">
            {cta} <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}

/* ================= Booking card ================= */

export function BookingCard({
  price,
  originalPrice,
  unit,
  dateMode,
  extras,
  rates,
  qty,
  qtyLabel,
  checkoutBase,
  defaultItem,
  perks,
  note = "Taxes & fees included · no hidden resort fees",
}: {
  price: number;
  originalPrice?: number;
  unit: string;
  /** "range" = check-in/check-out (hotels, priced per night); "single" = one day. */
  dateMode: "range" | "single";
  extras: { label: string; value: string }[];
  rates: Rate[];
  qty?: number;
  qtyLabel?: string;
  checkoutBase: string;
  defaultItem: string;
  perks: string[];
  note?: string;
}) {
  const [rate, setRate] = useState(0);
  const [track, setTrack] = useState(false);
  const [trip, setTrip, nights] = useTrip();
  const chosen = rates[rate];
  const count = dateMode === "range" ? nights : (qty ?? 1);
  const countLabel = dateMode === "range" ? `${plural(nights, "night")} total` : qtyLabel;
  const cellLabel = "text-[10px] font-bold uppercase tracking-widest text-muted";
  const dateCell = (label: string, value: string, toggle: () => void, active: boolean, extra = "") => (
    <button type="button" onClick={toggle} aria-expanded={active} className={`group p-3 text-left transition hover:bg-brand-100/40 ${active ? "bg-brand-100/60" : ""} ${extra}`}>
      <span className={`flex items-center justify-between ${cellLabel}`}>
        {label} <CalendarDays className="size-3.5 text-brand-600" />
      </span>
      <span className="mt-0.5 block font-semibold underline decoration-brand-400 decoration-dashed underline-offset-4 group-hover:decoration-brand-600">{value}</span>
    </button>
  );

  return (
    <div className="rounded-[1.75rem] bg-paper shadow-xl shadow-brand-900/10">
      <div className="bg-royal rounded-t-[1.75rem] p-6 text-white">
        <p className="flex items-baseline gap-2">
          {originalPrice && <span className="text-white/60 line-through">{usd(originalPrice)}</span>}
          <span className="font-display text-4xl font-semibold">{usd(price)}</span>
          <span className="text-white/70">{unit}</span>
        </p>
        <p className="mt-1 text-xs text-white/60">{note}</p>
      </div>
      <div className="p-5">
        <div className="grid grid-cols-2 rounded-2xl border border-line text-sm">
          {dateMode === "range" ? (
            <DatePicker
              mode="range"
              months={1}
              align="right"
              title="Check-in – check-out"
              value={{ start: trip.checkIn, end: trip.checkOut }}
              onChange={(v) => setTrip({ checkIn: v.start, checkOut: v.end! })}
              className="col-span-2 grid grid-cols-2 border-b border-line"
              trigger={(toggle, isOpen) => (
                <>
                  {dateCell("Check-in", fmtDate(trip.checkIn), toggle, isOpen, "rounded-tl-2xl border-r border-line")}
                  {dateCell("Check-out", fmtDate(trip.checkOut), toggle, isOpen, "rounded-tr-2xl")}
                </>
              )}
            />
          ) : (
            <DatePicker
              mode="single"
              months={1}
              align="right"
              title="Choose your date"
              value={{ start: trip.day, end: null }}
              onChange={(v) => setTrip({ day: v.start })}
              className="grid border-b border-r border-line"
              trigger={(toggle, isOpen) => dateCell("Date", fmtDate(trip.day), toggle, isOpen, "rounded-tl-2xl")}
            />
          )}
          {extras.map((f, i) => (
            <div key={f.label} className={`p-3 ${dateMode === "single" && i === 0 ? "border-b border-line" : "col-span-2"} ${i < extras.length - 1 && !(dateMode === "single" && i === 0) ? "border-b border-line" : ""}`}>
              <p className={cellLabel}>{f.label}</p>
              <p className="mt-0.5 font-semibold">{f.value}</p>
            </div>
          ))}
        </div>

        <p className="mt-5 text-xs font-bold uppercase tracking-widest text-muted">Compare rates</p>
        <div role="radiogroup" className="mt-2 space-y-2">
          {rates.map((r, i) => (
            <label key={r.label} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-sm transition ${i === rate ? "border-brand-600 bg-brand-100/40" : "border-line"}`}>
              <input type="radio" name="booking-rate" checked={i === rate} onChange={() => setRate(i)} className="accent-brand-600" />
              <span className="flex-1">
                <span className="block font-semibold">{r.label}</span>
                <span className="block text-xs text-muted">{r.perks[0]}</span>
              </span>
              <span className="font-bold">{usd(r.price)}</span>
            </label>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-dashed border-line pt-4 text-sm">
          <span className="text-muted">{countLabel}</span>
          <span className="font-display text-2xl font-semibold">{usd(chosen.price * count)}</span>
        </div>
        <Link href={`${checkoutBase}&option=${encodeURIComponent(`${defaultItem} · ${chosen.label}`)}`} className="mt-4 flex items-center justify-center gap-2 rounded-full bg-sun-500 py-3.5 font-semibold text-white shadow-lg shadow-sun-600/25 hover:bg-sun-600">
          Reserve now <ArrowRight className="size-4" />
        </Link>
        <ul className="mt-4 space-y-1.5 text-sm">
          {perks.map((p) => (
            <li key={p} className="flex items-center gap-2 font-medium text-emerald-700">
              <Check className="size-4" /> {p}
            </li>
          ))}
        </ul>

        <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-canvas p-3.5">
          <div>
            <p className="text-sm font-semibold">Save & track price</p>
            <p className="text-xs text-muted">{track ? "We'll email you if it drops." : "Get an alert if the price drops."}</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={track}
            aria-label="Track price"
            onClick={() => setTrack(!track)}
            className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${track ? "bg-brand-600" : "bg-line"}`}
          >
            <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${track ? "left-[18px]" : "left-0.5"}`} />
          </button>
        </div>
        <Link href="/signin" className="mt-3 flex items-center justify-center gap-2 text-sm font-semibold text-brand-700 hover:underline">
          <Lock className="size-3.5" /> Sign in to see member prices
        </Link>
      </div>
    </div>
  );
}

/* ================= FAQ ================= */

export function FaqSearch({ faqs }: { faqs: { q: string; a: string }[] }) {
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState(0);
  const list = faqs.filter((f) => (f.q + f.a).toLowerCase().includes(term.toLowerCase()));

  return (
    <>
      <label className="relative block">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="Search questions"
          className="w-full rounded-full border border-line bg-paper py-3 pl-11 pr-4 outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
        />
      </label>
      <ul className="mt-4 space-y-2">
        {list.map((f, i) => {
          const isOpen = open === i;
          return (
            <li key={f.q} className={`rounded-2xl transition ${isOpen ? "bg-paper shadow-sm" : "bg-paper/60"}`}>
              <button type="button" onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen} className="flex w-full items-center gap-4 px-5 py-4 text-left">
                <span className="font-mono text-xs font-bold text-brand-600">{String(i + 1).padStart(2, "0")}</span>
                <span className="flex-1 font-semibold">{f.q}</span>
                <ChevronDown className={`size-4 shrink-0 transition ${isOpen ? "rotate-180" : ""}`} />
              </button>
              {isOpen && <p className="px-5 pb-5 pl-14 text-sm leading-relaxed text-ink/75">{f.a}</p>}
            </li>
          );
        })}
        {list.length === 0 && <li className="rounded-2xl border-2 border-dashed border-line p-6 text-center text-sm text-muted">No questions match “{term}”.</li>}
      </ul>
    </>
  );
}

