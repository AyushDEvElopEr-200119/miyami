import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { ChevronRight, Clock, MapPin, Users } from "lucide-react";
import { DateChip } from "@/components/DatePicker";
import ActivitiesBrowser from "@/components/ActivitiesBrowser";
import { PageMotion } from "@/components/Motion";
import { activities, img, usd } from "@/lib/data";

export const metadata: Metadata = { title: "Things to Do" };

export default function ActivitiesPage() {
  const from = Math.min(...activities.map((a) => a.price));
  return (
    <>
      <section className="relative -mt-[5.5rem] overflow-hidden bg-sea-900 pb-16 pt-36 text-white">
        <Image src={img("1504681869696-d977211a5f4c", 2000)} alt="" fill priority sizes="100vw" className="object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-r from-sea-900 via-sea-900/70 to-sea-900/20" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-white/70">
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <ChevronRight className="size-3.5" />
            <span className="text-white">Things to do</span>
          </nav>
          <h1 data-hero-title className="mt-3 text-5xl font-semibold sm:text-6xl">
            Things to <em className="font-normal text-flamingo">do.</em>
          </h1>
          <div data-hero-fade className="mt-6 flex flex-wrap gap-2.5 text-sm font-semibold">
            {[
              { icon: MapPin, text: "Miami + all 50 states" },
              { icon: Clock, text: "75 min – full day" },
              { icon: Users, text: "2 adults" },
            ].map(({ icon: Icon, text }, i) => (
              <Fragment key={text}>
                <span className="flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 backdrop-blur">
                  <Icon className="size-4" /> {text}
                </span>
                {i === 0 && <DateChip className="flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 backdrop-blur transition hover:bg-white/20" />}
              </Fragment>
            ))}
            <span className="rounded-full bg-paper px-4 py-2 text-ink">
              {activities.length} experiences from {usd(from)}
            </span>
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <ActivitiesBrowser />
      </div>
      <PageMotion />
    </>
  );
}
