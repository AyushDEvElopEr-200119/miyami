"use client";

/**
 * My Account dashboard. Sample member data for the UI — swap `member`, `upcoming`
 * and `past` for your API once accounts are live. Tabs sync with the URL hash
 * (/account#saved), so the header's heart can deep-link to Saved.
 */

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BedDouble,
  CalendarPlus,
  Check,
  ChevronRight,
  CreditCard,
  Gift,
  Heart,
  LogOut,
  MapPin,
  Navigation,
  Plane,
  QrCode,
  Shield,
  Smartphone,
  Star,
  Ticket,
  User,
  Wallet,
} from "lucide-react";
import { HotelCard } from "@/components/Cards";
import { Field, inputClass } from "@/components/AuthForms";
import { getActivity, getHotel, hotels, US_STATES, usd } from "@/lib/data";

const member = {
  first: "Jordan",
  last: "Rivera",
  initials: "JR",
  since: 2024,
  tier: "Coral",
  bucks: 128.4,
  spent: 2140,
  nextTier: { name: "Palm", at: 3500 },
  trips: 7,
};

const TABS = [
  { id: "trips", label: "My trips", icon: Plane },
  { id: "saved", label: "Saved", icon: Heart },
  { id: "rewards", label: "Rewards", icon: Gift },
  { id: "profile", label: "Profile", icon: User },
  { id: "payment", label: "Payment & security", icon: Wallet },
] as const;
type TabId = (typeof TABS)[number]["id"];

const CHECK_IN = new Date(2026, 11, 18, 15); // Fri, Dec 18 2026, 3 PM

export default function AccountDashboard() {
  const [tab, setTab] = useState<TabId>("trips");
  const [daysOut, setDaysOut] = useState<number | null>(null);

  useEffect(() => {
    const fromHash = () => {
      const h = window.location.hash.slice(1);
      if (TABS.some((t) => t.id === h)) setTab(h as TabId);
    };
    // Read the clock and the hash after hydration, so server and client HTML match.
    const raf = requestAnimationFrame(() => {
      fromHash();
      setDaysOut(Math.max(0, Math.ceil((CHECK_IN.getTime() - Date.now()) / 86_400_000)));
    });
    window.addEventListener("hashchange", fromHash);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", fromHash);
    };
  }, []);

  const choose = (id: TabId) => {
    setTab(id);
    history.replaceState(null, "", `#${id}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6">
      {/* ===== Member banner ===== */}
      <section data-reveal className="bg-ocean relative overflow-hidden rounded-[2.5rem] p-6 text-white sm:p-10">
        <div aria-hidden className="retro-sun absolute -right-24 -top-32 size-[420px] rounded-full opacity-40" />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex items-center gap-5">
            <span className="bg-sunset grid size-20 shrink-0 place-items-center rounded-full font-display text-3xl font-semibold ring-4 ring-white/20 sm:size-24">
              {member.initials}
            </span>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sea-300">
                {member.tier} member · since {member.since}
              </p>
              <h1 className="mt-1 text-4xl font-semibold sm:text-5xl">
                Hi, <em className="font-normal text-flamingo">{member.first}.</em>
              </h1>
              <p className="mt-1 text-white/75">
                {daysOut === null ? "Your next trip is coming up." : daysOut === 0 ? "Miami is today. Have the best time!" : `Miami Beach in ${daysOut} day${daysOut === 1 ? "" : "s"} ☀`}
              </p>
            </div>
          </div>
          <dl className="grid grid-cols-3 gap-3 sm:gap-4">
            {[
              { k: "BooyahBucks", v: usd(member.bucks) },
              { k: "Trips taken", v: member.trips },
              { k: "Saved", v: 4 },
            ].map((s) => (
              <div key={s.k} className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur sm:px-6 sm:py-4">
                <dt className="text-xs text-white/70">{s.k}</dt>
                <dd className="mt-1 font-display text-2xl font-semibold sm:text-3xl">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr] [&>*]:min-w-0">
        {/* ===== Nav ===== */}
        <nav aria-label="Account" className="lg:sticky lg:top-28 lg:self-start">
          <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:px-0">
            {TABS.map(({ id, label, icon: Icon }) => (
              <li key={id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => choose(id)}
                  aria-current={tab === id ? "page" : undefined}
                  className={`flex w-full items-center gap-3 rounded-full px-5 py-3 text-sm font-semibold transition lg:rounded-2xl ${
                    tab === id ? "bg-ink text-white" : "bg-paper text-ink/75 hover:text-ink"
                  }`}
                >
                  <Icon className="size-4" /> {label}
                  <ChevronRight className={`ml-auto hidden size-4 lg:block ${tab === id ? "" : "opacity-0"}`} />
                </button>
              </li>
            ))}
            <li className="shrink-0 lg:mt-4 lg:border-t lg:border-line lg:pt-4">
              <Link href="/signin" className="flex items-center gap-3 rounded-full px-5 py-3 text-sm font-semibold text-sun-600 hover:bg-sun-100 lg:rounded-2xl">
                <LogOut className="size-4" /> Sign out
              </Link>
            </li>
          </ul>
        </nav>

        {/* ===== Panels ===== */}
        <div key={tab} className="animate-[fadeUp_.45s_ease-out]">
          {tab === "trips" && <Trips />}
          {tab === "saved" && <Saved />}
          {tab === "rewards" && <Rewards />}
          {tab === "profile" && <Profile />}
          {tab === "payment" && <Payment />}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function PanelTitle({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 data-no-split className="text-3xl font-semibold text-ink sm:text-4xl">
          {title}
        </h2>
        {sub && <p className="mt-1 text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-[2rem] bg-paper p-6 sm:p-8 ${className}`}>{children}</div>;
}

/* ===== Trips ===== */

function Trips() {
  const [view, setView] = useState<"upcoming" | "past">("upcoming");
  const hotel = getHotel("ocean-drive-palms-miami")!;
  const sail = getActivity("south-beach-sunset-catamaran")!;
  const nights = 3;

  const past = [
    { title: "The Hudson Grand", where: "New York, NY", when: "Oct 3 – 6, 2026", img: getHotel("the-hudson-grand-new-york")!.images[0], href: "/hotels/the-hudson-grand-new-york", reviewed: false, icon: BedDouble },
    { title: "Grand Canyon Helicopter Tour", where: "Las Vegas, NV", when: "Aug 14, 2026", img: getActivity("grand-canyon-helicopter-tour")!.images[0], href: "/activities/grand-canyon-helicopter-tour", reviewed: true, icon: Ticket },
    { title: "Aloha Shores Waikiki", where: "Honolulu, HI", when: "May 20 – 25, 2026", img: getHotel("aloha-shores-honolulu")!.images[0], href: "/hotels/aloha-shores-honolulu", reviewed: true, icon: BedDouble },
  ];

  return (
    <>
      <PanelTitle
        title="My trips"
        sub="Bookings, mobile tickets and receipts."
        action={
          <div className="flex rounded-full bg-paper p-1 text-sm font-semibold">
            {(["upcoming", "past"] as const).map((v) => (
              <button key={v} type="button" onClick={() => setView(v)} className={`rounded-full px-5 py-2 capitalize transition ${view === v ? "bg-sea-600 text-white" : "text-ink/70"}`}>
                {v}
              </button>
            ))}
          </div>
        }
      />

      {view === "upcoming" ? (
        <div className="space-y-6">
          {/* hotel booking */}
          <Card className="overflow-hidden !p-0">
            <div className="grid md:grid-cols-[300px_1fr]">
              <div className="relative h-56 md:h-full">
                <Image src={hotel.images[0]} alt={hotel.name} fill sizes="300px" className="object-cover" />
                <span className="absolute left-4 top-4 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">Confirmed</span>
              </div>
              <div className="p-6 sm:p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Hotel · Confirmation BG-7Q4K2M</p>
                <h3 className="mt-2 font-display text-3xl font-semibold">{hotel.name}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                  <MapPin className="size-4" /> {hotel.neighborhood}, {hotel.city}, {hotel.state}
                </p>
                <div className="mt-6 grid grid-cols-3 divide-x divide-line rounded-2xl border border-line text-center">
                  {[
                    ["Check-in", "Fri, Dec 18", "after 3:00 PM"],
                    ["Check-out", "Mon, Dec 21", "before 11:00 AM"],
                    ["Guests", "2 adults", `${nights} nights · King`],
                  ].map(([k, v, s]) => (
                    <div key={k} className="px-2 py-4">
                      <p className="text-xs text-muted">{k}</p>
                      <p className="mt-1 font-semibold">{v}</p>
                      <p className="text-xs text-muted">{s}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <p className="text-sm">
                    <span className="font-display text-2xl font-semibold">{usd((hotel.price + hotel.taxesAndFees) * nights)}</span>{" "}
                    <span className="text-muted">total paid · free cancellation until Dec 16</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <TripAction icon={CalendarPlus}>Add to calendar</TripAction>
                    <TripAction icon={Navigation}>Directions</TripAction>
                    <Link href={`/hotels/${hotel.slug}`} className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-black">
                      Manage booking
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* activity ticket */}
          <div className="grid overflow-hidden rounded-[2rem] bg-paper md:grid-cols-[1fr_auto]">
            <div className="flex gap-5 p-6 sm:p-8">
              <div className="relative hidden size-28 shrink-0 overflow-hidden rounded-2xl sm:block">
                <Image src={sail.images[0]} alt={sail.title} fill sizes="112px" className="object-cover" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Experience · Mobile ticket</p>
                <h3 className="mt-2 font-display text-2xl font-semibold">{sail.title}</h3>
                <p className="mt-1 text-sm text-muted">Sat, Dec 19 · 5:30 PM · {sail.duration} · 2 adults</p>
                <p className="mt-3 flex items-center gap-1.5 text-sm">
                  <MapPin className="size-4 text-sea-600" /> {sail.meetingPoint}
                </p>
              </div>
            </div>
            {/* ticket stub */}
            <div className="relative flex items-center gap-4 border-t-2 border-dashed border-line bg-sea-100 px-8 py-6 md:flex-col md:justify-center md:border-l-2 md:border-t-0">
              <span aria-hidden className="absolute -left-3 -top-3 hidden size-6 rounded-full bg-canvas md:block" />
              <span aria-hidden className="absolute -bottom-3 -left-3 hidden size-6 rounded-full bg-canvas md:block" />
              <QrCode className="size-16 text-sea-900" strokeWidth={1.25} />
              <div className="md:text-center">
                <p className="font-mono text-sm font-semibold tracking-wider">BG-T-58130</p>
                <p className="text-xs text-muted">Show at check-in</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-[2rem] border-2 border-dashed border-line p-6">
            <span className="grid size-12 place-items-center rounded-full bg-sun-100 text-sun-600">
              <Plane className="size-5" />
            </span>
            <p className="flex-1 text-sm text-ink/80">
              <b className="text-ink">Planning something else?</b> Members save up to 15% on their next stay.
            </p>
            <Link href="/hotels" className="hidden rounded-full bg-sun-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sun-600 sm:block">
              Find a stay
            </Link>
          </div>
        </div>
      ) : (
        <ul className="space-y-4">
          {past.map((t) => (
            <li key={t.title} className="flex items-center gap-4 rounded-[1.5rem] bg-paper p-4 sm:gap-6">
              <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl sm:size-24">
                <Image src={t.img} alt={t.title} fill sizes="96px" className="object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
                  <t.icon className="size-3.5" /> {t.when}
                </p>
                <p className="mt-1 truncate font-display text-xl font-semibold">{t.title}</p>
                <p className="text-sm text-muted">{t.where}</p>
              </div>
              <div className="hidden shrink-0 flex-col items-end gap-2 sm:flex">
                {t.reviewed ? (
                  <span className="flex items-center gap-1 text-sm font-semibold text-sea-700">
                    <Check className="size-4" /> Reviewed
                  </span>
                ) : (
                  <button type="button" className="flex items-center gap-1.5 rounded-full bg-sun-500 px-4 py-2 text-sm font-semibold text-white hover:bg-sun-600">
                    <Star className="size-4" /> Write a review
                  </button>
                )}
                <Link href={t.href} className="text-sm font-semibold text-ink/70 hover:text-ink">
                  Book again →
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function TripAction({ icon: Icon, children }: { icon: React.ElementType; children: React.ReactNode }) {
  return (
    <button type="button" className="flex items-center gap-2 rounded-full border border-line px-4 py-2.5 text-sm font-semibold hover:border-ink/30">
      <Icon className="size-4" /> {children}
    </button>
  );
}

/* ===== Saved ===== */

function Saved() {
  const saved = [hotels[1], hotels[5], hotels[3], hotels[0]];
  return (
    <>
      <PanelTitle
        title="Saved"
        sub="We'll email you when prices drop on anything here."
        action={<span className="rounded-full bg-sea-100 px-4 py-2 text-sm font-semibold text-sea-800">🔔 Price alerts on</span>}
      />
      <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
        {saved.map((h) => (
          <HotelCard key={h.slug} hotel={h} />
        ))}
      </div>
    </>
  );
}

/* ===== Rewards ===== */

function Rewards() {
  const pct = Math.round((member.spent / member.nextTier.at) * 100);
  const history = [
    { what: "Ocean Drive Palms · Miami Beach", when: "Dec 2, 2026", amt: 24.6 },
    { what: "Sunset catamaran · Miami Beach", when: "Dec 2, 2026", amt: 6.32 },
    { what: "The Hudson Grand · New York", when: "Sep 18, 2026", amt: 41.76 },
    { what: "Welcome bonus", when: "Mar 4, 2024", amt: 10 },
  ];
  return (
    <>
      <PanelTitle title="Rewards" sub="Earn BooyahBucks on every booking. Spend them like cash." />
      <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <div className="bg-sunset rounded-[2rem] p-8 text-white">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/80">Available to spend</p>
          <p className="mt-2 font-display text-6xl font-semibold">{usd(member.bucks)}</p>
          <p className="mt-1 text-white/85">BooyahBucks · never expire while you&apos;re active</p>
          <div className="mt-8">
            <div className="flex justify-between text-sm font-semibold">
              <span>{member.tier} · 4% back</span>
              <span>
                {member.nextTier.name} · 6% back
              </span>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/25">
              <div className="h-full rounded-full bg-white" style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-2 text-sm text-white/85">
              {usd(member.nextTier.at - member.spent)} more in 2026 bookings to reach {member.nextTier.name}.
            </p>
          </div>
          <Link href="/hotels" className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-brand-800 hover:bg-paper">
            Use on your next stay <ChevronRight className="size-4" />
          </Link>
        </div>

        <Card>
          <h3 className="font-display text-2xl font-semibold">Recent activity</h3>
          <ul className="mt-4 divide-y divide-line">
            {history.map((h) => (
              <li key={h.what} className="flex items-center justify-between gap-4 py-3.5">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{h.what}</p>
                  <p className="text-sm text-muted">{h.when}</p>
                </div>
                <span className="shrink-0 font-semibold text-emerald-700">+{usd(h.amt)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}

/* ===== Profile ===== */

function Toggle({ label, sub, defaultOn = false }: { label: string; sub: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <div className="flex items-center justify-between gap-6 py-4">
      <div>
        <p className="font-semibold">{label}</p>
        <p className="text-sm text-muted">{sub}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => setOn(!on)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${on ? "bg-sea-600" : "bg-line"}`}
      >
        <span className={`absolute top-1 size-5 rounded-full bg-white shadow transition-all ${on ? "left-6" : "left-1"}`} />
      </button>
    </div>
  );
}

function Profile() {
  const [saved, setSaved] = useState(false);
  return (
    <>
      <PanelTitle title="Profile" sub="Used to fill in bookings faster. Only you can see this." />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSaved(true);
          setTimeout(() => setSaved(false), 2500);
        }}
        className="space-y-6"
      >
        <Card>
          <h3 className="font-display text-2xl font-semibold">Personal details</h3>
          <div className="mt-6 grid gap-5 sm:grid-cols-6">
            <Field label="First name" className="sm:col-span-3">
              <input className={inputClass} defaultValue={member.first} autoComplete="given-name" />
            </Field>
            <Field label="Last name" className="sm:col-span-3">
              <input className={inputClass} defaultValue={member.last} autoComplete="family-name" />
            </Field>
            <Field label="Email" className="sm:col-span-3">
              <input type="email" className={inputClass} placeholder="you@example.com" autoComplete="email" />
            </Field>
            <Field label="Mobile phone" className="sm:col-span-3">
              <input type="tel" className={inputClass} placeholder="(555) 555-0123" autoComplete="tel-national" />
            </Field>
            <Field label="Date of birth (MM/DD/YYYY)" className="sm:col-span-2">
              <input className={inputClass} placeholder="MM/DD/YYYY" autoComplete="bday" />
            </Field>
            <Field label="City" className="sm:col-span-2">
              <input className={inputClass} defaultValue="Austin" autoComplete="address-level2" />
            </Field>
            <Field label="State" className="sm:col-span-1">
              <select className={inputClass} defaultValue="TX" autoComplete="address-level1">
                {US_STATES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Field>
            <Field label="ZIP code" className="sm:col-span-1">
              <input className={inputClass} defaultValue="78701" inputMode="numeric" maxLength={5} autoComplete="postal-code" />
            </Field>
          </div>
        </Card>

        <Card>
          <h3 className="font-display text-2xl font-semibold">Notifications</h3>
          <div className="mt-2 divide-y divide-line">
            <Toggle label="Trip updates" sub="Check-in reminders, gate and schedule changes." defaultOn />
            <Toggle label="Price drop alerts" sub="When something you saved gets cheaper." defaultOn />
            <Toggle label="Member deals" sub="Weekly flash sales and member-only prices." defaultOn />
            <Toggle label="Text messages" sub="Get trip updates by SMS. Msg & data rates may apply." />
          </div>
        </Card>

        <div className="flex items-center justify-end gap-4">
          {saved && (
            <span className="flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
              <Check className="size-4" /> Changes saved
            </span>
          )}
          <button type="submit" className="rounded-full bg-sun-500 px-7 py-3.5 font-semibold text-white shadow-lg shadow-sun-600/25 hover:bg-sun-600">
            Save changes
          </button>
        </div>
      </form>
    </>
  );
}

/* ===== Payment & security ===== */

function Payment() {
  return (
    <>
      <PanelTitle title="Payment & security" sub="Saved payment methods and how you sign in." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <h3 className="font-display text-2xl font-semibold">Payment methods</h3>
          <div className="mt-6 space-y-4">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-800 to-brand-600 p-5 text-white">
              <div className="flex items-start justify-between">
                <CreditCard className="size-7" />
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">Default</span>
              </div>
              <p className="mt-8 font-mono text-lg tracking-[0.2em]">•••• •••• •••• 4242</p>
              <div className="mt-2 flex justify-between text-sm text-white/80">
                <span>Visa</span>
                <span>Expires 08/28</span>
              </div>
            </div>
            <div className="flex items-center gap-4 rounded-2xl border border-line p-4">
              <span className="grid size-11 place-items-center rounded-xl bg-[#ffc439] font-bold text-[#003087]">P</span>
              <div className="flex-1">
                <p className="font-semibold">PayPal</p>
                <p className="text-sm text-muted">Connected</p>
              </div>
              <button type="button" className="text-sm font-semibold text-sun-600 hover:underline">
                Remove
              </button>
            </div>
            <button type="button" className="w-full rounded-2xl border-2 border-dashed border-line py-4 font-semibold text-ink/70 hover:border-sea-500 hover:text-sea-700">
              + Add a card
            </button>
          </div>
        </Card>

        <Card>
          <h3 className="font-display text-2xl font-semibold">Sign-in & security</h3>
          <ul className="mt-4 divide-y divide-line">
            <li className="flex items-center justify-between gap-4 py-4">
              <div>
                <p className="font-semibold">Password</p>
                <p className="text-sm text-muted">Last changed Jun 2026</p>
              </div>
              <button type="button" className="rounded-full border border-line px-4 py-2 text-sm font-semibold hover:border-ink/30">
                Change
              </button>
            </li>
            <li>
              <Toggle label="2-step verification" sub="A code by text when you sign in on a new device." defaultOn />
            </li>
            <li className="py-4">
              <p className="font-semibold">Signed-in devices</p>
              <ul className="mt-3 space-y-3 text-sm">
                {[
                  { icon: Smartphone, name: "iPhone · BooyahGo app", where: "Austin, TX · Active now" },
                  { icon: Shield, name: "Chrome on Mac", where: "Austin, TX · 2 days ago" },
                ].map((d) => (
                  <li key={d.name} className="flex items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-full bg-canvas">
                      <d.icon className="size-4" />
                    </span>
                    <div>
                      <p className="font-semibold">{d.name}</p>
                      <p className="text-muted">{d.where}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </li>
          </ul>
          <div className="mt-4 flex flex-wrap gap-3 border-t border-line pt-6">
            <Link href="/signin" className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-black">
              Sign out everywhere
            </Link>
            <button type="button" className="rounded-full px-5 py-2.5 text-sm font-semibold text-sun-600 hover:bg-sun-100">
              Delete account
            </button>
          </div>
        </Card>
      </div>
    </>
  );
}
