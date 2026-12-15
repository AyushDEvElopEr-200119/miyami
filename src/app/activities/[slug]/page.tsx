import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check, Clock, Globe, Star, Users } from "lucide-react";
import { BookingCard, FaqSearch, OptionCards, PhotoHero, SectionTabs, type OptionItem, type Rate } from "@/components/Detail";
import { ClosingCta, MapCard, PoliciesBlock, ReviewsBlock, SectionHead, StatCards } from "@/components/DetailSections";
import { ActivityCard } from "@/components/Cards";
import { activities, getActivity } from "@/lib/data";
import { PageMotion } from "@/components/Motion";
import { TripText } from "@/components/DatePicker";

// Every slug is prerendered, so blocking navigation is fine here.
export const instant = false;

export function generateStaticParams() {
  return activities.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/activities/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return { title: getActivity(slug)?.title ?? "Experience" };
}

const ADULTS = 2;
const PICKUP = 15;
const label = (r: number) => (r >= 4.85 ? "Exceptional" : r >= 4.7 ? "Excellent" : "Very good");

const reviews = [
  { name: "Emily Carter", from: "Denver, CO", score: 5, date: "Nov 2026", text: "Our guide was hilarious and knew everything. Easily the highlight of our trip, and the photos came out amazing." },
  { name: "Marcus Hill", from: "Charlotte, NC", score: 5, date: "Nov 2026", text: "Super organized from start to finish. Check-in took two minutes with the mobile ticket." },
  { name: "Priya Shah", from: "Seattle, WA", score: 4, date: "Oct 2026", text: "Beautiful views and great value. It was a bit crowded at the start, but once we got going it was perfect." },
  { name: "Tom & Linda G.", from: "Scottsdale, AZ", score: 5, date: "Sep 2026", text: "We booked the morning slot and had calm weather and a small group. Would absolutely do it again." },
];

export default async function ActivityPage({ params }: PageProps<"/activities/[slug]">) {
  const { slug } = await params;
  const a = getActivity(slug);
  if (!a) notFound();

  const withFees = (n: number) => Math.round(n * 1.08);
  const rates: Rate[] = [
    { label: "Standard ticket", perks: ["Meet at the start point", a.freeCancellation ? "Free cancellation" : "Non-refundable"], price: withFees(a.price) },
    { label: "Hotel pickup included", perks: ["Pickup from central hotels", "Skip the drive"], price: withFees(a.price + PICKUP), badge: "Easy" },
  ];
  const sunset = a.slug.includes("sunset");
  const departures: OptionItem[] = [
    { name: sunset ? "Afternoon sail · 3:00 PM" : "Morning departure · 9:00 AM", note: "Calmest conditions and smaller groups.", start: sunset ? "3:00 PM" : "9:00 AM", img: 0 },
    { name: sunset ? "Sunset sail · 5:30 PM" : "Midday departure · 12:30 PM", note: sunset ? "Golden hour on the water. Our most popular slot." : "Perfect if you like to sleep in.", start: sunset ? "5:30 PM" : "12:30 PM", img: 1 },
    { name: sunset ? "Twilight sail · 7:15 PM" : "Afternoon departure · 3:00 PM", note: "Cooler temperatures and the best light for photos.", start: sunset ? "7:15 PM" : "3:00 PM", img: 2 },
  ].map((d) => ({
    name: d.name,
    images: [...a.images.slice(d.img), ...a.images.slice(0, d.img)],
    specs: [
      { icon: "clock" as const, label: `${d.start} · ${a.duration}` },
      { icon: "users" as const, label: "Up to 12 people" },
      { icon: "ticket" as const, label: "Mobile ticket" },
    ],
    note: d.note,
    rates,
  }));

  const checkoutBase = `/checkout?type=activity&slug=${a.slug}`;
  const faqs = [
    { q: "How do I get my tickets?", a: "Your mobile ticket appears in the BooyahGo app and your email right after booking. Just show it on your phone." },
    { q: "Where do we meet?", a: `${a.meetingPoint}. Please arrive 15 minutes before your start time.` },
    { q: "Can I cancel or change my booking?", a: a.freeCancellation ? "Yes. Cancel up to 24 hours before the start time for a full refund." : "This experience is non-refundable." },
    { q: "Is it suitable for kids?", a: "Yes, children 5 and up are welcome with an adult. Kids under 5 may not be able to join for safety reasons." },
    { q: "What happens if the weather is bad?", a: "If the operator cancels due to weather, you'll be offered a new date or a full refund." },
    { q: "Is it wheelchair accessible?", a: "Please contact us before booking so we can confirm accessibility with the operator." },
  ];

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "options", label: "Times & tickets" },
    { id: "reviews", label: "Reviews" },
    { id: "policies", label: "Before you go" },
    { id: "faqs", label: "FAQs" },
  ];

  return (
    <>
      <PhotoHero
        images={a.images}
        title={a.title}
        chips={[a.bestseller ? "Bestseller" : a.category, `${a.city}, ${a.state}`, a.duration]}
        rating={a.rating.toFixed(1)}
        ratingText={label(a.rating)}
        reviews={a.reviews}
        back={{ href: "/activities", label: "Back to attractions" }}
      />
      {/* The tabs stay pinned only while this block is on screen. */}
      <div>
      <SectionTabs tabs={tabs} />

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[1fr_370px] [&>*]:min-w-0">
          <div className="space-y-20">
            {/* ===== Overview ===== */}
            <section id="overview" className="scroll-mt-36">
              <StatCards
                stats={[
                  { icon: Star, value: `${a.rating.toFixed(1)} / 5`, label: `${a.reviews.toLocaleString("en-US")} reviews` },
                  { icon: Clock, value: a.duration, label: "Duration" },
                  { icon: Users, value: "12", label: "Max group size" },
                  { icon: Globe, value: "EN · ES", label: "Languages" },
                ]}
              />
              <div className="mt-10">
                <SectionHead kicker="Overview" title="About this experience" />
                <p className="text-lg leading-relaxed text-ink/80">{a.description}</p>
              </div>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-[1.5rem] bg-paper p-6">
                  <h3 className="font-display text-xl font-semibold">Highlights</h3>
                  <ul className="mt-4 space-y-3 text-sm">
                    {a.highlights.map((h) => (
                      <li key={h} className="flex gap-3">
                        <Star className="mt-0.5 size-4 shrink-0 fill-sun-400 text-sun-400" /> {h}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-[1.5rem] bg-paper p-6">
                  <h3 className="font-display text-xl font-semibold">What&apos;s included</h3>
                  <ul className="mt-4 space-y-3 text-sm">
                    {a.includes.map((i) => (
                      <li key={i} className="flex gap-3">
                        <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" /> {i}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="mt-10">
                <h3 className="mb-3 font-display text-2xl font-semibold">Where you&apos;ll meet</h3>
                <MapCard
                  city={a.city}
                  address={`${a.meetingPoint}, ${a.city}, ${a.state}`}
                  nearby={[
                    { place: "Arrive by", dist: "15 min early" },
                    { place: "Parking", dist: "Nearby garages" },
                    { place: "Rideshare", dist: "Drop-off at door" },
                  ]}
                />
              </div>
            </section>

            {/* ===== Times & tickets ===== */}
            <section id="options" className="scroll-mt-36">
              <SectionHead kicker="Times & tickets" title="Pick your time" sub={<TripText kind="day" after={` · ${ADULTS} adults · prices per adult incl. taxes & fees`} />} />
              <OptionCards items={departures} qty={ADULTS} qtyLabel={`${ADULTS} adults`} unit="/ adult" checkoutBase={checkoutBase} cta="Book this time" />
            </section>

            {/* ===== Reviews ===== */}
            <section id="reviews" className="scroll-mt-36">
              <SectionHead kicker="Reviews" title="What travelers say" />
              <ReviewsBlock
                score={a.rating}
                outOf={5}
                label={label(a.rating)}
                count={a.reviews}
                categories={[
                  { name: "Guide", value: Math.min(5, a.rating + 0.1), top: true },
                  { name: "Value", value: a.rating - 0.2 },
                  { name: "Safety", value: Math.min(5, a.rating + 0.05) },
                  { name: "Organization", value: a.rating - 0.1 },
                  { name: "Scenery", value: Math.min(5, a.rating + 0.08) },
                  { name: "Fun factor", value: a.rating },
                ]}
                summary={`Travelers love the guides and say the ${a.duration} flies by. Many recommend the earliest time slot for smaller groups; a few mention it can get busy at the meeting point on weekends.`}
                reviews={reviews}
              />
            </section>

            {/* ===== Before you go ===== */}
            <section id="policies" className="scroll-mt-36">
              <SectionHead kicker="Policies" title="Before you go" />
              <PoliciesBlock
                start={{ label: "Starts", value: <TripText kind="day" />, sub: sunset ? "5:30 PM" : "9:00 AM" }}
                end={{ label: "Duration", value: a.duration, sub: "Ends at the start point" }}
                middle="Mobile ticket"
                cards={[
                  { title: "Meeting instructions", text: `${a.meetingPoint}. Look for the BooyahGo sign and check in 15 minutes early.` },
                  { title: "What to bring", text: "Photo ID, sunscreen, water and comfortable shoes. Dress for the weather." },
                  { title: "Cancellation", text: a.freeCancellation ? "Free cancellation up to 24 hours before the start time." : "This experience is non-refundable once booked." },
                ]}
              />
            </section>

            {/* ===== FAQs ===== */}
            <section id="faqs" className="scroll-mt-36">
              <SectionHead kicker="FAQs" title="Questions about this experience" />
              <FaqSearch faqs={faqs} />
            </section>
          </div>

          <aside className="lg:sticky lg:top-40 lg:self-start">
            <BookingCard
              price={withFees(a.price)}
              originalPrice={a.originalPrice ? withFees(a.originalPrice) : undefined}
              unit="/ adult"
              note="Taxes & fees included · instant confirmation"
              dateMode="single"
              extras={[
                { label: "Time", value: sunset ? "5:30 PM" : "9:00 AM" },
                { label: "Travelers", value: `${ADULTS} adults` },
              ]}
              rates={rates}
              qty={ADULTS}
              qtyLabel={`${ADULTS} adults total`}
              checkoutBase={checkoutBase}
              defaultItem={sunset ? "Sunset sail · 5:30 PM" : "Morning departure · 9:00 AM"}
              perks={[a.freeCancellation ? "Free cancellation up to 24 hrs" : "Cancellation policy shown before you pay", "Availability rechecked before payment", "E-ticket with QR code"]}
            />
          </aside>
        </div>

        <section className="mt-24">
          <SectionHead kicker="More to do" title="You might also like" />
          <div data-stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {activities
              .filter((x) => x.slug !== a.slug)
              .slice(0, 4)
              .map((x) => (
                <ActivityCard key={x.slug} activity={x} />
              ))}
          </div>
        </section>
      </div>
      </div>
      <ClosingCta title="Ready for your next adventure?" href="/activities" cta="Explore attractions" />
      <PageMotion />
    </>
  );
}
