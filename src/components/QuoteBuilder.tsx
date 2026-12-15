"use client";

/**
 * Enquiry → AI-assisted quotation (proposal §06–07). Requirement extraction is a simple
 * text parser here; package prices come only from catalogue hotel and activity rates via
 * `price()` (the stand-in for the platform pricing engine), never from the "AI".
 */

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, CheckCircle2, Clock, Download, FileText, Loader2, Mail, MessageSquare, Sparkles, Wand2 } from "lucide-react";
import { DatePicker, addDays, fmtDate, nightsBetween, plural, todayISO, type ISO } from "@/components/DatePicker";
import { PageMotion } from "@/components/Motion";
import { INTERESTS, activities, hotels, usd, type Interest } from "@/lib/data";

const CITIES = Array.from(new Set(hotels.map((h) => h.city)));
const input = "w-full rounded-xl border border-line bg-white px-4 py-3 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-200";

type Req = { city: string; start: ISO; end: ISO; adults: number; children: number; budget: string; interests: Interest[]; notes: string };
type Tier = "Economy" | "Standard" | "Premium";

const TIERS: { id: Tier; blurb: string; acts: number; transfer: { label: string; perPerson: number }; hotelMult: number; room: string }[] = [
  { id: "Economy", blurb: "Value hotel room, essential experiences, shared transfers", acts: 0, transfer: { label: "Shared airport transfers", perPerson: 18 }, hotelMult: 1, room: "Standard King Room" },
  { id: "Standard", blurb: "Upgraded room, a balanced activity mix, private transfers", acts: 1, transfer: { label: "Private airport transfers", perPerson: 35 }, hotelMult: 1.18, room: "Deluxe Double Room" },
  { id: "Premium", blurb: "Suite, every top experience, premium private transfers", acts: 2, transfer: { label: "Premium private transfers", perPerson: 60 }, hotelMult: 1.55, room: "Junior Suite" },
];

/** Starter text for special requests, keyed by the ?from= page. */
const FROM_NOTES: Record<string, string> = {
  itinerary: "Based on my AI itinerary.",
  "car-rentals": "I'd also like a rental car. Pick-up place, dates and car size: ",
  cruises: "I'm interested in a cruise. Departure port, dates and length: ",
};

const LIFECYCLE = ["New", "Requirement collected", "Quotation generated", "Quotation shared"];

/** Very small "AI" extractor: picks city, party size, nights, budget and interests out of free text. */
function extract(text: string, base: Req): Req {
  const t = text.toLowerCase();
  const city = CITIES.find((c) => t.includes(c.toLowerCase()) || (c === "Miami Beach" && t.includes("miami")) || (c === "New York" && /\bnyc\b/.test(t))) ?? base.city;
  const num = (re: RegExp) => {
    const m = t.match(re);
    return m ? Number(m[1]) : undefined;
  };
  const adults = num(/(\d+)\s*(adults?|people|persons|of us)/) ?? (t.includes("couple") || t.includes("honeymoon") ? 2 : base.adults);
  const children = num(/(\d+)\s*(kids?|children|child)/) ?? base.children;
  const nights = num(/(\d+)\s*nights?/) ?? (num(/(\d+)\s*days?/) ? num(/(\d+)\s*days?/)! - 1 : undefined);
  const budget = text.match(/\$\s?([\d,]+)/)?.[1]?.replace(/,/g, "") ?? base.budget;
  const words: Record<Interest, string[]> = {
    Culture: ["museum", "history", "culture", "art", "sightseeing"],
    Adventure: ["adventure", "hike", "snorkel", "outdoor", "helicopter"],
    Relaxation: ["relax", "beach", "spa", "chill", "pool"],
    Food: ["food", "eat", "restaurant", "wine", "dining"],
    Shopping: ["shop", "mall"],
    Nightlife: ["nightlife", "bar", "club", "show", "party"],
  };
  const found = INTERESTS.filter((i) => words[i].some((w) => t.includes(w)));
  return {
    ...base,
    city,
    adults: Math.max(1, adults),
    children,
    end: nights ? addDays(base.start, Math.max(1, Math.min(14, nights))) : base.end,
    budget,
    interests: found.length ? found : base.interests,
    notes: base.notes || text,
  };
}

/** Deterministic pricing: net cost + 12% markup + 8% tax on markup-inclusive subtotal. */
function price(req: Req, tier: (typeof TIERS)[number]) {
  const hotel = hotels.find((h) => h.city === req.city) ?? hotels[0];
  const nights = Math.max(1, nightsBetween(req.start, req.end));
  const pax = req.adults + req.children;
  const acts = activities.filter((a) => a.city === req.city).slice(0, tier.acts + 1);
  const lines = [
    { label: `${hotel.name} · ${tier.room} · ${plural(nights, "night")}`, net: Math.round(hotel.price * tier.hotelMult) * nights + hotel.taxesAndFees * nights },
    ...acts.map((a) => ({ label: `${a.title} · ${plural(pax, "traveller")}`, net: a.price * pax })),
    { label: `${tier.transfer.label} · ${plural(pax, "traveller")}`, net: tier.transfer.perPerson * pax * 2 },
  ];
  const net = lines.reduce((s, l) => s + l.net, 0);
  const markup = Math.round(net * 0.12);
  const tax = Math.round((net + markup) * 0.08);
  const total = net + markup + tax;
  return { hotel, nights, pax, lines, net, markup, tax, total, perPerson: Math.round(total / pax), days: acts.map((a, i) => ({ day: i + 2, a })) };
}

export default function QuoteBuilder() {
  const [req, setReq] = useState<Req>(() => {
    const start = addDays(todayISO(), 30);
    return { city: "Miami Beach", start, end: addDays(start, 4), adults: 2, children: 0, budget: "", interests: ["Relaxation", "Food"], notes: "" };
  });
  const [brief, setBrief] = useState("");
  const [extracted, setExtracted] = useState(false);
  const [stage, setStage] = useState(-1); // index into LIFECYCLE once submitted
  const [version, setVersion] = useState(1);
  const [changeReq, setChangeReq] = useState("");
  const [showChange, setShowChange] = useState(false);
  const [accepted, setAccepted] = useState<Tier | null>(null);
  const [ref] = useState(() => `BG-E-${Math.floor(10000 + Math.random() * 89999)}`);

  // Prefill from the AI planner: /quote?dest=Chicago&adults=2&children=1
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const dest = q.get("dest");
    requestAnimationFrame(() =>
      setReq((r) => ({
        ...r,
        city: dest && CITIES.includes(dest) ? dest : r.city,
        adults: Number(q.get("adults")) || r.adults,
        children: Number(q.get("children")) || r.children,
        notes: FROM_NOTES[q.get("from") ?? ""] ?? r.notes,
      })),
    );
  }, []);

  const options = useMemo(() => TIERS.map((t) => ({ tier: t, ...price(req, t) })), [req]);
  const validUntil = fmtDate(addDays(todayISO(), 7));

  const submit = () => {
    setStage(0);
    [1, 2, 3].forEach((s) => setTimeout(() => setStage(s), s * 700));
    setTimeout(() => document.getElementById("quote")?.scrollIntoView({ behavior: "smooth" }), 2200);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6">
      <div className="max-w-3xl print:hidden">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-muted">
          <FileText className="size-4 text-sun-500" /> Request a quote
        </p>
        <h1 data-hero-title className="mt-4 text-5xl sm:text-6xl">
          Tell us the trip. <em className="font-normal text-brand-600">We&apos;ll price it.</em>
        </h1>
        <p data-hero-fade className="mt-4 text-lg text-muted">
          Share your requirements and get Economy, Standard and Premium options built from live, verified hotel and experience rates. A travel expert reviews every quote before it reaches you.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px] print:hidden"
      >
        <div className="space-y-6">
          {/* AI requirement extraction */}
          <section data-reveal className="rounded-[2rem] bg-paper p-6 sm:p-8">
            <h2 data-no-split className="flex items-center gap-2 text-xl font-extrabold">
              <Wand2 className="size-5 text-brand-600" /> Describe your trip
            </h2>
            <p className="mt-1 text-sm text-muted">Write it the way you&apos;d tell a friend. Our AI fills in the form below for you to check.</p>
            <textarea
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              rows={4}
              className={`${input} mt-4`}
              placeholder="e.g. Honeymoon in Honolulu for 5 nights in March, 2 adults, love beaches, snorkeling and great food, budget around $4,000"
            />
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={!brief.trim()}
                onClick={() => {
                  setReq(extract(brief, req));
                  setExtracted(true);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-brand-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-900 disabled:opacity-50"
              >
                <Sparkles className="size-4" /> Extract my requirements
              </button>
              {extracted && (
                <span className="flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                  <Check className="size-4" /> Filled in below — please review
                </span>
              )}
            </div>
          </section>

          <section data-reveal className="rounded-[2rem] border border-line p-6 sm:p-8">
            <h2 data-no-split className="text-xl font-extrabold">Trip requirements</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">Destination</span>
                <select value={req.city} onChange={(e) => setReq({ ...req, city: e.target.value })} className={input}>
                  {CITIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <div>
                <span className="mb-1.5 block text-sm font-semibold">Travel dates</span>
                <DatePicker
                  mode="range"
                  months={1}
                  title="Travel dates"
                  value={{ start: req.start, end: req.end }}
                  onChange={(v) => setReq({ ...req, start: v.start, end: v.end ?? addDays(v.start, 1) })}
                  trigger={(toggle) => (
                    <button type="button" onClick={toggle} className={`${input} text-left`}>
                      {fmtDate(req.start)} – {fmtDate(req.end)} · {plural(Math.max(1, nightsBetween(req.start, req.end)), "night")}
                    </button>
                  )}
                />
              </div>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">Adults</span>
                <input type="number" min={1} max={20} value={req.adults} onChange={(e) => setReq({ ...req, adults: Math.max(1, Number(e.target.value) || 1) })} className={input} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">Children</span>
                <input type="number" min={0} max={20} value={req.children} onChange={(e) => setReq({ ...req, children: Math.max(0, Number(e.target.value) || 0) })} className={input} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">Total budget (optional)</span>
                <input inputMode="numeric" value={req.budget} onChange={(e) => setReq({ ...req, budget: e.target.value.replace(/[^\d]/g, "") })} className={input} placeholder="e.g. 4000" />
              </label>
              <div>
                <span className="mb-1.5 block text-sm font-semibold">Interests</span>
                <div className="flex flex-wrap gap-1.5">
                  {INTERESTS.map((i) => {
                    const on = req.interests.includes(i);
                    return (
                      <button
                        key={i}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setReq({ ...req, interests: on ? req.interests.filter((x) => x !== i) : [...req.interests, i] })}
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${on ? "border-sea-600 bg-sea-100 text-sea-800" : "border-line text-ink/70"}`}
                      >
                        {i}
                      </button>
                    );
                  })}
                </div>
              </div>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-sm font-semibold">Special requests</span>
                <textarea rows={2} value={req.notes} onChange={(e) => setReq({ ...req, notes: e.target.value })} className={input} placeholder="Accessibility needs, celebrations, room preferences…" />
              </label>
            </div>
          </section>

          <section data-reveal className="rounded-[2rem] border border-line p-6 sm:p-8">
            <h2 data-no-split className="text-xl font-extrabold">Your contact details</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <input required className={input} placeholder="Full name" autoComplete="name" aria-label="Full name" />
              <input required type="email" className={input} placeholder="you@example.com" autoComplete="email" aria-label="Email" />
              <input required type="tel" className={input} placeholder="Mobile / WhatsApp" autoComplete="tel" aria-label="Mobile or WhatsApp" />
            </div>
            <label className="mt-4 flex items-start gap-3 text-sm text-muted">
              <input type="checkbox" defaultChecked className="mt-0.5 accent-brand-700" /> Send my quote by email and WhatsApp.
            </label>
          </section>
        </div>

        <aside>
          <div className="sticky top-28 rounded-[2rem] bg-paper p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">What happens next</p>
            <ol className="mt-4 space-y-3 text-sm">
              {["Your enquiry is logged and assigned to a travel expert", "AI drafts three options from verified rates", "An expert reviews and approves the quote", "You get a branded PDF by email or WhatsApp", "Accept online, pay securely, get your vouchers"].map((s, i) => (
                <li key={s} className="flex gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-800 text-xs font-bold text-white">{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
            <button type="submit" disabled={stage >= 0 && stage < 3} className="mt-6 w-full rounded-full bg-sun-500 py-4 font-semibold text-white hover:bg-sun-600 disabled:opacity-70">
              {stage >= 0 && stage < 3 ? "Working on it…" : stage === 3 ? "Update my quote" : "Get my quote"}
            </button>
            <p className="mt-3 text-xs text-muted">No payment needed. Quotes are valid for 7 days and rechecked when you accept.</p>
          </div>
        </aside>
      </form>

      {/* ===== Lifecycle + quote ===== */}
      {stage >= 0 && (
        <section id="quote" className="mt-14 scroll-mt-28">
          <ol className="flex flex-wrap items-center gap-2 text-sm print:hidden" aria-label="Enquiry status">
            {LIFECYCLE.map((s, i) => (
              <li key={s} className="flex items-center gap-2">
                <span className={`flex items-center gap-1.5 rounded-full px-4 py-2 font-semibold ${i <= stage ? "bg-emerald-100 text-emerald-800" : "bg-paper text-muted"}`}>
                  {i < stage || stage === 3 ? <Check className="size-4" /> : i === stage ? <Loader2 className="size-4 animate-spin" /> : <Clock className="size-4" />}
                  {s}
                </span>
                {i < LIFECYCLE.length - 1 && <span className="text-ink/30">→</span>}
              </li>
            ))}
          </ol>

          {stage === 3 && (
            <>
              <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted">
                    Quotation {ref}-v{version} · valid until {validUntil}
                  </p>
                  <h2 className="mt-2 text-4xl sm:text-5xl">
                    {req.city}, <em className="font-normal text-brand-600">three ways.</em>
                  </h2>
                  <p className="mt-1 text-muted">
                    {fmtDate(req.start)} – {fmtDate(req.end)} · {plural(req.adults, "adult")}
                    {req.children ? ` · ${plural(req.children, "child")}` : ""}
                    {req.budget ? ` · budget ${usd(Number(req.budget))}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 print:hidden">
                  <button type="button" onClick={() => window.print()} className="flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-sm font-semibold hover:border-ink/30">
                    <Download className="size-4" /> Download PDF
                  </button>
                  <button type="button" onClick={() => setShowChange(!showChange)} className="flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-sm font-semibold hover:border-ink/30">
                    <MessageSquare className="size-4" /> Request changes
                  </button>
                </div>
              </div>

              {showChange && (
                <div className="mt-6 flex flex-col gap-3 rounded-[2rem] bg-paper p-6 sm:flex-row print:hidden">
                  <textarea value={changeReq} onChange={(e) => setChangeReq(e.target.value)} rows={2} className={input} placeholder="What should we change? e.g. add one more night, prefer a sea-view room" />
                  <button
                    type="button"
                    disabled={!changeReq.trim()}
                    onClick={() => {
                      setVersion(version + 1);
                      setReq((r) => ({ ...r, notes: `${r.notes}\nChange request: ${changeReq}`.trim(), end: /night/i.test(changeReq) ? addDays(r.end, 1) : r.end }));
                      setChangeReq("");
                      setShowChange(false);
                    }}
                    className="shrink-0 rounded-full bg-brand-800 px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    Send to my expert
                  </button>
                </div>
              )}

              {accepted ? (
                <div className="mt-8 rounded-[2rem] border-2 border-emerald-600 bg-emerald-50 p-8 text-center">
                  <CheckCircle2 className="mx-auto size-12 text-emerald-600" />
                  <h3 className="mt-3 text-3xl font-semibold">{accepted} package accepted</h3>
                  <p className="mt-2 text-muted">We&apos;re rechecking live prices and availability with each supplier. If anything changed you&apos;ll see it before you pay.</p>
                  <Link
                    href={`/checkout?type=hotel&slug=${options[0].hotel.slug}&option=${encodeURIComponent(TIERS.find((t) => t.id === accepted)!.room)}`}
                    className="mt-6 inline-flex rounded-full bg-sun-500 px-8 py-4 font-semibold text-white hover:bg-sun-600"
                  >
                    Continue to secure payment
                  </Link>
                </div>
              ) : (
                <div className="mt-8 grid gap-5 lg:grid-cols-3">
                  {options.map((o) => (
                    <article key={o.tier.id} className={`flex flex-col rounded-[2rem] p-6 ${o.tier.id === "Standard" ? "bg-sunset text-white shadow-2xl shadow-flamingo/30" : "border border-line bg-paper"}`}>
                      <div className="relative -mx-6 -mt-6 mb-5 h-36 overflow-hidden rounded-t-[2rem]">
                        <Image src={o.hotel.images[o.tier.id === "Economy" ? 0 : o.tier.id === "Standard" ? 1 : 2] ?? o.hotel.images[0]} alt="" fill sizes="400px" className="object-cover" />
                        {o.tier.id === "Standard" && <span className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-ink">Recommended</span>}
                      </div>
                      <p className="font-display text-3xl font-semibold">{o.tier.id}</p>
                      <p className={`text-sm ${o.tier.id === "Standard" ? "text-white/85" : "text-muted"}`}>{o.tier.blurb}</p>
                      <ul className="mt-5 space-y-2 text-sm">
                        <li className="flex gap-2">
                          <Check className="mt-0.5 size-4 shrink-0" /> Day 1: arrive, check in to {o.hotel.name}
                        </li>
                        {o.days.map(({ day, a }) => (
                          <li key={a.slug} className="flex gap-2">
                            <Check className="mt-0.5 size-4 shrink-0" /> Day {day}: {a.title}
                          </li>
                        ))}
                        <li className="flex gap-2">
                          <Check className="mt-0.5 size-4 shrink-0" /> {o.tier.transfer.label}
                        </li>
                      </ul>
                      <dl className={`mt-5 space-y-1.5 border-t pt-4 text-sm ${o.tier.id === "Standard" ? "border-white/30" : "border-line"}`}>
                        {o.lines.map((l) => (
                          <div key={l.label} className="flex justify-between gap-3">
                            <dt className="truncate">{l.label}</dt>
                            <dd className="shrink-0">{usd(l.net)}</dd>
                          </div>
                        ))}
                        <div className="flex justify-between gap-3">
                          <dt>Service fee & taxes</dt>
                          <dd>{usd(o.markup + o.tax)}</dd>
                        </div>
                        <div className="flex justify-between gap-3 pt-2 text-xl font-extrabold">
                          <dt>Total</dt>
                          <dd>{usd(o.total)}</dd>
                        </div>
                        <p className={`text-right text-xs ${o.tier.id === "Standard" ? "text-white/80" : "text-muted"}`}>{usd(o.perPerson)} per person</p>
                      </dl>
                      {req.budget && o.total > Number(req.budget) && (
                        <p className={`mt-2 text-xs font-semibold ${o.tier.id === "Standard" ? "text-white" : "text-danger-600"}`}>Above your {usd(Number(req.budget))} budget</p>
                      )}
                      <button
                        type="button"
                        onClick={() => setAccepted(o.tier.id)}
                        className={`mt-6 rounded-full py-3 font-semibold print:hidden ${o.tier.id === "Standard" ? "bg-white text-ink hover:bg-sea-100" : "border border-ink hover:bg-ink hover:text-white"}`}
                      >
                        Accept {o.tier.id}
                      </button>
                    </article>
                  ))}
                </div>
              )}
              <p className="mt-6 flex items-center gap-2 text-sm text-muted">
                <Mail className="size-4" /> A copy has been sent to your email. Prices come from verified supplier rates and are rechecked before payment.
              </p>
            </>
          )}
        </section>
      )}
      <PageMotion />
    </div>
  );
}
