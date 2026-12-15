import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock, FileText, MapPin, MessageCircle, Smartphone, Sparkles, Star, Sun } from "lucide-react";
import { activities, getActivity, img, usd } from "@/lib/data";

export function Kicker({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p className={`flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] ${light ? "text-white/70" : "text-muted"}`}>
      <span className={`h-px w-8 ${light ? "bg-white/50" : "bg-ink/30"}`} />
      {children}
    </p>
  );
}

/* ---------------- Beach-vibe category tiles (arch motif) ---------------- */

const vibes = [
  { label: "Beachfront", count: 214, image: img("1540541338287-41700207dee6", 500), tint: "bg-sea-100" },
  { label: "Pool & Spa", count: 168, image: img("1571896349842-33c89424de2d", 500), tint: "bg-flamingo-100" },
  { label: "Nightlife", count: 97, image: img("1514362545857-3bc16c4c7d1b", 500), tint: "bg-sun-100" },
  { label: "Water sports", count: 74, image: img("1544551763-8dd44758c2dd", 500), tint: "bg-mint" },
  { label: "Foodie", count: 131, image: img("1504674900247-0877df9cc836", 500), tint: "bg-flamingo-100" },
  { label: "Wellness", count: 58, image: img("1506126613408-eca07ce68773", 500), tint: "bg-sea-100" },
];

export function VibeTiles() {
  return (
    <div data-stagger className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      {vibes.map((v) => (
        <Link key={v.label} href="/hotels" className={`group rounded-[2rem] ${v.tint} p-3 pb-5 text-center transition hover:-translate-y-1.5 hover:shadow-xl`}>
          <div className="relative mx-auto aspect-[3/4] overflow-hidden rounded-t-full rounded-b-2xl">
            <Image src={v.image} alt="" fill sizes="(max-width: 640px) 50vw, 16vw" className="object-cover transition duration-700 group-hover:scale-110" />
          </div>
          <p className="mt-4 font-display text-xl font-semibold">{v.label}</p>
          <p className="text-xs font-semibold text-muted">{v.count} places</p>
        </Link>
      ))}
    </div>
  );
}

/* ---------------- Experiences bento ---------------- */

export function ExperiencesBento() {
  const pick = ["south-beach-sunset-catamaran", "molokini-snorkel-maui", "grand-canyon-helicopter-tour", "napa-valley-wine-tour", "statue-of-liberty-ellis-island", "sedona-red-rock-jeep-tour"]
    .map((s) => getActivity(s))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));
  const spans = ["md:col-span-2 md:row-span-2", "md:col-span-2", "", "", "md:col-span-2", "md:col-span-2"];

  return (
    <div data-stagger className="grid auto-rows-[220px] gap-4 md:grid-cols-4">
      {pick.map((a, n) => (
        <Link key={a.slug} href={`/activities/${a.slug}`} className={`group relative overflow-hidden rounded-[2rem] ${spans[n]}`}>
          <Image src={a.images[0]} alt={a.title} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover transition duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-sea-900/90 via-sea-900/20 to-transparent" />
          {a.bestseller && <span className="absolute left-4 top-4 rounded-full bg-flamingo px-3 py-1 text-xs font-bold text-ink">Bestseller</span>}
          <span className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-paper/90 text-ink opacity-0 transition group-hover:opacity-100">
            <ArrowUpRight className="size-5" />
          </span>
          <div className="absolute inset-x-0 bottom-0 p-5 text-white">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/75">
              {a.city}, {a.state} · {a.duration}
            </p>
            <p className={`mt-1 font-display font-semibold leading-snug ${n === 0 ? "text-3xl sm:text-4xl" : "text-xl"}`}>{a.title}</p>
            <p className="mt-2 flex items-center gap-3 text-sm">
              <span className="flex items-center gap-1">
                <Star className="size-3.5 fill-amber-400 text-amber-400" /> {a.rating}
              </span>
              <span>
                from <b>{usd(a.price)}</b>
              </span>
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

/* ---------------- A perfect day in Miami (scroll-drawn timeline) ---------------- */

const day = [
  { time: "7:00 AM", title: "Sunrise yoga on the sand", text: "Salute the sun on South Beach before the crowds arrive.", image: img("1506126613408-eca07ce68773", 700), price: 25 },
  { time: "10:00 AM", title: "Snorkel the reef", text: "Glassy water, tropical fish and maybe a sea turtle or two.", image: img("1544551763-8dd44758c2dd", 700), price: 69 },
  { time: "1:00 PM", title: "Little Havana food tour", text: "Cuban sandwiches, croquetas and the strongest cafecito of your life.", image: img("1500759285222-a95626b934cb", 700), price: 59 },
  { time: "5:30 PM", title: "Sunset catamaran", text: "Sail Biscayne Bay as the skyline turns pink and gold.", image: img("1473116763249-2faaef81ccda", 700), price: getActivity("south-beach-sunset-catamaran")?.price ?? 79 },
  { time: "9:00 PM", title: "Dinner on Ocean Drive", text: "Neon, live music and a mojito under the palms.", image: img("1533106497176-45ae19e68ba2", 700), price: 0 },
];

export function PerfectDay() {
  return (
    <div className="relative">
      {/* track + scroll-drawn fill */}
      <div className="absolute bottom-4 left-[19px] top-4 w-0.5 bg-line md:left-1/2 md:-translate-x-1/2" />
      <div data-draw className="absolute bottom-4 left-[19px] top-4 w-0.5 origin-top bg-gradient-to-b from-sun-400 via-flamingo to-sea-500 md:left-1/2 md:-translate-x-1/2" />

      <ol className="space-y-14">
        {day.map((d, n) => {
          const right = n % 2 === 1;
          return (
            <li key={d.time} className="relative grid items-center gap-6 pl-14 md:grid-cols-2 md:gap-16 md:pl-0">
              <span className="absolute left-0 top-2 grid size-10 place-items-center rounded-full border-4 border-canvas bg-sun-500 text-white md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2">
                <Sun className="size-4" />
              </span>
              <div data-reveal className={`${right ? "md:order-2" : "md:text-right"}`}>
                <p className="font-display text-2xl italic text-sea-600">{d.time}</p>
                <p className="mt-1 font-display text-3xl font-semibold">{d.title}</p>
                <p className="mt-2 text-ink/70">{d.text}</p>
                <p className="mt-3 text-sm font-semibold">{d.price ? `from ${usd(d.price)}` : "Book a table"}</p>
              </div>
              <div data-reveal className={`relative aspect-[16/10] overflow-hidden rounded-[2rem] ${right ? "md:order-1" : ""}`}>
                <Image src={d.image} alt={d.title} fill sizes="(max-width: 768px) 100vw, 40vw" className="object-cover" />
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ---------------- Best time to visit (weather bars) ---------------- */

const months = [
  { m: "Jan", t: 76 }, { m: "Feb", t: 78 }, { m: "Mar", t: 80 }, { m: "Apr", t: 83 }, { m: "May", t: 87 }, { m: "Jun", t: 89 },
  { m: "Jul", t: 91 }, { m: "Aug", t: 91 }, { m: "Sep", t: 89 }, { m: "Oct", t: 86 }, { m: "Nov", t: 82 }, { m: "Dec", t: 78 },
];
const dry = new Set(["Dec", "Jan", "Feb", "Mar", "Apr"]);

export function WeatherChart() {
  const min = 60;
  const max = 95;
  return (
    <div className="grid gap-10 rounded-[2.5rem] bg-paper p-6 sm:p-10 [&>*]:min-w-0 lg:grid-cols-[1fr_1.6fr]">
      <div>
        <Kicker>Plan smart</Kicker>
        <h2 className="mt-4 text-4xl sm:text-5xl">
          When to go to <em className="font-normal text-brand-600">Miami.</em>
        </h2>
        <p className="mt-4 text-ink/70">
          December through April is dry season — sunny, low humidity and perfect beach weather. Summer is hot and stormy, with the best hotel deals of the year.
        </p>
        <ul className="mt-6 space-y-2 text-sm">
          <li className="flex items-center gap-2"><span className="size-3 rounded-full bg-brand-700" /> Dry season · best weather</li>
          <li className="flex items-center gap-2"><span className="size-3 rounded-full bg-flamingo" /> Hurricane season (Jun 1 – Nov 30) · lowest prices</li>
        </ul>
        <p className="mt-6 rounded-2xl bg-sea-100 p-4 text-sm font-semibold text-sea-800">
          ☀ Right now: 79°F, water 76°F. It&apos;s peak season — book early.
        </p>
      </div>
      <div className="flex flex-col justify-end">
        <div data-bars className="flex h-64 items-end gap-2 sm:gap-3" role="img" aria-label="Average high temperature in Miami by month, from 76°F in January to 91°F in July and August">
          {months.map((x) => (
            <div key={x.m} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
              <span className="text-[10px] font-semibold tabular-nums text-muted sm:text-xs">{x.t}°</span>
              <div
                className={`w-full origin-bottom rounded-t-xl ${dry.has(x.m) ? "bg-brand-700" : "bg-flamingo"} ${x.m === "Dec" ? "ring-4 ring-sun-400/60" : ""}`}
                style={{ height: `${((x.t - min) / (max - min)) * 100}%` }}
              />
            </div>
          ))}
        </div>
        <div className="mt-2 flex gap-2 sm:gap-3">
          {months.map((x) => (
            <span key={x.m} className={`min-w-0 flex-1 text-center text-[10px] font-semibold sm:text-xs ${x.m === "Dec" ? "text-sun-600" : "text-muted"}`}>
              {x.m}
            </span>
          ))}
        </div>
        <p className="mt-3 text-right text-xs text-muted">Average daily high, °F</p>
      </div>
    </div>
  );
}

/* ---------------- Smart trip tools (AI planner, quotes, support) ---------------- */

const aiTools = [
  {
    icon: Sparkles,
    name: "AI Trip Planner",
    blurb: "Tell us where, when, who's coming and what you love. Get a day-by-day plan built from real hotels and experiences you can book.",
    points: ["Family, couple, solo or group plans", "Edit, reorder or regenerate any day", "Share a link or download a PDF"],
    cta: "Plan my trip",
    href: "/itinerary",
    featured: true,
  },
  {
    icon: FileText,
    name: "Request a Quote",
    blurb: "Planning something bigger? Send your requirements and our team returns priced Economy, Standard and Premium options.",
    points: ["Prices from live, verified rates", "Branded PDF quotation", "Accept online and pay securely"],
    cta: "Get a quote",
    href: "/quote",
    featured: false,
  },
  {
    icon: MessageCircle,
    name: "Chat & Support",
    blurb: "Our AI assistant answers questions about bookings, vouchers and policies, and hands you to a real person whenever you need one.",
    points: ["Instant answers, any time", "Human handover with full context", "Track your support tickets"],
    cta: "Open chat",
    href: "#chat",
    featured: false,
  },
];

export function PlanWithAI() {
  return (
    <div data-stagger className="grid items-stretch gap-5 lg:grid-cols-3">
      {aiTools.map((t) => {
        const Icon = t.icon;
        return (
          <div
            key={t.name}
            className={`relative flex flex-col rounded-[2rem] p-8 ${t.featured ? "bg-sunset text-white shadow-2xl shadow-flamingo/30 lg:-my-4" : "border border-line bg-paper"}`}
          >
            {t.featured && <span className="absolute right-6 top-6 rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur">New</span>}
            <span className={`grid size-12 place-items-center rounded-2xl ${t.featured ? "bg-white/20" : "bg-sea-100 text-sea-700"}`}>
              <Icon className="size-6" />
            </span>
            <p className="mt-6 font-display text-4xl font-semibold">{t.name}</p>
            <p className={`mt-3 text-sm leading-relaxed ${t.featured ? "text-white/85" : "text-muted"}`}>{t.blurb}</p>
            <ul className="mb-8 mt-6 space-y-2.5 text-sm">
              {t.points.map((p) => (
                <li key={p} className="flex gap-2">
                  <Star className={`mt-0.5 size-4 shrink-0 ${t.featured ? "" : "text-sea-600"}`} /> {p}
                </li>
              ))}
            </ul>
            <Link
              href={t.href}
              className={`mt-auto flex items-center justify-center gap-2 rounded-full py-3 font-semibold ${t.featured ? "bg-white text-ink hover:bg-sea-100" : "border border-ink hover:bg-ink hover:text-white"}`}
            >
              {t.cta} <ArrowRight className="size-4" />
            </Link>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- Reviews wall (two opposing marquees) ---------------- */

const reviews = [
  { name: "Ashley R.", from: "Charlotte, NC", trip: "Ocean Drive Palms", text: "Booked hotel + sunset cruise together and saved $40. The cruise was the highlight of our anniversary!" },
  { name: "Marcus T.", from: "Atlanta, GA", trip: "Little Havana food tour", text: "Our guide was born on Calle Ocho. I still dream about those croquetas." },
  { name: "Jenna & Tom", from: "Columbus, OH", trip: "Miami Beach getaway", text: "The price was rechecked before we paid, so there were no surprises at check-in." },
  { name: "Priya S.", from: "Austin, TX", trip: "Key Biscayne stay", text: "Cancelled from My Trips when the weather turned and the refund came straight back to my card." },
  { name: "Dave K.", from: "Denver, CO", trip: "Snorkel the reef", text: "Saw two sea turtles! The QR e-ticket worked offline at the dock." },
  { name: "Lauren M.", from: "Boston, MA", trip: "Brickell rooftop hotel", text: "Chatted about a late check-in at 2 AM. The assistant passed me to a real person in a minute." },
  { name: "Carlos V.", from: "San Antonio, TX", trip: "Family spring break", text: "Kids club, pool, beach — the vibe filter found exactly what we needed." },
  { name: "Megan W.", from: "Seattle, WA", trip: "Wynwood weekend", text: "The AI planner put our whole weekend together in a minute, and we booked it all in one go." },
];

function ReviewCard({ r }: { r: (typeof reviews)[number] }) {
  return (
    <figure className="w-[340px] shrink-0 rounded-3xl border border-line bg-paper p-6">
      <div className="flex gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} className="size-4 fill-sun-500 text-sun-500" />
        ))}
      </div>
      <blockquote className="mt-3 whitespace-normal leading-relaxed">“{r.text}”</blockquote>
      <figcaption className="mt-4 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-full bg-sea-100 font-bold text-sea-800">{r.name[0]}</span>
        <span className="text-sm">
          <b>{r.name}</b>
          <span className="block text-muted">
            {r.from} · {r.trip}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

export function ReviewsWall() {
  const a = reviews.slice(0, 4);
  const b = reviews.slice(4);
  return (
    <div className="space-y-5 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
      <div className="overflow-hidden">
        <div data-marquee className="flex w-max gap-5">
          {[...a, ...a, ...a, ...a].map((r, i) => (
            <ReviewCard key={i} r={r} />
          ))}
        </div>
      </div>
      <div className="overflow-hidden">
        <div data-marquee="reverse" className="flex w-max gap-5">
          {[...b, ...b, ...b, ...b].map((r, i) => (
            <ReviewCard key={i} r={r} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- App download with CSS phone ---------------- */

export function AppDownload() {
  const cruise = getActivity("south-beach-sunset-catamaran") ?? activities[0];
  return (
    <div className="bg-royal relative overflow-hidden rounded-[3rem] px-8 pt-14 text-white sm:px-14 lg:pt-0">
      <div className="absolute -right-24 -top-24 size-96 rounded-full border-[48px] border-white/5" />
      <div className="relative grid items-center gap-12 lg:grid-cols-2">
        <div className="lg:py-16">
          <Kicker light>The BooyahGo app</Kicker>
          <h2 className="mt-4 text-5xl text-white">
            Your trip, <em className="font-normal text-flamingo">in your pocket.</em>
          </h2>
          <ul className="mt-8 space-y-4">
            {[
              { icon: Smartphone, t: "Vouchers & QR e-tickets, even offline", d: "Hotel vouchers and experience tickets saved on your phone." },
              { icon: Clock, t: "My Trips & push alerts", d: "Booking confirmations, payment updates, reminders and quote replies." },
              { icon: MessageCircle, t: "AI planner & live chat", d: "Build itineraries and chat with support from the app." },
            ].map(({ icon: Icon, t, d }) => (
              <li key={t} className="flex gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/10">
                  <Icon className="size-5 text-flamingo" />
                </span>
                <span>
                  <b className="block">{t}</b>
                  <span className="text-sm text-white/70">{d}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <span className="rounded-2xl bg-black px-5 py-3 text-sm font-bold">Download on the App Store</span>
            <span className="rounded-2xl bg-black px-5 py-3 text-sm font-bold">Get it on Google Play</span>
          </div>
        </div>

        {/* phone mockup */}
        <div className="flex justify-center lg:justify-end">
          <div data-reveal className="relative -mb-24 w-[290px] rounded-[3rem] border-[10px] border-ink bg-canvas p-3 shadow-2xl">
            <div className="mx-auto mb-3 h-5 w-24 rounded-full bg-ink" />
            <p className="px-2 text-xs font-semibold text-muted">Today · Miami Beach</p>
            <p className="px-2 font-display text-2xl font-semibold text-ink">Your trip</p>
            <div className="mt-3 overflow-hidden rounded-2xl bg-paper text-ink shadow">
              <div className="relative h-28">
                <Image src={cruise.images[0]} alt="" fill sizes="270px" className="object-cover" />
              </div>
              <div className="p-3">
                <p className="text-sm font-bold">{cruise.title}</p>
                <p className="flex items-center gap-1 text-xs text-muted">
                  <MapPin className="size-3" /> Miami Beach Marina · 5:30 PM
                </p>
                <div className="mt-3 rounded-xl bg-ink py-2 text-center text-xs font-bold text-white">Show QR e-ticket</div>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-3 rounded-2xl bg-paper p-3 text-ink shadow">
              <span className="grid size-10 place-items-center rounded-xl bg-sea-100 text-sea-700">🏨</span>
              <span className="text-xs">
                <b className="block text-sm">Ocean Drive Palms</b>
                Check-in from 3:00 PM
              </span>
            </div>
            <div className="mt-3 rounded-2xl bg-sunset p-3 text-xs font-semibold text-white">☀ 79°F · Perfect beach day</div>
            <div className="h-24" />
          </div>
        </div>
      </div>
    </div>
  );
}
