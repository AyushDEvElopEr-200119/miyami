import type { Metadata } from "next";
import Link from "next/link";
import AuthShell, { authImages } from "@/components/AuthShell";
import { SignInForm } from "@/components/AuthForms";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <AuthShell
      kicker="Welcome back"
      title="Good to see you"
      accent="again."
      intro={
        <>
          Sign in to see your trips, vouchers, quotes and saved itineraries. No account?{" "}
          <Link href="/signup" className="font-semibold text-sea-700 hover:underline">
            Join free
          </Link>
          .
        </>
      }
      side={{
        image: authImages.signin,
        alt: "Sunset over the ocean at Miami Beach",
        headline: "Your next sunset is already waiting.",
        perks: ["Member prices up to 15% off hotels", "Bookings, vouchers and QR e-tickets in one place", "Saved AI itineraries and quotes"],
      }}
    >
      <SignInForm />
    </AuthShell>
  );
}
