import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Plus, Quote, Smartphone, Star } from "lucide-react";
import SearchBox from "@/components/SearchBox";
import VibeExplorer from "@/components/VibeExplorer";
import { getActivity, getHotel, hotels, img, usd } from "@/lib/data";
import { PageMotion } from "@/components/Motion";

/* ---------- content ---------- */

const longWeekends = [
  { holiday: "MLK Day Weekend", dates: "Jan 16 – 18, 2027", idea: "Warm up in Miami Beach", from: 189, image: img("1533106497176-45ae19e68ba2", 600) },
  { holiday: "Presidents' Day", dates: "Feb 13 – 15, 2027", idea: "Red-rock hikes in Sedona", from: 149, image: img("1500530855697-b586d89ba3ee", 600) },
  { holiday: "Memorial Day", dates: "May 29 – 31, 2027", idea: "Kick off summer in Honolulu", from: 329, image: img("1507525428034-b723cf961d3e", 600) },
  { holiday: "Fourth of July", dates: "Jul 2 – 5, 2027", idea: "Fireworks over the NYC skyline", from: 259, image: img("1514565131-fce0801e5785", 600) },
];

const combos = [
  { hotel: "the-hudson-grand-new-york", activity: "statue-of-liberty-ellis-island", nights: 3 },
  { hotel: "desert-rose-las-vegas", activity: "grand-canyon-helicopter-tour", nights: 2 },
  { hotel: "golden-gate-lodge-san-francisco", activity: "napa-valley-wine-tour", nights: 3 },
];

const stories = [
  { name: "Brittany K.", from: "Nashville, TN", trip: "Girls' trip to Miami", text: "Booked the hotel and a sunset cruise in one go — everything was in one itinerary on my phone. Zero stress.", image: img("1566073771259-6a8506099945", 400) },
  { name: "The Alvarez Family", from: "San Antonio, TX", trip: "Spring break in Maui", text: "The kids still talk about the turtles. Free cancellation saved us when our flight changed.", image: img("1544551763-46a013bb70d5", 400) },
  { name: "Derek W.", from: "Denver, CO", trip: "Anniversary in Napa", text: "Found a lower price elsewhere, sent it to support, and they refunded the difference the same day.", image: img("1506377247377-2a5b3b417ebb", 400) },
];

/* ---------- small building blocks ---------- */

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="text-sm font-bold uppercase tracking-[0.2em] text-brand-600">{children}</p>;
}

/* ---------- page ---------- */

export const metadata = { title: "Classic home" };

export default function ClassicHome() {
  return (
    <>
      {/* HERO — split layout with photo collage */}
      <section className="relative overflow-hidden bg-brand-50">
        <div className="absolute -left-40 -top-40 size-[520px] rounded-full bg-brand-100" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-10 pt-12 sm:px-6 lg:grid-cols-2 lg:pt-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-brand-800 shadow-sm">
              <span className="size-2 rounded-full bg-emerald-500" /> 12,480 trips booked this week
            </p>
            <h1 className="mt-6 text-5xl font-extrabold leading-[1.02] tracking-tight text-brand-950 sm:text-6xl xl:text-7xl">
              Stay great.
              <br />
              Do more.
              <br />
              <span className="relative inline-block text-brand-600">
                Booyah, go!
                <svg viewBox="0 0 300 20" className="absolute -bottom-3 left-0 w-full text-sun-500" aria-hidden>
                  <path d="M4 14 C 80 2, 200 2, 296 12" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="mt-8 max-w-md text-lg text-ink/70">
              Hotels and experiences across all 50 states, planned together in one smooth itinerary — with the total price up front.
            </p>
            <div className="mt-8 flex items-center gap-4">
              <div className="flex -space-x-3">
                {["1611892440504-42a792e24d32", "1474044159687-1ee9f3a51722", "1496442226666-8d4d0e62e6e9"].map((id) => (
                  <span key={id} className="relative size-11 overflow-hidden rounded-full border-2 border-white">
                    <Image src={img(id, 120)} alt="" fill sizes="44px" className="object-cover" />
                  </span>
                ))}
              </div>
              <div className="text-sm">
                <p className="flex items-center gap-1 font-bold">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="size-4 fill-amber-400 text-amber-400" />
                  ))}
                  <span className="ml-1">4.8</span>
                </p>
                <p className="text-muted">from 96,000+ American travelers</p>
              </div>
            </div>
          </div>

          {/* Collage */}
          <div className="relative hidden h-[520px] lg:block">
            <div className="absolute right-0 top-0 h-[380px] w-[62%] overflow-hidden rounded-[2.5rem] shadow-2xl">
              <Image src={img("1566073771259-6a8506099945", 900)} alt="Resort pool" fill priority sizes="40vw" className="object-cover" />
            </div>
            <div className="absolute bottom-0 left-0 h-[300px] w-[48%] overflow-hidden rounded-[2.5rem] border-8 border-brand-50 shadow-2xl">
              <Image src={img("1474044159687-1ee9f3a51722", 700)} alt="Canyon river bend" fill sizes="30vw" className="object-cover" />
            </div>
            <div className="absolute bottom-10 right-6 h-[150px] w-[34%] overflow-hidden rounded-3xl border-8 border-brand-50 shadow-xl">
              <Image src={img("1544551763-46a013bb70d5", 500)} alt="Snorkeler" fill sizes="20vw" className="object-cover" />
            </div>
            {/* floating chips */}
            <div className="absolute left-6 top-16 rounded-2xl bg-white p-4 shadow-xl">
              <p className="text-xs font-semibold text-muted">Ocean Drive Palms · Miami</p>
              <p className="mt-0.5 text-xl font-extrabold">
                $412 <span className="text-sm font-medium text-muted">/ night</span>
              </p>
              <p className="text-xs font-bold text-emerald-600">✓ Free cancellation</p>
            </div>
            <div className="absolute bottom-[190px] right-[38%] flex items-center gap-2 rounded-full bg-sun-500 px-4 py-2 text-sm font-bold text-white shadow-lg">
              🚁 Grand Canyon · 4.9★
            </div>
          </div>
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pb-14 sm:px-6">
          <SearchBox />
        </div>
      </section>

      {/* VIBE EXPLORER */}
      <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
        <div className="mb-8 grid gap-4 lg:grid-cols-2 lg:items-end">
          <div>
            <Eyebrow>Not sure where to go?</Eyebrow>
            <h2 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">Pick a vibe. We&apos;ll plan the rest.</h2>
          </div>
          <p className="text-lg text-muted lg:text-right">Hand-picked stays and experiences that go together — tap a mood to see our editors&apos; picks.</p>
        </div>
        <VibeExplorer />
      </section>

      {/* LONG WEEKEND PLANNER — timeline */}
      <section className="mt-24 bg-brand-950 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-sun-400">2027 long-weekend planner</p>
              <h2 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">Make every day off count.</h2>
            </div>
            <p className="max-w-sm text-white/70">Federal holidays mean 3-day weekends. Lock in prices now — most bookings are free to cancel.</p>
          </div>

          <div className="relative mt-14">
            <div className="absolute left-0 right-0 top-[22px] hidden h-0.5 bg-white/15 md:block" />
            <div className="grid gap-8 md:grid-cols-4">
              {longWeekends.map((w) => (
                <Link key={w.holiday} href="/hotels" className="group relative">
                  <span className="relative z-10 hidden size-11 place-items-center rounded-full bg-sun-500 md:grid">
                    <CalendarDays className="size-5" />
                  </span>
                  <p className="mt-5 text-sm font-bold text-sun-400">{w.dates}</p>
                  <p className="text-xl font-extrabold">{w.holiday}</p>
                  <div className="relative mt-4 aspect-[4/3] overflow-hidden rounded-2xl">
                    <Image src={w.image} alt="" fill sizes="(max-width: 768px) 100vw, 25vw" className="object-cover transition duration-500 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                    <p className="absolute bottom-3 left-4 right-4 font-semibold">{w.idea}</p>
                  </div>
                  <p className="mt-3 flex items-center justify-between text-sm text-white/70">
                    Hotels from <span className="text-lg font-extrabold text-white">{usd(w.from)}</span>
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* HOTEL + ACTIVITY COMBOS */}
      <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
        <div className="text-center">
          <Eyebrow>Better together</Eyebrow>
          <h2 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">Hotel + Do combos</h2>
          <p className="mx-auto mt-3 max-w-xl text-lg text-muted">Pair a hotel with a top experience and save 15% on the activity. One checkout, one itinerary.</p>
        </div>

        <div className="mt-12 space-y-5">
          {combos.map((c) => {
            const h = getHotel(c.hotel)!;
            const a = getActivity(c.activity)!;
            const separate = h.price * c.nights + a.price * 2;
            const save = Math.round(a.price * 2 * 0.15);
            return (
              <div key={c.hotel} className="grid items-center gap-4 rounded-[2rem] border border-line bg-white p-4 md:grid-cols-[1fr_auto_1fr_220px]">
                <Link href={`/hotels/${h.slug}`} className="group flex items-center gap-4">
                  <div className="relative size-24 shrink-0 overflow-hidden rounded-2xl">
                    <Image src={h.images[0]} alt="" fill sizes="96px" className="object-cover" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-brand-600">{c.nights} nights</p>
                    <p className="font-bold group-hover:text-brand-700">{h.name}</p>
                    <p className="text-sm text-muted">{h.city}, {h.state}</p>
                  </div>
                </Link>
                <span className="mx-auto grid size-10 place-items-center rounded-full bg-brand-100 text-brand-800">
                  <Plus className="size-5" />
                </span>
                <Link href={`/activities/${a.slug}`} className="group flex items-center gap-4">
                  <div className="relative size-24 shrink-0 overflow-hidden rounded-2xl">
                    <Image src={a.images[0]} alt="" fill sizes="96px" className="object-cover" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-sun-600">2 adults</p>
                    <p className="line-clamp-2 font-bold group-hover:text-brand-700">{a.title}</p>
                  </div>
                </Link>
                <div className="rounded-2xl bg-brand-50 p-4 text-center">
                  <p className="text-xs text-muted line-through">{usd(separate)}</p>
                  <p className="text-2xl font-extrabold">{usd(separate - save)}</p>
                  <p className="text-xs font-bold text-emerald-700">You save {usd(save)}</p>
                  <Link href={`/hotels/${h.slug}`} className="mt-2 block rounded-xl bg-sun-500 py-2 text-sm font-bold text-white hover:bg-sun-600">
                    Book combo
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* BENTO — why BooyahGo */}
      <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
        <div className="grid auto-rows-[180px] gap-4 md:grid-cols-4">
          <div className="flex flex-col justify-between rounded-[2rem] bg-brand-800 p-8 text-white md:col-span-2 md:row-span-2">
            <Eyebrow>
              <span className="text-brand-200">Why BooyahGo</span>
            </Eyebrow>
            <div>
              <p className="text-4xl font-extrabold leading-tight sm:text-5xl">The price you see is the price you pay.</p>
              <p className="mt-4 max-w-md text-white/75">Every rate is rechecked with the supplier right before you pay, with taxes and fees shown before you confirm.</p>
            </div>
          </div>
          <div className="flex flex-col justify-end rounded-[2rem] bg-sun-100 p-6">
            <p className="text-5xl font-extrabold text-sun-600">50</p>
            <p className="font-semibold">states covered</p>
          </div>
          <div className="relative overflow-hidden rounded-[2rem]">
            <Image src={img("1501594907352-04cda38ebc29", 500)} alt="" fill sizes="25vw" className="object-cover" />
            <div className="absolute inset-0 bg-brand-950/40" />
            <p className="absolute bottom-5 left-6 text-xl font-extrabold text-white">60,000+ hotels</p>
          </div>
          <div className="flex flex-col justify-end rounded-[2rem] border border-line p-6">
            <p className="text-5xl font-extrabold text-brand-700">24/7</p>
            <p className="font-semibold">AI chat + human support</p>
          </div>
          <div className="flex flex-col justify-end rounded-[2rem] bg-brand-100 p-6">
            <p className="text-5xl font-extrabold text-brand-800">18,000+</p>
            <p className="font-semibold">experiences to book</p>
          </div>
        </div>
      </section>

      {/* TRAVELER STORIES */}
      <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
        <Eyebrow>Real trips, real people</Eyebrow>
        <h2 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">Traveler stories</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {stories.map((s, i) => (
            <figure key={s.name} className={`overflow-hidden rounded-[2rem] border border-line bg-white ${i === 1 ? "md:translate-y-8" : ""}`}>
              <div className="relative h-44">
                <Image src={s.image} alt="" fill sizes="33vw" className="object-cover" />
                <span className="absolute bottom-3 left-4 rounded-full bg-white px-3 py-1 text-xs font-bold">{s.trip}</span>
              </div>
              <div className="p-6">
                <Quote className="size-7 text-brand-200" />
                <blockquote className="mt-2 leading-relaxed">{s.text}</blockquote>
                <figcaption className="mt-4 text-sm">
                  <b>{s.name}</b> <span className="text-muted">· {s.from}</span>
                </figcaption>
              </div>
            </figure>
          ))}
        </div>
      </section>

      {/* APP BAND */}
      <section className="mx-auto max-w-7xl px-4 pt-32 sm:px-6">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-r from-brand-700 to-brand-600 px-8 py-12 text-white sm:px-14">
          <div className="absolute -right-10 -top-24 size-80 rounded-full border-[40px] border-white/10" />
          <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto]">
            <div>
              <p className="flex items-center gap-2 font-bold text-sun-400">
                <Smartphone className="size-5" /> The BooyahGo app
              </p>
              <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">Your whole trip, in your pocket.</h2>
              <p className="mt-2 max-w-lg text-white/80">Mobile tickets, check-in reminders and app-only deals. Get $25 off your first booking.</p>
              <form className="mt-6 flex max-w-md gap-2">
                <input
                  type="email"
                  aria-label="Email address"
                  placeholder="Email me the download link"
                  className="flex-1 rounded-xl bg-white px-4 py-3 text-ink outline-none"
                />
                <button type="button" className="rounded-xl bg-sun-500 px-5 font-bold hover:bg-sun-600">
                  Send
                </button>
              </form>
            </div>
            <div className="flex gap-3">
              <span className="rounded-xl bg-black px-5 py-3 text-sm font-bold">App Store</span>
              <span className="rounded-xl bg-black px-5 py-3 text-sm font-bold">▶ Google Play</span>
            </div>
          </div>
        </div>
      </section>

      {/* Quick links */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="font-bold">Popular searches:</span>
          {hotels.map((h) => (
            <Link key={h.slug} href="/hotels" className="flex items-center gap-1 rounded-full border border-line px-3 py-1.5 hover:border-brand-400 hover:text-brand-700">
              Hotels in {h.city} <ArrowRight className="size-3" />
            </Link>
          ))}
        </div>
      </section>
      <PageMotion />
    </>
  );
}
