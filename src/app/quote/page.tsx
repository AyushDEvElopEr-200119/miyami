import type { Metadata } from "next";
import { Suspense } from "react";
import QuoteBuilder from "@/components/QuoteBuilder";

export const metadata: Metadata = { title: "Request a Quote" };

export default function QuotePage() {
  return (
    <Suspense>
      <QuoteBuilder />
    </Suspense>
  );
}
