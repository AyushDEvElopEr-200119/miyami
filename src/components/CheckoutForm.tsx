"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { BadgeCheck, Building2, CalendarDays, CheckCircle2, CreditCard, Download, FileText, Loader2, Lock, MoreHorizontal, RefreshCw, ShieldCheck, Smartphone } from "lucide-react";
import { DatePicker, addDays, fmtDate, plural, useToday, useTrip } from "@/components/DatePicker";
import { PageMotion } from "@/components/Motion";
import { departures } from "@/components/CruisesBrowser";
import { getActivity, getHotel, hotels, usd } from "@/lib/data";
import { CAR_EXTRAS, carPrice, cars, cruisePrice, cruises, getCar, getCruise } from "@/lib/rentals";

const input =
  "w-full rounded-xl border border-line bg-white px-4 py-3 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-200";

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
    </label>
  );
}

type Kind = "hotel" | "activity" | "car" | "cruise";

/** Wording that depends on what is being booked. */
const WORDS: Record<Kind, { supplier: string; ref: string; document: string; instant: string; people: string }> = {
  hotel: { supplier: "hotel", ref: "HTL-55190", document: "Hotel voucher", instant: "hotel voucher", people: "Who's traveling?" },
  activity: { supplier: "provider", ref: "PRV-7731", document: "E-ticket & QR code", instant: "e-ticket with QR code", people: "Who's traveling?" },
  car: { supplier: "rental company", ref: "CAR-20418", document: "Rental voucher", instant: "rental voucher", people: "Who's driving?" },
  cruise: { supplier: "cruise line", ref: "CRU-61907", document: "Cruise e-ticket", instant: "cruise e-ticket", people: "Who's the lead traveler?" },
};

export default function CheckoutForm() {
  const sp = useSearchParams();
  const asked = sp.get("type");
  const type: Kind = asked === "activity" || asked === "car" || asked === "cruise" ? asked : "hotel";
  const w = WORDS[type];
  const slug = sp.get("slug") ?? "";
  const option = sp.get("option") ?? (type === "hotel" ? "Standard King Room" : "10:30 AM");
  const [pay, setPay] = useState<"card" | "upi" | "netbanking" | "other">("card");
  const [done, setDone] = useState(false);
  // Initiated → verifying with the gateway → confirming with the supplier → done
  const [step, setStep] = useState<"" | "gateway" | "verify" | "supplier">("");
  const [trip, setTrip, nights] = useTrip();
  const today = useToday();

  const hotel = type === "hotel" ? getHotel(slug) ?? hotels[0] : undefined;
  const activity = type === "activity" ? getActivity(slug) : undefined;

  // Room multipliers match the room list on the hotel detail page
  // Hotel pickup adds $15 per adult to an experience.
  const adultPrice = activity ? activity.price + (option.includes("Hotel pickup") ? 15 : 0) : 0;
  const roomRate = hotel
    ? Math.round(Math.round(hotel.price * (option.includes("Suite") ? 1.55 : option.includes("Double") ? 1.18 : 1)) * (option.includes("Flexible") ? 1.08 : 1)) + (option.includes("Breakfast") ? 28 : 0)
    : 0;

  // Cars: the extras picked on the listing page travel in the link as ids.
  const car = type === "car" ? getCar(slug) ?? cars[0] : undefined;
  const extras = (sp.get("extras") ?? "").split(",").filter((id) => CAR_EXTRAS.some((e) => e.id === id));
  const carTotal = car && carPrice(car, nights, extras);

  // Cruises: only real departures count, so an old or edited link falls back to the next one.
  const cruise = type === "cruise" ? getCruise(slug) ?? cruises[0] : undefined;
  const guests = Math.min(4, Math.max(1, Math.round(Number(sp.get("guests"))) || 2));
  const fare = cruise && cruisePrice(cruise, sp.get("cabin") ?? "", guests);
  const sailings = cruise && today ? departures(cruise, today) : [];
  const sail = sailings.find((d) => d === sp.get("sail")) ?? sailings[0];

  const item = car && carTotal
    ? {
        title: `${car.name} or similar`,
        image: car.image,
        where: car.group,
        line1: [sp.get("option") ?? "Miami Airport (MIA) · 10:00 AM", plural(nights, "day"), ...CAR_EXTRAS.filter((e) => extras.includes(e.id)).map((e) => e.label)].join(" · "),
        base: carTotal.base,
        fees: carTotal.fees,
        qtyLabel: `${plural(nights, "day")} × ${usd(carTotal.perDay)}`,
        cancel: car.freeCancellation,
      }
    : cruise && fare
    ? {
        title: cruise.name,
        image: cruise.image,
        where: `${cruise.ship} · from ${cruise.port}`,
        line1: `${fare.cabin.label} cabin · ${plural(cruise.nights, "night")} · ${plural(guests, "traveler")}`,
        base: fare.base,
        fees: fare.fees,
        qtyLabel: `${plural(fare.fares, "fare")} × ${usd(fare.perPerson)}`,
        cancel: cruise.freeCancellation,
      }
    : activity
    ? { title: activity.title, image: activity.images[0], where: `${activity.city}, ${activity.state}`, line1: `${option} · 2 adults`, base: adultPrice * 2, fees: Math.round(adultPrice * 0.08) * 2, qtyLabel: `2 adults × ${usd(adultPrice)}`, cancel: activity.freeCancellation }
    : { title: hotel!.name, image: hotel!.images[0], where: `${hotel!.city}, ${hotel!.state}`, line1: `${option} · ${plural(nights, "night")} · 2 adults`, base: roomRate * nights, fees: hotel!.taxesAndFees * nights, qtyLabel: `${plural(nights, "night")} × ${usd(roomRate)}`, cancel: hotel!.freeCancellation };

  const total = item.base + item.fees;
  const cruiseDates = cruise && (sail ? `${fmtDate(sail)} – ${fmtDate(addDays(sail, cruise.nights))}` : "Checking dates…");
  const when = cruiseDates ?? (activity ? fmtDate(trip.day) : `${fmtDate(trip.checkIn)} – ${fmtDate(trip.checkOut)}`);

  if (done) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-line p-10 text-center">
        <CheckCircle2 className="mx-auto size-16 text-emerald-600" />
        <h1 className="mt-4 text-3xl font-extrabold">Booyah! You&apos;re booked.</h1>
        <p className="mt-2 text-muted">Booking BG-48213 · supplier ref {w.ref}. Payment verified and confirmed with the {w.supplier}.</p>
        <p className="mt-6 font-bold">{item.title}</p>
        <p className="text-sm text-muted">{item.line1}</p>
        <p className="mt-1 text-sm font-semibold">{when}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => window.print()} className="flex items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm font-bold">
            <Download className="size-4" /> {w.document} (PDF)
          </button>
          <button type="button" onClick={() => window.print()} className="flex items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm font-bold">
            <FileText className="size-4" /> Invoice & receipt
          </button>
        </div>
        <p className="mt-4 text-sm text-muted">We&apos;ve emailed your voucher, invoice and receipt. They&apos;re also in My Trips.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/account" className="inline-block rounded-xl bg-brand-800 px-6 py-3 font-bold text-white">
            Go to My Trips
          </Link>
          <Link href="/" className="inline-block rounded-xl border border-line px-6 py-3 font-bold">
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        // Simulates: provisional booking → gateway payment → server verification → supplier confirmation.
        setStep("gateway");
        setTimeout(() => setStep("verify"), 1100);
        setTimeout(() => setStep("supplier"), 2000);
        setTimeout(() => {
          setStep("");
          setDone(true);
          window.scrollTo({ top: 0 });
        }, 2900);
      }}
      // Amounts stay in the charge currency here, whatever display currency is picked.
      data-no-currency
      className="grid gap-10 lg:grid-cols-[1fr_400px]"
    >
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold">Secure checkout</h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-muted">
            <Lock className="size-4" /> Your information is encrypted and secure.
          </p>
        </div>

        <section data-reveal className="rounded-3xl border border-line p-6">
          <h2 data-no-split className="text-xl font-extrabold">1. {w.people}</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="First name"><input required className={input} autoComplete="given-name" /></Field>
            <Field label="Last name"><input required className={input} autoComplete="family-name" /></Field>
            <Field label="Email"><input required type="email" className={input} autoComplete="email" placeholder="you@example.com" /></Field>
            <Field label="Mobile phone"><input required type="tel" className={input} autoComplete="tel" placeholder="(555) 123-4567" /></Field>
          </div>
          <label className="mt-4 flex items-start gap-3 text-sm text-muted">
            <input type="checkbox" className="mt-0.5 accent-brand-700" /> Text me trip updates. Msg & data rates may apply. Reply STOP to opt out.
          </label>
        </section>

        <section data-reveal className="rounded-3xl border border-line p-6">
          <h2 data-no-split className="text-xl font-extrabold">2. Payment</h2>
          <p className="mt-1 text-sm text-muted">You&apos;ll pay on our payment partner&apos;s secure page. BooyahGo never sees or stores your card details.</p>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(
              [
                ["card", "Card", CreditCard],
                ["upi", "UPI", Smartphone],
                ["netbanking", "Net banking", Building2],
                ["other", "Other", MoreHorizontal],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                aria-pressed={pay === id}
                onClick={() => setPay(id)}
                className={`flex flex-col items-center gap-1.5 rounded-xl border-2 py-3 text-sm font-bold ${pay === id ? "border-brand-700 bg-brand-50 text-brand-800" : "border-line"}`}
              >
                <Icon className="size-5" />
                {label}
              </button>
            ))}
          </div>
          <div className="mt-5 rounded-xl bg-canvas p-4 text-sm text-ink/80">
            {pay === "card" && <p>Credit and debit cards (Visa, Mastercard, Amex, RuPay). You&apos;ll enter your card on the gateway&apos;s secure page and may be asked for a one-time password by your bank.</p>}
            {pay === "upi" && <p>Pay with any UPI app. You&apos;ll get a request on your UPI app or a QR code to scan on the gateway&apos;s page.</p>}
            {pay === "netbanking" && <p>Choose your bank on the gateway&apos;s page and sign in to your bank to approve the payment.</p>}
            {pay === "other" && <p>Wallets, EMI and other methods enabled by our payment partner are shown on the gateway&apos;s page.</p>}
          </div>
          <p className="mt-3 flex items-center gap-2 text-xs text-muted">
            <ShieldCheck className="size-4 shrink-0 text-emerald-700" /> Payments are verified with the gateway before your booking is confirmed. If a payment is pending, we hold your booking and keep you updated.
          </p>
        </section>

        <section data-reveal className="rounded-3xl border border-line p-6">
          <h2 data-no-split className="text-xl font-extrabold">3. Review & book</h2>
          <p className="mt-3 text-sm text-muted">
            We&apos;ve rechecked the price and availability with the {w.supplier} for your dates. By selecting &quot;Pay securely&quot; you agree to the BooyahGo Terms of Use, Privacy Policy and the supplier&apos;s cancellation policy.
          </p>
          <button type="submit" disabled={step !== ""} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-sun-500 py-4 text-lg font-bold text-white hover:bg-sun-600 disabled:opacity-80 sm:w-auto sm:px-12">
            {step ? <Loader2 className="size-5 animate-spin" /> : <Lock className="size-5" />}
            {step === "gateway" ? "Opening secure payment…" : step === "verify" ? "Verifying payment…" : step === "supplier" ? "Confirming your booking…" : `Pay securely · ${usd(total)}`}
          </button>
        </section>
      </div>

      <aside>
        <div className="sticky top-28 rounded-3xl border border-line">
          <div className="relative aspect-video overflow-hidden rounded-t-3xl">
            <Image src={item.image} alt={item.title} fill sizes="400px" className="object-cover" />
          </div>
          <div className="p-6">
            <p className="text-lg font-extrabold leading-snug">{item.title}</p>
            <p className="text-sm text-muted">{item.where}</p>
            <p className="mt-2 text-sm font-semibold">{item.line1}</p>
            {cruise ? (
              <div className="mt-3 flex items-center gap-3 rounded-2xl bg-canvas p-3 text-sm">
                <CalendarDays className="size-5 shrink-0 text-brand-600" />
                <span className="flex-1 font-semibold">{when}</span>
                <Link href="/cruises" className="rounded-full border border-line bg-white px-3 py-1 text-xs font-bold text-brand-800 hover:border-brand-600">
                  Change
                </Link>
              </div>
            ) : (
            <DatePicker
              mode={activity ? "single" : "range"}
              months={1}
              align="right"
              title={activity ? "Choose your date" : car ? "Pick-up – drop-off" : "Check-in – check-out"}
              words={car ? { start: "pick-up", end: "drop-off", unit: "day" } : undefined}
              value={activity ? { start: trip.day, end: null } : { start: trip.checkIn, end: trip.checkOut }}
              onChange={(v) => (activity ? setTrip({ day: v.start }) : setTrip({ checkIn: v.start, checkOut: v.end! }))}
              className="mt-3"
              trigger={(toggle, isOpen) => (
                <div className="flex items-center gap-3 rounded-2xl bg-canvas p-3 text-sm">
                  <CalendarDays className="size-5 shrink-0 text-brand-600" />
                  <span className="flex-1 font-semibold">
                    {when}
                  </span>
                  <button type="button" onClick={toggle} aria-expanded={isOpen} className="rounded-full border border-line bg-white px-3 py-1 text-xs font-bold text-brand-800 hover:border-brand-600">
                    Change
                  </button>
                </div>
              )}
            />
            )}
            {item.cancel ? <p className="mt-2 text-sm font-semibold text-emerald-700">✓ Free cancellation available</p> : <p className="mt-2 text-sm font-semibold text-danger-600">Non-refundable · see policy before paying</p>}

            <dl className="mt-5 space-y-2 border-t border-line pt-5 text-sm">
              <div className="flex justify-between"><dt>{item.qtyLabel}</dt><dd>{usd(item.base)}</dd></div>
              <div className="flex justify-between"><dt>Taxes & fees</dt><dd>{usd(item.fees)}</dd></div>
              <div className="flex justify-between border-t border-line pt-3 text-lg font-extrabold"><dt>Total (USD)</dt><dd>{usd(total)}</dd></div>
            </dl>
            <p className="mt-2 text-xs text-muted">Checkout is shown and charged in USD, the currency our payment partner settles in. Your bank may apply its own conversion.</p>
            <p className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
              <RefreshCw className="size-4 shrink-0" /> Price rechecked with the {w.supplier} just now — no change.
            </p>
            <p className="mt-5 flex items-center gap-2 rounded-xl bg-brand-50 p-3 text-xs font-semibold text-brand-800">
              <BadgeCheck className="size-4 shrink-0" /> Instant {w.instant} and invoice once confirmed.
            </p>
          </div>
        </div>
      </aside>
      <PageMotion />
    </form>
  );
}
