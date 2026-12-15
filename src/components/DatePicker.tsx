"use client";

/**
 * BooyahGo's custom calendar, used everywhere a date is picked.
 *
 * - `useTrip()`  the traveler's dates, kept in localStorage so the same
 *                dates follow them from search → detail page → checkout.
 * - `Calendar`   the month grid (range or single day).
 * - `DatePicker` a trigger + popover (bottom sheet on phones).
 * - `TripText`   small text helpers so server pages can show the live dates.
 */

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";

/* ================= Date helpers (local time, ISO "YYYY-MM-DD") ================= */

export type ISO = string;
const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;

const pad = (n: number) => String(n).padStart(2, "0");
export const toISO = (d: Date): ISO => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromISO = (s: ISO) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (s: ISO, n: number) => {
  const d = fromISO(s);
  d.setDate(d.getDate() + n);
  return toISO(d);
};
export const todayISO = () => toISO(new Date());
export const nightsBetween = (a: ISO, b: ISO) => Math.round((fromISO(b).getTime() - fromISO(a).getTime()) / 864e5);
/** "Fri, Dec 18" */
export const fmtDate = (s: ISO) => {
  const d = fromISO(s);
  return `${DAY_SHORT[d.getDay()]}, ${MONTH_SHORT[d.getMonth()]} ${d.getDate()}`;
};
/** "Dec 18" */
const fmtShort = (s: ISO) => {
  const d = fromISO(s);
  return `${MONTH_SHORT[d.getMonth()]} ${d.getDate()}`;
};
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Next date (from tomorrow on) that falls on the given weekday. */
const nextWeekday = (from: ISO, weekday: number) => {
  let s = addDays(from, 1);
  while (fromISO(s).getDay() !== weekday) s = addDays(s, 1);
  return s;
};

/* ================= Trip dates store ================= */

export type Trip = { checkIn: ISO; checkOut: ISO; day: ISO };
const KEY = "booyahgo:trip";
const MAX_NIGHTS = 30;

/** Featured Miami weekend; also what the server renders, since it can't know "today". */
const FEATURED: Trip = { checkIn: "2026-12-18", checkOut: "2026-12-20", day: "2026-12-19" };
/** The browser's snapshot when nothing is saved yet (the server's is ""). */
const NOTHING_SAVED = "none";

function defaultTrip(): Trip {
  const today = todayISO();
  // The featured weekend while it's still ahead; otherwise next weekend.
  if (FEATURED.checkIn > today) return FEATURED;
  const fri = nextWeekday(addDays(today, 2), 5);
  return { checkIn: fri, checkOut: addDays(fri, 2), day: addDays(fri, 1) };
}

function sanitize(raw: string): Trip {
  if (raw === "") return FEATURED;
  const base = defaultTrip();
  if (raw === NOTHING_SAVED) return base;
  try {
    const t = JSON.parse(raw) as Partial<Trip>;
    const today = todayISO();
    const ok = (v: unknown): v is ISO => typeof v === "string" && ISO_RE.test(v) && v >= today;
    const checkIn = ok(t.checkIn) ? t.checkIn : base.checkIn;
    const checkOut = ok(t.checkOut) && t.checkOut > checkIn && nightsBetween(checkIn, t.checkOut) <= MAX_NIGHTS ? t.checkOut : addDays(checkIn, 2);
    const day = ok(t.day) ? t.day : base.day;
    return { checkIn, checkOut, day };
  } catch {
    return base;
  }
}

const listeners = new Set<() => void>();
const readRaw = () => {
  try {
    return localStorage.getItem(KEY) ?? NOTHING_SAVED;
  } catch {
    return NOTHING_SAVED;
  }
};
function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => e.key === KEY && cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useTrip() {
  const raw = useSyncExternalStore(subscribe, readRaw, () => "");
  const trip = useMemo(() => sanitize(raw), [raw]);
  const setTrip = useCallback((patch: Partial<Trip>) => {
    const next = { ...sanitize(readRaw()), ...patch };
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* private mode: dates just won't persist */
    }
    listeners.forEach((l) => l());
  }, []);
  return [trip, setTrip, nightsBetween(trip.checkIn, trip.checkOut)] as const;
}

/** Today in the visitor's time zone; "" on the server and during hydration, which can't know it. */
const noSubscription = () => () => {};
export const useToday = () => useSyncExternalStore(noSubscription, todayISO, () => "");

/* ================= Calendar ================= */

type Mode = "range" | "single";
export type CalendarValue = { start: ISO | null; end: ISO | null };

function monthDays(year: number, month: number) {
  const first = new Date(year, month, 1).getDay();
  const count = new Date(year, month + 1, 0).getDate();
  const cells: (ISO | null)[] = Array.from({ length: first }, () => null);
  for (let d = 1; d <= count; d++) cells.push(`${year}-${pad(month + 1)}-${pad(d)}`);
  return cells;
}

function Month({
  year,
  month,
  mode,
  value,
  hover,
  today,
  maxDate,
  onPick,
  onHover,
}: {
  year: number;
  month: number;
  mode: Mode;
  value: CalendarValue;
  hover: ISO | null;
  today: ISO;
  maxDate: ISO;
  onPick: (d: ISO) => void;
  onHover: (d: ISO | null) => void;
}) {
  const { start, end } = value;
  // While choosing check-out, preview the range up to the hovered day.
  const rangeEnd = mode === "range" ? end ?? (start && hover && hover > start ? hover : null) : null;

  return (
    <div className="w-full sm:w-[17.5rem]">
      <p className="mb-3 text-center font-display text-lg font-semibold">
        {MONTH_LONG[month]} {year}
      </p>
      <div className="grid grid-cols-7 text-center text-[11px] font-bold uppercase tracking-wider text-muted">
        {DAY_SHORT.map((d) => (
          <span key={d} className="pb-2">
            {d.slice(0, 2)}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-1" onMouseLeave={() => onHover(null)}>
        {monthDays(year, month).map((d, i) => {
          if (!d) return <span key={`blank-${i}`} />;
          const disabled = d < today || d > maxDate;
          const isStart = d === start;
          const isEnd = d === (mode === "range" ? rangeEnd : null);
          const selected = isStart || (mode === "range" && d === end);
          const inside = mode === "range" && start && rangeEnd && d > start && d < rangeEnd;
          const preview = !end;
          const band = inside
            ? preview
              ? "bg-brand-100/60"
              : "bg-brand-100"
            : isStart && rangeEnd && rangeEnd !== start
              ? `bg-gradient-to-r from-transparent from-50% ${preview ? "to-brand-100/60" : "to-brand-100"} to-50%`
              : isEnd && start
                ? `bg-gradient-to-l from-transparent from-50% ${preview ? "to-brand-100/60" : "to-brand-100"} to-50%`
                : "";
          return (
            <div key={d} className={`flex justify-center ${band}`}>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onPick(d)}
                onMouseEnter={() => onHover(d)}
                aria-pressed={selected}
                aria-label={`${fmtDate(d)}${d === today ? ", today" : ""}`}
                className={`relative grid size-10 place-items-center rounded-full text-sm font-semibold transition ${
                  selected
                    ? "bg-brand-900 text-white shadow-md shadow-brand-900/25"
                    : isEnd
                      ? "border-2 border-dashed border-brand-600 text-brand-900"
                      : disabled
                        ? "cursor-not-allowed text-ink/25 line-through decoration-ink/20"
                        : "text-ink hover:bg-brand-100 hover:text-brand-900"
                }`}
              >
                {fromISO(d).getDate()}
                {d === today && <span className={`absolute bottom-1 size-1 rounded-full ${selected ? "bg-white" : "bg-sun-500"}`} />}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Calendar({
  mode,
  value,
  onChange,
  months = 2,
}: {
  mode: Mode;
  value: CalendarValue;
  onChange: (v: CalendarValue) => void;
  months?: 1 | 2;
}) {
  const today = todayISO();
  const maxDate = addDays(today, 365);
  const anchor = fromISO(value.start ?? today);
  const [view, setView] = useState({ y: anchor.getFullYear(), m: anchor.getMonth() });
  const [hover, setHover] = useState<ISO | null>(null);

  const now = fromISO(today);
  const max = fromISO(maxDate);
  const canPrev = view.y > now.getFullYear() || (view.y === now.getFullYear() && view.m > now.getMonth());
  const canNext = view.y * 12 + view.m + (months - 1) < max.getFullYear() * 12 + max.getMonth();
  const shift = (n: number) => setView(({ y, m }) => ({ y: y + Math.floor((m + n) / 12), m: (((m + n) % 12) + 12) % 12 }));
  const second = { y: view.m === 11 ? view.y + 1 : view.y, m: (view.m + 1) % 12 };

  const pick = (d: ISO) => {
    if (mode === "single") return onChange({ start: d, end: null });
    const { start, end } = value;
    if (!start || end || d <= start) return onChange({ start: d, end: null });
    if (nightsBetween(start, d) > MAX_NIGHTS) return onChange({ start: d, end: null });
    onChange({ start, end: d });
  };

  const shared = { mode, value, hover, today, maxDate, onPick: pick, onHover: setHover };
  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Previous month"
        disabled={!canPrev}
        onClick={() => shift(-1)}
        className="absolute left-0 top-0 grid size-8 place-items-center rounded-full border border-line bg-white transition hover:border-brand-600 disabled:opacity-30"
      >
        <ChevronLeft className="size-4" />
      </button>
      <button
        type="button"
        aria-label="Next month"
        disabled={!canNext}
        onClick={() => shift(1)}
        className="absolute right-0 top-0 grid size-8 place-items-center rounded-full border border-line bg-white transition hover:border-brand-600 disabled:opacity-30"
      >
        <ChevronRight className="size-4" />
      </button>
      <div className="flex gap-8">
        <Month year={view.y} month={view.m} {...shared} />
        {months === 2 && (
          <div className="hidden sm:block">
            <Month year={second.y} month={second.m} {...shared} />
          </div>
        )}
      </div>
    </div>
  );
}

/* ================= Popover picker ================= */

function quickPicks(mode: Mode): { label: string; value: CalendarValue }[] {
  const today = todayISO();
  const fri = nextWeekday(addDays(today, -1), 5);
  const nextFri = addDays(fri, 7);
  if (mode === "single") {
    const sat = nextWeekday(addDays(today, -1), 6);
    return [
      { label: "Today", value: { start: today, end: null } },
      { label: "Tomorrow", value: { start: addDays(today, 1), end: null } },
      { label: "This Saturday", value: { start: sat, end: null } },
      { label: "Next Saturday", value: { start: addDays(sat, 7), end: null } },
    ];
  }
  return [
    { label: "This weekend", value: { start: fri, end: addDays(fri, 2) } },
    { label: "Next weekend", value: { start: nextFri, end: addDays(nextFri, 2) } },
    { label: "Long weekend", value: { start: nextFri, end: addDays(nextFri, 3) } },
    { label: "A week", value: { start: addDays(today, 7), end: addDays(today, 14) } },
  ];
}

export function DatePicker({
  mode,
  value,
  onChange,
  trigger,
  months = 2,
  align = "left",
  title,
  words = { start: "check-in", end: "check-out", unit: "night" },
  className = "",
}: {
  mode: Mode;
  value: CalendarValue;
  onChange: (v: { start: ISO; end: ISO | null }) => void;
  /** Renders the button(s) that open the calendar. */
  trigger: (open: () => void, isOpen: boolean) => ReactNode;
  months?: 1 | 2;
  align?: "left" | "right" | "center";
  title?: string;
  /** What the two dates and the time between them are called. */
  words?: { start: string; end: string; unit: string };
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<CalendarValue>(value);
  const [wrap, setWrap] = useState<HTMLDivElement | null>(null);
  const pop = useRef<HTMLDivElement>(null);
  // Where the trigger sits on screen. The calendar is portalled to <body> so
  // no overflow-hidden parent can clip it, and follows the trigger as it moves.
  const [anchor, setAnchor] = useState<{ top: number; bottom: number; left: number; right: number; vw: number; vh: number } | null>(null);
  const measure = useCallback(() => {
    const r = wrap?.getBoundingClientRect();
    if (r) setAnchor({ top: r.top, bottom: r.bottom, left: r.left, right: r.right, vw: window.innerWidth, vh: window.innerHeight });
  }, [wrap]);

  const show = () => {
    setDraft(value);
    measure();
    setOpen(true);
  };
  const close = useCallback(() => setOpen(false), []);
  const commit = (v: CalendarValue) => {
    if (!v.start || (mode === "range" && !v.end)) return;
    onChange({ start: v.start, end: v.end });
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!wrap?.contains(t) && !pop.current?.contains(t)) close();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", measure, { capture: true, passive: true });
    window.addEventListener("resize", measure);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", measure, { capture: true });
      window.removeEventListener("resize", measure);
    };
  }, [open, close, measure, wrap]);

  const pick = (v: CalendarValue) => {
    setDraft(v);
    // A finished choice closes the calendar on its own.
    if (mode === "single" || v.end) setTimeout(() => commit(v), 220);
  };

  const nights = draft.start && draft.end ? nightsBetween(draft.start, draft.end) : 0;
  const status =
    mode === "single"
      ? draft.start
        ? fmtDate(draft.start)
        : "Pick a date"
      : !draft.start
        ? `Pick your ${words.start} date`
        : !draft.end
          ? `${fmtDate(draft.start)} → pick ${words.end}`
          : `${fmtShort(draft.start)} – ${fmtShort(draft.end)} · ${plural(nights, words.unit)}`;

  // Desktop placement: below the trigger, or above it when there isn't room.
  const place: Record<string, string> = {};
  if (anchor) {
    const below = anchor.vh - anchor.bottom;
    const flip = below < 540 && anchor.top > below;
    if (flip) place["--pb"] = `${anchor.vh - anchor.top + 12}px`;
    else place["--pt"] = `${anchor.bottom + 12}px`;
    // Never run off screen: scroll inside the calendar if space is short.
    place["--mh"] = `${Math.max(320, (flip ? anchor.top : below) - 28)}px`;
    if (align === "right") place["--pr"] = `${Math.max(16, anchor.vw - anchor.right)}px`;
    else if (align === "center") place["--pl"] = `${(anchor.left + anchor.right) / 2}px`;
    else place["--pl"] = `${Math.max(16, anchor.left)}px`;
  }

  return (
    <div ref={setWrap} className={`relative ${className}`}>
      {trigger(open ? close : show, open)}
      {open &&
        createPortal(
        <>
          <div aria-hidden onClick={close} className="fixed inset-0 z-[60] bg-ink/40 backdrop-blur-[2px] sm:hidden" />
          <div
            role="dialog"
            aria-label={title ?? (mode === "range" ? "Choose dates" : "Choose a date")}
            data-lenis-prevent
            ref={pop}
            style={place as React.CSSProperties}
            className={`fixed inset-x-0 bottom-0 z-[61] max-h-[88svh] overflow-y-auto rounded-t-[1.75rem] bg-white p-5 text-ink shadow-2xl shadow-brand-900/25 [animation:fadeUp_.25s_ease-out] sm:top-[var(--pt,auto)] sm:right-[var(--pr,auto)] sm:bottom-[var(--pb,auto)] sm:left-[var(--pl,auto)] sm:max-h-[var(--mh,none)] sm:w-max sm:rounded-[1.75rem] sm:p-6 ${align === "center" ? "sm:-translate-x-1/2" : ""}`}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-brand-600">
                  <CalendarDays className="size-3.5" /> {title ?? (mode === "range" ? "Your dates" : "Your date")}
                </p>
                <p className="mt-1 font-semibold" aria-live="polite">
                  {status}
                </p>
              </div>
              <button type="button" onClick={close} aria-label="Close calendar" className="grid size-8 shrink-0 place-items-center rounded-full bg-canvas hover:bg-line sm:hidden">
                <X className="size-4" />
              </button>
            </div>

            <div className="no-scrollbar -mx-5 mb-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
              {quickPicks(mode).map((q) => {
                const active = q.value.start === draft.start && q.value.end === draft.end;
                return (
                  <button
                    key={q.label}
                    type="button"
                    onClick={() => pick(q.value)}
                    className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${active ? "border-brand-900 bg-brand-900 text-white" : "border-line hover:border-brand-600"}`}
                  >
                    {q.label}
                  </button>
                );
              })}
            </div>

            <Calendar mode={mode} value={draft} onChange={pick} months={months} />

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
              <p className="flex items-center gap-3 text-xs text-muted">
                <span className="flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-sun-500" /> Today
                </span>
                <span className="hidden sm:inline">Crossed-out dates aren&apos;t available</span>
              </p>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setDraft({ start: null, end: null })} className="rounded-full px-4 py-2 text-sm font-semibold text-ink/70 hover:bg-canvas">
                  Clear
                </button>
                <button
                  type="button"
                  disabled={!draft.start || (mode === "range" && !draft.end)}
                  onClick={() => commit(draft)}
                  className="rounded-full bg-brand-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-800 disabled:opacity-40"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </>,
          document.body
        )}
    </div>
  );
}

/* ================= Live date text for server pages ================= */

export function TripText({ kind, before = "", after = "" }: { kind: "checkIn" | "checkOut" | "day" | "nights" | "stay"; before?: string; after?: string }) {
  const [trip, , nights] = useTrip();
  const text =
    kind === "checkIn"
      ? fmtDate(trip.checkIn)
      : kind === "checkOut"
        ? fmtDate(trip.checkOut)
        : kind === "day"
          ? fmtDate(trip.day)
          : kind === "nights"
            ? plural(nights, "night")
            : `${fmtDate(trip.checkIn)} – ${fmtDate(trip.checkOut)} · ${plural(nights, "night")}`;
  return (
    <>
      {before}
      {text}
      {after}
    </>
  );
}

/** A pill that opens the single-day calendar (used in dark page headers). */
export function DateChip({ className = "" }: { className?: string }) {
  const [trip, setTrip] = useTrip();
  const [touched, setTouched] = useState(false);
  return (
    <DatePicker
      mode="single"
      title="When are you going?"
      value={{ start: trip.day, end: null }}
      onChange={(v) => {
        setTrip({ day: v.start });
        setTouched(true);
      }}
      trigger={(toggle, isOpen) => (
        <button type="button" onClick={toggle} aria-expanded={isOpen} className={className}>
          <CalendarDays className="size-4" /> {touched ? fmtDate(trip.day) : "Any dates"}
          <ChevronRight className={`size-3.5 transition ${isOpen ? "rotate-90" : ""}`} />
        </button>
      )}
    />
  );
}
