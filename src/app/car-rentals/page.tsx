import type { Metadata } from "next";
import { Car } from "lucide-react";
import ComingSoon from "@/components/ComingSoon";

export const metadata: Metadata = { title: "Car Rentals" };

export default function CarRentalsPage() {
  return (
    <ComingSoon
      icon={Car}
      title="Car"
      accent="rentals."
      text="You can't book a car online just yet. Tell us where and when you need one, and we'll include it in your trip quote."
      from="car-rentals"
    />
  );
}
