import type { Metadata } from "next";
import CarsBrowser from "@/components/CarsBrowser";
import { GoodToKnow } from "@/components/ListingParts";
import { PageMotion } from "@/components/Motion";

export const metadata: Metadata = { title: "Car Rentals" };

export default function CarRentalsPage() {
  return (
    <>
      <CarsBrowser />
      <GoodToKnow
        items={[
          { title: "What to bring", text: "The driver needs a valid license and a payment card in their own name. Visitors from abroad may also need an International Driving Permit." },
          { title: "Drivers under 25", text: "Younger drivers pay a daily fee. Tick “Driver under 25” in the extras and it's added to every total you see." },
          { title: "What “or similar” means", text: "You're booking a type of car, not an exact model. You'll get the one shown or another with the same size and features." },
        ]}
      />
      <PageMotion />
    </>
  );
}
