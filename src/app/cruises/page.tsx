import type { Metadata } from "next";
import { ActivityCard } from "@/components/Cards";
import CruisesBrowser from "@/components/CruisesBrowser";
import { GoodToKnow } from "@/components/ListingParts";
import { PageMotion } from "@/components/Motion";
import { activities } from "@/lib/data";

export const metadata: Metadata = { title: "Cruises" };

export default function CruisesPage() {
  const dayCruises = activities.filter((a) => /cruise/i.test(a.title));
  return (
    <>
      <CruisesBrowser />
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <h2 className="text-3xl sm:text-4xl">Only have a few hours? Try a day cruise</h2>
        <div data-stagger className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {dayCruises.map((a) => (
            <ActivityCard key={a.slug} activity={a} />
          ))}
        </div>
      </section>
      <GoodToKnow
        items={[
          { title: "Travel documents", text: "Most sailings call at ports outside the US. Check which passport or ID each traveler needs before you book." },
          { title: "Prices per person", text: "Fares are based on two people sharing a cabin. Solo travelers pay two fares, but only one set of port taxes." },
          { title: "Boarding day", text: "Plan to reach the port at least three hours before sail away. If you're flying in, arriving the day before is safer." },
        ]}
      />
      <PageMotion />
    </>
  );
}
