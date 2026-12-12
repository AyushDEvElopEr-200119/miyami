import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock, Heart, MapPin, Star, Zap } from "lucide-react";
import { Activity, Hotel, ratingLabel, usd } from "@/lib/data";

export function RatingBadge({ rating, reviews }: { rating: number; reviews: number }) {
  return (
    <div className="flex items-center gap-2">
      <span className="rounded-full bg-sea-100 px-2.5 py-0.5 text-sm font-bold text-sea-800">{rating.toFixed(1)}</span>
      <span className="text-sm font-semibold">{ratingLabel(rating)}</span>
      <span className="text-sm text-muted">({reviews.toLocaleString("en-US")})</span>
    </div>
  );
}

export function Stars({ count, className = "size-3.5" }: { count: number; className?: string }) {
  return (
    <span className="flex" aria-label={`${count}-star hotel`}>
      {Array.from({ length: count }).map((_, i) => (
        <Star key={i} className={`${className} fill-amber-400 text-amber-400`} />
      ))}
    </span>
  );
}

function SaveButton() {
  return (
    <span className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-paper/90 text-ink backdrop-blur">
      <Heart className="size-4" />
    </span>
  );
}

export function HotelCard({ hotel, layout = "grid" }: { hotel: Hotel; layout?: "grid" | "row" }) {
  const total = hotel.price + hotel.taxesAndFees;
  const discount = hotel.originalPrice ? Math.round((1 - hotel.price / hotel.originalPrice) * 100) : 0;

  if (layout === "row") {
    return (
      <Link
        href={`/hotels/${hotel.slug}`}
        className="group flex flex-col gap-5 rounded-[2rem] bg-paper p-3 transition hover:shadow-2xl hover:shadow-brand-950/10 sm:flex-row"
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] sm:aspect-auto sm:w-80 sm:shrink-0">
          <Image src={hotel.images[0]} alt={hotel.name} fill sizes="(max-width: 640px) 100vw, 320px" className="object-cover transition duration-700 group-hover:scale-105" />
          <SaveButton />
          {discount > 0 && (
            <span className="absolute left-4 top-4 rounded-full bg-sun-500 px-3 py-1 text-xs font-bold text-white">−{discount}% today</span>
          )}
        </div>
        <div className="flex flex-1 flex-col py-2 pr-3">
          <div className="flex items-center justify-between gap-3">
            <Stars count={hotel.stars} />
            <RatingBadge rating={hotel.rating} reviews={hotel.reviews} />
          </div>
          <h3 className="mt-2 font-display text-2xl font-semibold leading-tight group-hover:text-brand-700">{hotel.name}</h3>
          <p className="mt-1 flex items-center gap-1 text-sm text-muted">
            <MapPin className="size-3.5" /> {hotel.neighborhood}, {hotel.city}, {hotel.state} · {hotel.distance}
          </p>
          <p className="mt-3 line-clamp-2 text-sm text-ink/70">{hotel.description}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {hotel.amenities.slice(0, 4).map((a) => (
              <span key={a} className="rounded-full border border-line px-3 py-1 text-xs font-medium">{a}</span>
            ))}
          </div>
          <div className="mt-auto flex items-end justify-between gap-4 pt-5">
            <div className="text-xs font-semibold text-emerald-700">
              {hotel.freeCancellation && <p>✓ Free cancellation</p>}
              {hotel.payLater && <p>✓ Reserve now, pay later</p>}
            </div>
            <div className="text-right">
              <p className="text-sm text-muted">
                {hotel.originalPrice && <span className="mr-2 line-through">{usd(hotel.originalPrice)}</span>}
                <span className="text-2xl font-bold text-ink">{usd(hotel.price)}</span> /night
              </p>
              <p className="text-[11px] text-muted">{usd(total)} total incl. taxes & fees</p>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/hotels/${hotel.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem]">
        <Image src={hotel.images[0]} alt={hotel.name} fill sizes="(max-width: 768px) 100vw, 400px" className="object-cover transition duration-700 group-hover:scale-105" />
        <SaveButton />
        {discount > 0 && (
          <span className="absolute left-4 top-4 rounded-full bg-sun-500 px-3 py-1 text-xs font-bold text-white">−{discount}%</span>
        )}
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-2xl bg-paper/90 px-4 py-3 backdrop-blur">
          <div>
            <p className="text-lg font-bold leading-none">
              {usd(hotel.price)} <span className="text-xs font-medium text-muted">/night</span>
            </p>
            <p className="mt-1 text-[11px] text-muted">{usd(total)} incl. taxes & fees</p>
          </div>
          <span className="grid size-9 place-items-center rounded-full bg-ink text-white transition group-hover:bg-brand-700">
            <ArrowUpRight className="size-4" />
          </span>
        </div>
      </div>
      <div className="mt-4 px-1">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            {hotel.city}, {hotel.state}
          </p>
          <span className="flex items-center gap-1 text-sm font-semibold">
            <Star className="size-3.5 fill-ink" /> {hotel.rating.toFixed(1)}
          </span>
        </div>
        <h3 className="mt-1 font-display text-2xl font-semibold leading-tight group-hover:text-brand-700">{hotel.name}</h3>
        {hotel.freeCancellation && <p className="mt-1 text-xs font-semibold text-emerald-700">✓ Free cancellation</p>}
      </div>
    </Link>
  );
}

export function ActivityCard({ activity, tall = false }: { activity: Activity; tall?: boolean }) {
  return (
    <Link
      href={`/activities/${activity.slug}`}
      className={`group relative block overflow-hidden rounded-[2rem] ${tall ? "aspect-[3/4]" : "aspect-[4/5]"}`}
    >
      <Image src={activity.images[0]} alt={activity.title} fill sizes="(max-width: 768px) 100vw, 400px" className="object-cover transition duration-700 group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" />
      <SaveButton />
      <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
        {activity.bestseller && <span className="rounded-full bg-flamingo px-3 py-1 text-xs font-bold text-ink">Bestseller</span>}
        {activity.skipTheLine && (
          <span className="flex items-center gap-1 rounded-full bg-sun-500 px-3 py-1 text-xs font-bold text-white">
            <Zap className="size-3" /> Skip the line
          </span>
        )}
      </div>
      <div className="absolute inset-x-0 bottom-0 p-5 text-white">
        <p className="text-xs font-semibold uppercase tracking-wider text-white/75">
          {activity.category} · {activity.city}, {activity.state}
        </p>
        <h3 className="mt-1.5 line-clamp-2 font-display text-xl font-semibold leading-snug">{activity.title}</h3>
        <div className="mt-3 flex items-center justify-between border-t border-white/20 pt-3 text-sm">
          <span className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Star className="size-3.5 fill-amber-400 text-amber-400" /> {activity.rating}
            </span>
            <span className="flex items-center gap-1 text-white/80">
              <Clock className="size-3.5" /> {activity.duration}
            </span>
          </span>
          <span>
            from <b className="text-lg">{usd(activity.price)}</b>
          </span>
        </div>
      </div>
    </Link>
  );
}
