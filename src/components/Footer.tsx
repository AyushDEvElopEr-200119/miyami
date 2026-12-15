import Link from "next/link";
import { Phone } from "lucide-react";
import { Logo } from "@/components/Header";

const cols = [
  { title: "Explore", links: [["Hotels", "/hotels"], ["Resorts", "/resorts"], ["Attractions", "/activities"], ["Car Rentals", "/car-rentals"], ["Cruises", "/cruises"], ["Deals", "/#deals"], ["AI Trip Planner", "/itinerary"], ["Request a Quote", "/quote"], ["Destinations", "/#regions"]] },
  { title: "Support", links: [["Help Center", "#"], ["My Trips", "/account"], ["Cancellations & Refunds", "#"], ["Payments", "#"], ["Accessibility", "#"]] },
  { title: "Company", links: [["About BooyahGo", "#"], ["Careers", "#"], ["Press", "#"], ["Get the App", "#"]] },
];

export default function Footer() {
  return (
    <footer className="mt-24 print:hidden bg-gradient-to-b from-brand-800 to-brand-950 text-white/80">
      <div className="bg-sunset h-1.5" />
      <div data-stagger className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-5">
        <div className="md:col-span-2">
          <Link href="/" aria-label="BooyahGo home" className="inline-block rounded-3xl bg-paper px-6 py-4 shadow-lg shadow-black/20">
            <Logo className="h-20 w-auto" />
          </Link>
          <p className="mt-5 max-w-xs text-sm">Hotels, tours and experiences in one place, with prices rechecked before you pay and AI tools to plan the whole trip.</p>
          <a href="tel:18002669242" className="mt-6 inline-flex items-center gap-2 font-semibold text-white">
            <Phone className="size-4" /> 1-800-BOOYAHGO
          </a>
          <p className="mt-1 text-xs text-brand-200">Live chat and AI assistant, 24/7</p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">{c.title}</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {c.links.map(([l, href]) => (
                <li key={l}>
                  <Link href={href} className="hover:text-white">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-brand-200 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© 2026 BooyahGo, LLC. All rights reserved.</p>
          <div className="flex flex-wrap gap-5">
            <Link href="#">Terms of Use</Link>
            <Link href="#">Privacy Policy</Link>
            <Link href="#">Your Privacy Choices</Link>
            <Link href="#">Do Not Sell or Share My Personal Information</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
