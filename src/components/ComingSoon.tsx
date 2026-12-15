import Link from "next/link";
import { ArrowRight, Phone, type LucideIcon } from "lucide-react";
import { PageMotion } from "@/components/Motion";

/** Landing page for a product that can't be booked online yet: sends people to the quote form or the phone line. */
export default function ComingSoon({
  icon: Icon,
  title,
  accent,
  text,
  from,
  children,
}: {
  icon: LucideIcon;
  title: string;
  accent: string;
  text: string;
  /** Passed to /quote so the request starts with the right note. */
  from: "car-rentals" | "cruises";
  children?: React.ReactNode;
}) {
  return (
    <>
      <section className="bg-royal text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <span data-hero-fade className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-semibold">
            <Icon className="size-4 text-flamingo" /> Online booking coming soon
          </span>
          <h1 data-hero-title className="mt-6 text-5xl sm:text-6xl">
            {title} <em className="font-normal text-flamingo">{accent}</em>
          </h1>
          <p data-hero-fade className="mt-5 max-w-xl text-lg text-white/80">{text}</p>
          <div data-hero-fade className="mt-8 flex flex-wrap gap-3">
            <Link href={`/quote?from=${from}`} className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 font-semibold text-brand-800 hover:bg-brand-100">
              Request a quote <ArrowRight className="size-4" />
            </Link>
            <a href="tel:18002669242" className="inline-flex items-center gap-2 rounded-full border border-white/40 px-7 py-3.5 font-semibold hover:bg-white/10">
              <Phone className="size-4" /> 1-800-BOOYAHGO
            </a>
          </div>
        </div>
      </section>
      {children}
      <PageMotion />
    </>
  );
}
