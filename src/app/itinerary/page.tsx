import type { Metadata } from "next";
import { Suspense } from "react";
import ItineraryBuilder from "@/components/ItineraryBuilder";

export const metadata: Metadata = { title: "AI Trip Planner" };

export default function ItineraryPage() {
  return (
    <Suspense>
      <ItineraryBuilder />
    </Suspense>
  );
}
