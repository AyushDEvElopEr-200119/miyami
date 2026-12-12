import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Bath,
  Car,
  Check,
  Clock,
  Coffee,
  Dog,
  Dumbbell,
  MapPin,
  Sparkles,
  Star,
  Utensils,
  Waves,
  Wifi,
  Wine,
} from "lucide-react";
import { BookingCard, FaqSearch, OptionCards, PhotoHero, SectionTabs, type OptionItem, type Rate } from "@/components/Detail";
import { ClosingCta, MapCard, PoliciesBlock, ReviewsBlock, SectionHead, StatCards } from "@/components/DetailSections";
import { HotelCard } from "@/components/Cards";
import { getHotel, hotels, img, ratingLabel, ROOM_PHOTOS } from "@/lib/data";
import { PageMotion } from "@/components/Motion";

// Every slug is prerendered, so blocking navigation is fine here.
export const instant = false;

export function generateStaticParams() {
  return hotels.map((h) => ({ slug: h.slug }));
}

export async function generateMetadata({ params }: PageProps<"/hotels/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return { title: getHotel(slug)?.name ?? "Hotel" };
}

const NIGHTS = 2;
const BREAKFAST = 28; // per night, for 2

const amenityIcon = (a: string) => {
  const s = a.toLowerCase();
  if (s.includes("wi-fi")) return Wifi;
  if (s.includes("pet")) return Dog;
  if (s.includes("pool") || s.includes("beach")) return Waves;
  if (s.includes("spa")) return Bath;
  if (s.includes("gym") || s.includes("fitness")) return Dumbbell;
  if (s.includes("restaurant") || s.includes("dining")) return Utensils;
  if (s.includes("bar") || s.includes("rooftop")) return Wine;
  if (s.includes("breakfast") || s.includes("coffee")) return Coffee;
  if (s.includes("parking") || s.includes("valet")) return Car;
  return Check;
};

const reviews = [
  { name: "Jessica Moore", from: "Austin, TX", score: 10, date: "Nov 2026", text: "Spotless room, super friendly front desk, and the location could not be better. We walked everywhere and will be back!" },
  { name: "Mike Reynolds", from: "Columbus, OH", score: 9, date: "Oct 2026", text: "Great value for the area. Beds were comfy and checkout was a breeze. Parking was a little pricey, but that's the city." },
  { name: "Carlos Torres", from: "Phoenix, AZ", score: 9, date: "Oct 2026", text: "Booked last minute through BooyahGo and got an upgrade. The staff went above and beyond for our anniversary." },
  { name: "Aisha Brooks", from: "Atlanta, GA", score: 8, date: "Sep 2026", text: "Beautiful pool and a great breakfast. Elevators were slow at peak times, but the team kept things moving." },
];

export default async function HotelPage({ params }: PageProps<"/hotels/[slug]">) {
  const { slug } = await params;
  const hotel = getHotel(slug);
  if (!hotel) notFound();

  const perNight = (base: number) => base + hotel.taxesAndFees;
  const rates = (base: number): Rate[] => [
    { label: "Room only", perks: [hotel.payLater ? "Pay at the property" : "Pay now", "Non-refundable"], price: perNight(base) },
    { label: "Breakfast included", perks: ["Breakfast for 2", hotel.freeCancellation ? "Free cancellation" : "Non-refundable"], price: perNight(base) + BREAKFAST, badge: "Popular" },
    ...(hotel.freeCancellation ? [{ label: "Flexible · free cancellation", perks: ["Cancel free up to 48 hrs before", "Pay later"], price: perNight(Math.round(base * 1.08)) }] : []),
  ];

  const rooms: OptionItem[] = [
    {
      name: "Standard King Room",
      images: [img(ROOM_PHOTOS[0], 800), img(ROOM_PHOTOS[1], 800)],
      specs: [{ icon: "bed", label: "1 King bed" }, { icon: "users", label: "Sleeps 2" }, { icon: "size", label: "320 sq ft" }],
      note: "City or courtyard view · rain shower · 55-inch smart TV",
      rates: rates(hotel.price),
    },
    {
      name: "Double Queen Room",
      images: [img(ROOM_PHOTOS[1], 800), img(ROOM_PHOTOS[2], 800)],
      specs: [{ icon: "bed", label: "2 Queen beds" }, { icon: "users", label: "Sleeps 4" }, { icon: "size", label: "380 sq ft" }],
      note: "Great for families · mini fridge · work desk",
      rates: rates(Math.round(hotel.price * 1.18)),
    },
    {
      name: "Junior Suite",
      images: [img(ROOM_PHOTOS[2], 800), img(ROOM_PHOTOS[0], 800)],
      specs: [{ icon: "bed", label: "King + sofa bed" }, { icon: "users", label: "Sleeps 4" }, { icon: "size", label: "520 sq ft" }],
      note: "Separate living area · soaking tub · best views in the house",
      rates: rates(Math.round(hotel.price * 1.55)),
    },
  ];

  const checkoutBase = `/checkout?type=hotel&slug=${hotel.slug}`;

  const faqs = [
    { q: `Is parking available at ${hotel.name}?`, a: "Yes. Self-parking and valet are available on site for a daily fee. Rates are shown at check-in." },
    { q: "Is breakfast offered at the hotel?", a: `Choose the "Breakfast included" rate to add a daily breakfast for 2 for ${"$" + BREAKFAST} per night.` },
    { q: "What are the check-in and check-out times?", a: "Check-in starts at 3:00 PM and check-out is by 11:00 AM. Early check-in depends on availability." },
    { q: "Does the hotel allow pets?", a: hotel.amenities.some((a) => a.toLowerCase().includes("pet")) ? "Yes, dogs up to 50 lbs are welcome for a one-time cleaning fee." : "Only service animals are allowed at this property." },
    { q: "Is there a resort fee?", a: "No surprises: every price on BooyahGo already includes taxes and mandatory fees." },
    { q: "Can I cancel my booking?", a: hotel.freeCancellation ? "Yes. Pick the flexible rate to cancel for free up to 48 hours before check-in." : "This property's rates are non-refundable." },
  ];

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "rooms", label: "Rooms" },
    { id: "reviews", label: "Reviews" },
    { id: "policies", label: "Policies" },
    { id: "faqs", label: "FAQs" },
  ];

  return (
    <>
      <PhotoHero
        images={[...hotel.images, ...ROOM_PHOTOS.map((id) => img(id, 1600))]}
        title={hotel.name}
        chips={[`${"★".repeat(hotel.stars)} ${hotel.stars}-star hotel`, `${hotel.neighborhood}, ${hotel.city}`]}
        rating={hotel.rating.toFixed(1)}
        ratingText={ratingLabel(hotel.rating)}
        reviews={hotel.reviews}
        back={{ href: "/hotels", label: "Back to stays" }}
      />
      <SectionTabs tabs={tabs} />

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[1fr_370px] [&>*]:min-w-0">
          <div className="space-y-20">
            {/* ===== Overview ===== */}
            <section id="overview" className="scroll-mt-36">
              <StatCards
                stats={[
                  { icon: Star, value: hotel.rating.toFixed(1), label: `${ratingLabel(hotel.rating)} · ${hotel.reviews.toLocaleString("en-US")} reviews` },
                  { icon: MapPin, value: hotel.distance.split(" from ")[0], label: hotel.distance.includes(" from ") ? "from " + hotel.distance.split(" from ")[1] : "to the action" },
                  { icon: Clock, value: "3:00 PM", label: "Check-in from" },
                  { icon: Sparkles, value: String(hotel.amenities.length), label: "Amenities" },
                ]}
              />
              <div className="mt-10">
                <SectionHead kicker="Overview" title="About this stay" />
                <p className="text-lg leading-relaxed text-ink/80">{hotel.description}</p>
              </div>
              <ul data-stagger className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {hotel.amenities.map((a) => {
                  const Icon = amenityIcon(a);
                  return (
                    <li key={a} className="flex items-center gap-3 rounded-2xl bg-paper px-4 py-3 text-sm font-medium">
                      <span className="grid size-8 place-items-center rounded-full bg-sea-100 text-sea-700">
                        <Icon className="size-4" />
                      </span>
                      {a}
                    </li>
                  );
                })}
              </ul>
              <div className="mt-10">
                <h3 className="mb-3 font-display text-2xl font-semibold">Where you&apos;ll be</h3>
                <MapCard
                  city={hotel.city}
                  address={`${hotel.neighborhood}, ${hotel.city}, ${hotel.state}`}
                  nearby={[
                    { place: "City center", dist: hotel.distance.split(" from")[0] },
                    { place: "Nearest beach or park", dist: "0.4 mi" },
                    { place: "Airport", dist: "11 mi" },
                  ]}
                />
              </div>
            </section>

            {/* ===== Rooms ===== */}
            <section id="rooms" className="scroll-mt-36">
              <SectionHead
                kicker="Rooms"
                title="Pick your room"
                sub={`Fri, Dec 18 – Sun, Dec 20 · ${NIGHTS} nights · 2 adults · prices per night incl. taxes & fees`}
              />
              <OptionCards items={rooms} qty={NIGHTS} qtyLabel={`${NIGHTS} nights`} unit="/ night" checkoutBase={checkoutBase} cta="Reserve this room" />
            </section>

            {/* ===== Reviews ===== */}
            <section id="reviews" className="scroll-mt-36">
              <SectionHead kicker="Reviews" title="What guests say" />
              <ReviewsBlock
                score={hotel.rating}
                outOf={10}
                label={ratingLabel(hotel.rating)}
                count={hotel.reviews}
                categories={[
                  { name: "Cleanliness", value: Math.min(10, hotel.rating + 0.2) },
                  { name: "Location", value: Math.min(10, hotel.rating + 0.4), top: true },
                  { name: "Service", value: hotel.rating - 0.1 },
                  { name: "Rooms", value: hotel.rating - 0.2 },
                  { name: "Value", value: hotel.rating - 0.3 },
                  { name: "Dining", value: hotel.rating - 0.1 },
                ]}
                summary={`Guests most often praise the location and the friendly staff, and many mention how easy it is to explore ${hotel.city} from here. A few noted that parking costs extra and elevators can be busy at peak times.`}
                reviews={reviews}
              />
            </section>

            {/* ===== Policies ===== */}
            <section id="policies" className="scroll-mt-36">
              <SectionHead kicker="Policies" title="Before you go" />
              <PoliciesBlock
                start={{ label: "Check-in", value: "Fri, Dec 18", sub: "From 3:00 PM" }}
                end={{ label: "Check-out", value: "Sun, Dec 20", sub: "Before 11:00 AM" }}
                middle={`${NIGHTS} nights`}
                cards={[
                  { title: "Check-in instructions", text: "Bring a government-issued photo ID and a credit card for incidentals. Minimum check-in age is 21." },
                  { title: "Good to know", text: "Smoke-free property. Quiet hours 10 PM – 7 AM. Cribs available on request." },
                  { title: "Optional extras", text: "Parking, early check-in and late checkout are available for a fee, paid at the hotel." },
                ]}
              />
            </section>

            {/* ===== FAQs ===== */}
            <section id="faqs" className="scroll-mt-36">
              <SectionHead kicker="FAQs" title={`Questions about ${hotel.name}`} />
              <FaqSearch faqs={faqs} />
            </section>
          </div>

          {/* ===== Booking card ===== */}
          <aside className="lg:sticky lg:top-36 lg:transition-[top] lg:duration-500 lg:ease-[cubic-bezier(0.215,0.61,0.355,1)] lg:[[data-header-hidden=true]_&]:top-20 lg:self-start">
            <BookingCard
              price={perNight(hotel.price)}
              originalPrice={hotel.originalPrice ? perNight(hotel.originalPrice) : undefined}
              unit="/ night"
              fields={[
                { label: "Check-in", value: "Fri, Dec 18" },
                { label: "Check-out", value: "Sun, Dec 20" },
                { label: "Guests", value: "2 adults · 1 room" },
              ]}
              rates={rates(hotel.price)}
              qty={NIGHTS}
              qtyLabel={`${NIGHTS} nights total`}
              checkoutBase={checkoutBase}
              defaultItem="Standard King Room"
              perks={[hotel.freeCancellation ? "Free cancellation available" : "Best price guarantee", hotel.payLater ? "Reserve now, pay later" : "Instant confirmation", "You won't be charged yet"]}
            />
          </aside>
        </div>

        <section className="mt-24">
          <SectionHead kicker="More stays" title="You might also like" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {hotels
              .filter((h) => h.slug !== hotel.slug)
              .slice(0, 3)
              .map((h) => (
                <HotelCard key={h.slug} hotel={h} />
              ))}
          </div>
        </section>
      </div>
      <ClosingCta title="Ready to find your perfect stay?" href="/hotels" cta="Start searching" />
      <PageMotion />
    </>
  );
}
