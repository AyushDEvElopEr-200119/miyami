import type { Metadata } from "next";
import AuthShell, { authImages } from "@/components/AuthShell";
import { SignUpForm } from "@/components/AuthForms";

export const metadata: Metadata = { title: "Create an account" };

export default function SignUpPage() {
  return (
    <AuthShell
      kicker="Join BooyahGo · it's free"
      title="Travel more,"
      accent="pay less."
      intro="Create an account in under a minute and unlock member prices on hotels and experiences, plus AI trip planning."
      side={{
        image: authImages.signup,
        alt: "Palm trees over a turquoise tropical beach",
        headline: "Members get the good stuff.",
        perks: ["Member-only prices and deals", "Save traveller details for faster checkout", "AI itineraries you can edit, share and book", "Live chat and AI support, 24/7"],
      }}
    >
      <SignUpForm />
    </AuthShell>
  );
}
