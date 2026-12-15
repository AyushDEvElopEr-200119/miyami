import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import HeroPostcards from "@/components/HeroPostcards";
import { HotelCard } from "@/components/Cards";
import { AppDownload, ExperiencesBento, Kicker, PerfectDay, ReviewsWall, PlanWithAI, VibeTiles, WeatherChart } from "@/components/HomeSections";
import { FlashDeals, NeighborhoodGuide } from "@/components/MiamiInteractive";
import { BudgetPlanner, RegionExplorer } from "@/components/HomeInteractive";
import { getActivity, getHotel, hotels } from "@/lib/data";
import { PageMotion } from "@/components/Motion";

const marqueeCities = ["South Beach", "Ocean Drive", "Key Biscayne", "Wynwood", "Little Havana", "Key West", "Fort Lauderdale", "Honolulu", "San Diego", "Malibu", "Myrtle Beach", "Outer Banks"];

const faqs = [
  { q: "Is the price I see the price I pay?", a: "We recheck price, taxes and cancellation policy with the hotel or experience provider right before you pay. If anything changed, we show you the new total and you decide whether to continue." },
  { q: "Can I cancel my booking?", a: "The cancellation policy is shown before you book. Where the hotel or provider allows it, you can request a cancellation from My Trips and any refund goes back to your original payment method under that policy." },
  { q: "How can I pay?", a: "Pay securely online by card, UPI, net banking or the other methods our payment partner supports. Card details are handled by the payment gateway and never stored on BooyahGo. Your booking is confirmed with the hotel or provider as soon as payment is verified." },
  { q: "Can you plan the whole trip for me?", a: "Yes. Our AI Trip Planner builds a day-by-day itinerary from real hotels and experiences you can book, and you can edit it, share it or turn it into a booking. For bigger trips, request a quote and our team sends Economy, Standard and Premium options." },
  { q: "Which currencies can I use?", a: "Switch the display currency at the top of any page while you search. The amount you are charged in depends on the currencies our payment partner supports, and is shown clearly at checkout." },
  { q: "How do e-tickets work for experiences?", a: "After booking you get an e-ticket with a QR code by email and in My Trips, and it is available offline in the BooyahGo app. Show it at the meeting point." },
  { q: "How do I reach support?", a: "Tap the chat button on any page or in the app. Our AI assistant answers right away and hands you to a member of our support team whenever you need a person, with your conversation and booking details attached." },
];

export default function Home() {
  const spotlightHotel = getHotel("ocean-drive-palms-miami")!;
  const spotlightActivity = getActivity("south-beach-sunset-catamaran")!;

  return (
    <>
      {/* ================= HERO — postcards from Miami ================= */}
      <HeroPostcards />

      {/* ================= MARQUEE ================= */}
      <div className="relative overflow-hidden bg-sea-100 py-5">
        <div data-marquee className="flex w-max gap-10 whitespace-nowrap">
          {[...marqueeCities, ...marqueeCities].map((c, n) => (
            <span key={n} className="flex items-center gap-10 font-display text-3xl italic text-ink">
              {c} <span className="not-italic text-sun-500">☀</span>
            </span>
          ))}
        </div>
      </div>

      {/* ================= BEACH VIBES ================= */}
      <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <Kicker>Browse by vibe</Kicker>
            <h2 className="mt-4 text-5xl sm:text-6xl">What&apos;s your <em className="font-normal text-brand-600">beach mood?</em></h2>
          </div>
          <p className="max-w-sm text-muted">From sunrise yoga to rooftop cocktails — start with how you want your trip to feel.</p>
        </div>
        <VibeTiles />
      </section>

      {/* ================= FLASH DEALS ================= */}
      <section id="deals" className="mx-auto max-w-7xl scroll-mt-28 px-4 pt-24 sm:px-6">
        <div data-reveal>
          <FlashDeals />
        </div>
      </section>

      {/* ================= EDITORIAL SPOTLIGHT ================= */}
      <section className="mx-auto max-w-7xl px-4 pt-28 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="relative lg:col-span-7">
            <div data-clip data-parallax className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] sm:aspect-[5/4] lg:aspect-[4/5]">
              <Image src={spotlightActivity.images[0]} alt="Sunset over Miami Beach" fill sizes="(max-width: 1024px) 100vw, 58vw" className="object-cover" />
            </div>
            <div data-reveal className="absolute -bottom-8 right-6 w-48 overflow-hidden rounded-3xl border-8 border-canvas sm:w-64">
              <div className="relative aspect-square">
                <Image src={spotlightHotel.images[0]} alt={spotlightHotel.name} fill sizes="256px" className="object-cover" />
              </div>
            </div>
            <span className="absolute left-6 top-6 rounded-full bg-paper px-4 py-2 text-sm font-semibold">Issue No. 12 · December</span>
          </div>

          <div className="flex flex-col justify-center lg:col-span-5">
            <Kicker>Destination of the month</Kicker>
            <h2 className="mt-5 text-5xl leading-[1.02] sm:text-6xl">
              Miami, <em className="font-normal text-brand-600">always in season.</em>
            </h2>
            <p data-reveal className="mt-6 text-lg leading-relaxed text-ink/75">
              While the rest of the country bundles up, South Beach is all 77°F afternoons, glassy turquoise water and pastel Art Deco
              hotels glowing neon after dark on Ocean Drive.
            </p>

            <div data-stagger className="mt-8 space-y-3">
              {[
                { tag: "Where to stay", title: spotlightHotel.name, meta: `${spotlightHotel.neighborhood} · from $${spotlightHotel.price}/night`, href: `/hotels/${spotlightHotel.slug}` },
                { tag: "What to do", title: spotlightActivity.title, meta: `${spotlightActivity.duration} · from $${spotlightActivity.price}`, href: `/activities/${spotlightActivity.slug}` },
              ].map((p) => (
                <Link key={p.href} href={p.href} className="group flex items-center justify-between gap-4 rounded-3xl bg-paper p-5 transition hover:shadow-xl">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-sea-600">{p.tag}</p>
                    <p className="mt-1 font-display text-xl font-semibold">{p.title}</p>
                    <p className="text-sm text-muted">{p.meta}</p>
                  </div>
                  <span className="grid size-11 shrink-0 place-items-center rounded-full border border-line transition group-hover:border-sun-500 group-hover:bg-sun-500 group-hover:text-white">
                    <ArrowRight className="size-5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================= STAYS CAROUSEL ================= */}
      {/* Plain wrapper: GSAP re-parents the pinned section, so React must own the element around it or navigating away crashes (removeChild). */}
      <div>
        <section data-hscroll className="overflow-hidden pt-32 lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:pt-0">
          <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-6 px-4 sm:px-6">
            <div>
              <Kicker>Hotels</Kicker>
              <h2 className="mt-4 text-5xl sm:text-6xl">
                Hotels we&apos;d <em className="font-normal text-brand-600">book ourselves.</em>
              </h2>
            </div>
            <Link href="/hotels" className="flex items-center gap-2 rounded-full border border-ink px-6 py-3 font-semibold hover:bg-ink hover:text-white">
              All hotels <ArrowRight className="size-4" />
            </Link>
          </div>
          <div data-hscroll-track className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto px-4 pb-4 sm:px-6 lg:w-max lg:snap-none lg:overflow-visible xl:px-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
            {hotels.map((h) => (
              <div key={h.slug} className="w-[300px] shrink-0 snap-start sm:w-[340px]">
                <HotelCard hotel={h} />
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* ================= NEIGHBORHOODS ================= */}
      <section className="mx-auto max-w-7xl px-4 pt-32 sm:px-6">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <Kicker>Neighborhood guide</Kicker>
            <h2 className="mt-4 text-5xl sm:text-6xl">Find your corner <em className="font-normal text-brand-600">of Miami.</em></h2>
          </div>
          <p className="max-w-sm text-muted">Five neighborhoods, five completely different trips. Tap through to find yours.</p>
        </div>
        <div data-reveal>
          <NeighborhoodGuide />
        </div>
      </section>

      {/* ================= PERFECT DAY ================= */}
      <section className="mx-auto max-w-6xl px-4 pt-32 sm:px-6">
        <div className="mb-16 text-center">
          <div className="flex justify-center">
            <Kicker>Itinerary idea</Kicker>
          </div>
          <h2 className="mt-4 text-5xl sm:text-6xl">
            A perfect day <em className="font-normal text-brand-600">in Miami.</em>
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-muted">Sunrise to neon — five experiences you can book in one checkout, or let our AI planner build a day around you.</p>
        </div>
        <PerfectDay />
        <div className="mt-16 flex justify-center">
          <Link href="/activities" className="inline-flex items-center gap-2 rounded-full bg-sun-500 px-8 py-4 font-semibold text-white hover:bg-sun-600">
            Book the whole day <ArrowRight className="size-4" />
          </Link>
          <Link href="/itinerary" className="ml-3 inline-flex items-center gap-2 rounded-full border border-ink px-8 py-4 font-semibold hover:bg-ink hover:text-white">
            Plan with AI
          </Link>
        </div>
      </section>

      {/* ================= EXPERIENCES (bento) ================= */}
      <section className="bg-royal relative mt-32 py-28 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div>
              <Kicker light>Experiences</Kicker>
              <h2 className="mt-4 text-5xl text-white sm:text-6xl">
                Do more than <em className="font-normal text-flamingo">just stay.</em>
              </h2>
            </div>
            <Link href="/activities" className="inline-flex items-center gap-2 rounded-full bg-flamingo px-6 py-3 font-semibold text-ink hover:bg-white">
              Explore experiences <ArrowRight className="size-4" />
            </Link>
          </div>
          <ExperiencesBento />
        </div>
      </section>

      {/* ================= WEATHER ================= */}
      <section className="mx-auto max-w-7xl px-4 pt-32 sm:px-6">
        <div data-reveal>
          <WeatherChart />
        </div>
      </section>

      {/* ================= BUDGET PLANNER ================= */}
      <section id="planner" className="mx-auto max-w-7xl scroll-mt-28 px-4 pt-32 sm:px-6">
        <div className="mb-12 max-w-2xl">
          <Kicker>Trip planner</Kicker>
          <h2 className="mt-4 text-5xl sm:text-6xl">
            What&apos;s your <em className="font-normal text-brand-600">number?</em>
          </h2>
          <p className="mt-4 text-lg text-muted">Slide to set a budget. We&apos;ll show weekend getaways — hotel plus an experience — that fit it.</p>
        </div>
        <div data-reveal>
          <BudgetPlanner />
        </div>
      </section>

      {/* ================= REWARDS ================= */}
      <section className="mx-auto max-w-7xl px-4 pt-32 sm:px-6">
        <div className="mb-14 text-center">
          <div className="flex justify-center">
            <Kicker>Smart trip tools</Kicker>
          </div>
          <h2 className="mt-4 text-5xl sm:text-6xl">
            Plan less. <em className="font-normal text-brand-600">Travel more.</em>
          </h2>
        </div>
        <PlanWithAI />
      </section>

      {/* ================= REGIONS ================= */}
      <section id="regions" className="mx-auto max-w-7xl scroll-mt-28 px-4 pt-32 sm:px-6">
        <div className="mb-12">
          <Kicker>Destinations</Kicker>
          <h2 className="mt-4 text-5xl sm:text-6xl">
            Beyond Miami, <em className="font-normal text-brand-600">coast to coast.</em>
          </h2>
        </div>
        <div data-reveal>
          <RegionExplorer />
        </div>
      </section>

      {/* ================= REVIEWS ================= */}
      <section className="pt-32">
        <div className="mx-auto mb-12 max-w-7xl px-4 sm:px-6">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div>
              <Kicker>Traveler reviews</Kicker>
              <h2 className="mt-4 text-5xl sm:text-6xl">96,000+ trips. <em className="font-normal text-brand-600">4.8 stars.</em></h2>
            </div>
          </div>
        </div>
        <ReviewsWall />
      </section>

      {/* ================= FAQ ================= */}
      <section className="mx-auto grid max-w-7xl gap-12 px-4 pt-32 sm:px-6 lg:grid-cols-3">
        <div>
          <Kicker>Good to know</Kicker>
          <h2 className="mt-4 text-5xl">Questions, answered.</h2>
          <p className="mt-4 text-muted">
            Still curious? Open the chat in the corner — our assistant answers instantly and a real person is a tap away.
          </p>
        </div>
        <div data-stagger className="divide-y divide-line border-y border-line lg:col-span-2">
          {faqs.map((f) => (
            <details key={f.q} className="group py-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-2xl">
                {f.q}
                <Plus className="size-6 shrink-0 transition group-open:rotate-45" />
              </summary>
              <p className="mt-3 max-w-2xl text-ink/70">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ================= APP ================= */}
      <section className="mx-auto max-w-7xl px-4 pt-32 sm:px-6">
        <AppDownload />
      </section>

      {/* ================= CLOSING CTA ================= */}
      <section className="mx-auto max-w-7xl px-4 pt-32 sm:px-6">
        <div data-clip className="relative overflow-hidden rounded-[3rem] bg-sunset px-8 py-20 text-center text-white">
          <div className="deco-stripes absolute inset-x-0 bottom-0 h-24 opacity-40" />
          <div className="absolute left-1/2 top-[62%] size-72 -translate-x-1/2 rounded-full bg-sun-400/50 blur-3xl" />
          <div className="relative">
            <h2 className="text-6xl sm:text-8xl">
              Booyah. <em className="font-normal text-sea-100">Let&apos;s go.</em>
            </h2>
            <p className="mx-auto mt-6 max-w-md text-lg text-white/80">Create a free account to save travellers, keep every booking, voucher and quote in one place, and get member prices.</p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <Link href="/signup" className="rounded-full bg-white px-8 py-4 font-semibold text-ink hover:bg-sea-100">Create free account</Link>
              <Link href="/hotels" className="rounded-full border border-white/40 px-8 py-4 font-semibold hover:bg-white/10">
                Browse hotels
              </Link>
            </div>
          </div>
        </div>
      </section>
      <PageMotion />
    </>
  );
}
