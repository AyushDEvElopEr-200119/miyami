import type { Metadata } from "next";
import { Ship } from "lucide-react";
import { ActivityCard } from "@/components/Cards";
import ComingSoon from "@/components/ComingSoon";
import { activities } from "@/lib/data";

export const metadata: Metadata = { title: "Cruises" };

export default function CruisesPage() {
  const dayCruises = activities.filter((a) => /cruise/i.test(a.title));
  return (
    <ComingSoon
      icon={Ship}
      title="Set sail on a"
      accent="cruise."
      text="Multi-day cruises can't be booked online just yet. Tell us where and when you'd like to sail, and we'll include it in your trip quote."
      from="cruises"
    >
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <h2 className="text-3xl sm:text-4xl">Day cruises you can book now</h2>
        <div data-stagger className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {dayCruises.map((a) => (
            <ActivityCard key={a.slug} activity={a} />
          ))}
        </div>
      </section>
    </ComingSoon>
  );
}
