"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { CalendarDays, CheckCircle2, CreditCard, Lock, ShieldCheck } from "lucide-react";
import { DatePicker, fmtDate, plural, useTrip } from "@/components/DatePicker";
import { getActivity, getHotel, hotels, usd, US_STATES as STATES } from "@/lib/data";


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

export default function CheckoutForm() {
  const sp = useSearchParams();
  const type = sp.get("type") === "activity" ? "activity" : "hotel";
  const slug = sp.get("slug") ?? "";
  const option = sp.get("option") ?? (type === "hotel" ? "Standard King Room" : "10:30 AM");
  const [pay, setPay] = useState<"card" | "paypal" | "apple">("card");
  const [done, setDone] = useState(false);
  const [trip, setTrip, nights] = useTrip();

  const hotel = type === "hotel" ? getHotel(slug) ?? hotels[0] : undefined;
  const activity = type === "activity" ? getActivity(slug) : undefined;

  // Room multipliers match the room list on the hotel detail page
  // Hotel pickup adds $15 per adult to an experience.
  const adultPrice = activity ? activity.price + (option.includes("Hotel pickup") ? 15 : 0) : 0;
  const roomRate = hotel
    ? Math.round(Math.round(hotel.price * (option.includes("Suite") ? 1.55 : option.includes("Double") ? 1.18 : 1)) * (option.includes("Flexible") ? 1.08 : 1)) + (option.includes("Breakfast") ? 28 : 0)
    : 0;

  const item = activity
    ? { title: activity.title, image: activity.images[0], where: `${activity.city}, ${activity.state}`, line1: `${option} · 2 adults`, base: adultPrice * 2, fees: Math.round(adultPrice * 0.08) * 2, qtyLabel: `2 adults × ${usd(adultPrice)}`, cancel: activity.freeCancellation }
    : { title: hotel!.name, image: hotel!.images[0], where: `${hotel!.city}, ${hotel!.state}`, line1: `${option} · ${plural(nights, "night")} · 2 adults`, base: roomRate * nights, fees: hotel!.taxesAndFees * nights, qtyLabel: `${plural(nights, "night")} × ${usd(roomRate)}`, cancel: hotel!.freeCancellation };

  const total = item.base + item.fees;

  if (done) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-line p-10 text-center">
        <CheckCircle2 className="mx-auto size-16 text-emerald-600" />
        <h1 className="mt-4 text-3xl font-extrabold">Booyah! You&apos;re booked.</h1>
        <p className="mt-2 text-muted">Confirmation #BG-48213. We&apos;ve emailed your itinerary and receipt.</p>
        <p className="mt-6 font-bold">{item.title}</p>
        <p className="text-sm text-muted">{item.line1}</p>
        <p className="mt-1 text-sm font-semibold">{activity ? fmtDate(trip.day) : `${fmtDate(trip.checkIn)} – ${fmtDate(trip.checkOut)}`}</p>
        <Link href="/" className="mt-8 inline-block rounded-xl bg-brand-800 px-6 py-3 font-bold text-white">
          Back to home
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setDone(true);
      }}
      className="grid gap-10 lg:grid-cols-[1fr_400px]"
    >
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold">Secure checkout</h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-muted">
            <Lock className="size-4" /> Your information is encrypted and secure.
          </p>
        </div>

        <section className="rounded-3xl border border-line p-6">
          <h2 className="text-xl font-extrabold">1. Who&apos;s traveling?</h2>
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

        <section className="rounded-3xl border border-line p-6">
          <h2 className="text-xl font-extrabold">2. Payment</h2>
          <div className="mt-5 grid grid-cols-3 gap-3">
            {(
              [
                ["card", "Credit / Debit"],
                ["paypal", "PayPal"],
                ["apple", "Apple Pay"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setPay(id)}
                className={`rounded-xl border-2 py-3 text-sm font-bold ${pay === id ? "border-brand-700 bg-brand-50 text-brand-800" : "border-line"}`}
              >
                {label}
              </button>
            ))}
          </div>

          {pay === "card" ? (
            <div className="mt-5 grid gap-4 sm:grid-cols-6">
              <Field label="Name on card" className="sm:col-span-6"><input className={input} autoComplete="cc-name" /></Field>
              <Field label="Card number" className="sm:col-span-6">
                <div className="relative">
                  <input className={input} inputMode="numeric" autoComplete="cc-number" placeholder="1234 5678 9012 3456" />
                  <CreditCard className="absolute right-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
                </div>
              </Field>
              <Field label="Expiration (MM/YY)" className="sm:col-span-3"><input className={input} autoComplete="cc-exp" placeholder="MM/YY" /></Field>
              <Field label="Security code (CVV)" className="sm:col-span-3"><input className={input} autoComplete="cc-csc" placeholder="123" /></Field>
              <Field label="Billing address" className="sm:col-span-6"><input className={input} autoComplete="address-line1" placeholder="Street address" /></Field>
              <Field label="City" className="sm:col-span-3"><input className={input} autoComplete="address-level2" /></Field>
              <Field label="State" className="sm:col-span-1">
                <select className={input} autoComplete="address-level1" defaultValue="">
                  <option value="" disabled>—</option>
                  {STATES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="ZIP code" className="sm:col-span-2"><input className={input} inputMode="numeric" autoComplete="postal-code" placeholder="10001" /></Field>
            </div>
          ) : (
            <p className="mt-5 rounded-xl bg-canvas p-4 text-sm text-muted">
              You&apos;ll be redirected to {pay === "paypal" ? "PayPal" : "Apple Pay"} to complete your payment securely.
            </p>
          )}
        </section>

        <section className="rounded-3xl border border-line p-6">
          <h2 className="text-xl font-extrabold">3. Review & book</h2>
          <p className="mt-3 text-sm text-muted">
            By selecting &quot;Complete booking&quot; you agree to the BooyahGo Terms of Use, Privacy Policy and the supplier&apos;s cancellation policy.
          </p>
          <button type="submit" className="mt-5 w-full rounded-xl bg-sun-500 py-4 text-lg font-bold text-white hover:bg-sun-600 sm:w-auto sm:px-12">
            Complete booking · {usd(total)}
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
            <DatePicker
              mode={activity ? "single" : "range"}
              months={1}
              align="right"
              title={activity ? "Choose your date" : "Check-in – check-out"}
              value={activity ? { start: trip.day, end: null } : { start: trip.checkIn, end: trip.checkOut }}
              onChange={(v) => (activity ? setTrip({ day: v.start }) : setTrip({ checkIn: v.start, checkOut: v.end! }))}
              className="mt-3"
              trigger={(toggle, isOpen) => (
                <div className="flex items-center gap-3 rounded-2xl bg-canvas p-3 text-sm">
                  <CalendarDays className="size-5 shrink-0 text-brand-600" />
                  <span className="flex-1 font-semibold">
                    {activity ? fmtDate(trip.day) : `${fmtDate(trip.checkIn)} – ${fmtDate(trip.checkOut)}`}
                  </span>
                  <button type="button" onClick={toggle} aria-expanded={isOpen} className="rounded-full border border-line bg-white px-3 py-1 text-xs font-bold text-brand-800 hover:border-brand-600">
                    Change
                  </button>
                </div>
              )}
            />
            {item.cancel && <p className="mt-2 text-sm font-semibold text-emerald-700">✓ Free cancellation available</p>}

            <dl className="mt-5 space-y-2 border-t border-line pt-5 text-sm">
              <div className="flex justify-between"><dt>{item.qtyLabel}</dt><dd>{usd(item.base)}</dd></div>
              <div className="flex justify-between"><dt>Taxes & fees</dt><dd>{usd(item.fees)}</dd></div>
              <div className="flex justify-between border-t border-line pt-3 text-lg font-extrabold"><dt>Total (USD)</dt><dd>{usd(total)}</dd></div>
            </dl>
            <p className="mt-2 text-xs text-muted">Total price shown includes all mandatory taxes and fees.</p>
            <p className="mt-5 flex items-center gap-2 rounded-xl bg-brand-50 p-3 text-xs font-semibold text-brand-800">
              <ShieldCheck className="size-4 shrink-0" /> Price match promise — found it cheaper? We&apos;ll refund the difference.
            </p>
          </div>
        </div>
      </aside>
    </form>
  );
}
