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
      intro="Create an account in under a minute and unlock member prices on hotels and experiences in all 50 states."
      side={{
        image: authImages.signup,
        alt: "Palm trees over a turquoise tropical beach",
        headline: "Members get the good stuff.",
        perks: ["2% back in BooyahBucks on every booking", "Member-only flash deals, every day", "Price drop alerts on saved trips", "24/7 U.S.-based support"],
      }}
    >
      <SignUpForm />
    </AuthShell>
  );
}
