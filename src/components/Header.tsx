"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BedDouble, ChevronRight, FileText, Heart, LifeBuoy, Menu, Phone, Sparkles, Tag, Ticket, User, X } from "lucide-react";
import { CurrencySwitcher } from "@/components/Currency";

const nav = [
  { href: "/hotels", label: "Hotels", icon: BedDouble },
  { href: "/activities", label: "Experiences", icon: Ticket },
  { href: "/itinerary", label: "AI Planner", icon: Sparkles },
  { href: "/quote", label: "Get a Quote", icon: FileText },
  { href: "/#deals", label: "Deals", icon: Tag, badge: "-15%" },
];

/** The BooyahGo logo (public/brand/booyahgo-logo.png). Use this everywhere the brand appears. */
export function Logo({ className = "h-12 w-auto", priority = false }: { className?: string; priority?: boolean }) {
  return (
    <Image
      src="/brand/booyahgo-logo.png"
      alt="BooyahGo — Making every journey smooth"
      width={1488}
      height={703}
      priority={priority}
      className={className}
    />
  );
}

/** Slim navy strip above the header: member offer + support links. Scrolls away. */
function TopBar() {
  return (
    <div className="bg-brand-900 text-xs text-white/85">
      <div className="mx-auto flex h-9 max-w-7xl items-center justify-center gap-6 px-4 sm:px-6 md:justify-between">
        <p className="flex items-center gap-2">
          <Sparkles className="size-3.5 text-flamingo" />
          <span>
            Members save up to <b className="text-white">15%</b> on hotels
          </span>
          <Link href="/signup" className="flex items-center font-semibold text-flamingo hover:text-white">
            Join free <ChevronRight className="size-3.5" />
          </Link>
        </p>
        <div className="hidden items-center gap-5 md:flex">
          <a href="tel:18002669242" className="flex items-center gap-1.5 hover:text-white">
            <Phone className="size-3.5" /> 1-800-BOOYAHGO
          </a>
          <Link href="#chat" className="flex items-center gap-1.5 hover:text-white">
            <LifeBuoy className="size-3.5" /> Help & chat
          </Link>
          <CurrencySwitcher />
        </div>
      </div>
    </div>
  );
}

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // A slightly stronger shadow once the page moves under the header.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div className="print:hidden">
      <TopBar />
      </div>
      <header
        data-header
        className={`sticky top-0 z-50 bg-white/95 print:hidden backdrop-blur-md transition-shadow duration-300 ${
          scrolled ? "shadow-[0_10px_30px_-12px_rgba(0,36,104,0.35)]" : "shadow-[0_4px_16px_-10px_rgba(0,36,104,0.25)]"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 md:h-20">
          <Link href="/" aria-label="BooyahGo home" className="shrink-0">
            <Logo priority className="h-12 w-auto md:h-16" />
          </Link>

          <nav className="mx-auto hidden items-center gap-1 lg:flex">
            {nav.map(({ href, label, icon: Icon, badge }) => {
              const active = !href.startsWith("/#") && pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-2.5 text-[14px] font-semibold transition xl:px-4 xl:text-[15px] ${
                    active ? "bg-brand-50 text-brand-800 ring-1 ring-brand-200" : "text-ink/80 hover:bg-brand-50 hover:text-brand-800"
                  }`}
                >
                  <Icon className={`size-[18px] transition ${active ? "text-brand-700" : "text-brand-500 group-hover:text-brand-700"}`} />
                  {label}
                  {badge && <span className="rounded-full bg-sun-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">{badge}</span>}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto hidden items-center gap-2 lg:ml-0 md:flex">
            <Link
              href="/account#saved"
              aria-label="Saved trips"
              className="grid size-11 place-items-center rounded-full border border-brand-100 text-brand-800 transition hover:border-brand-300 hover:bg-brand-50"
            >
              <Heart className="size-5" />
            </Link>
            <Link
              href="/account"
              aria-label="My account"
              className="grid size-11 place-items-center rounded-full border border-brand-100 text-brand-800 transition hover:border-brand-300 hover:bg-brand-50"
            >
              <User className="size-5" />
            </Link>
            <Link
              href="/signin"
              className="flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-800 to-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-800/25 transition hover:from-brand-900 hover:to-brand-700"
            >
              Sign in
            </Link>
          </div>

          <button
            className="ml-auto grid size-11 place-items-center rounded-full bg-brand-800 text-white shadow-md shadow-brand-800/30 md:ml-2 lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
        {/* Brand accent line */}
        <div className="h-[3px] bg-gradient-to-r from-brand-800 via-sun-500 to-sun-400" />

        {open && (
          <div className="absolute inset-x-0 top-full border-t border-brand-100 bg-white px-4 pb-5 pt-3 shadow-xl shadow-brand-900/15 lg:hidden">
            <div className="mx-auto max-w-7xl">
              {nav.map(({ href, label, icon: Icon, badge }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-2xl px-3 py-3 font-display text-xl hover:bg-brand-50"
                >
                  <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
                    <Icon className="size-5" />
                  </span>
                  {label}
                  {badge && <span className="rounded-full bg-sun-500 px-2 py-0.5 font-sans text-xs font-bold text-white">{badge}</span>}
                </Link>
              ))}
              <div className="mt-3 flex justify-center">
                <CurrencySwitcher dark={false} />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link href="/account" onClick={() => setOpen(false)} className="rounded-full border border-brand-200 py-3 text-center font-semibold text-brand-800">
                  My account
                </Link>
                <Link href="/signin" onClick={() => setOpen(false)} className="rounded-full bg-gradient-to-r from-brand-800 to-brand-600 py-3 text-center font-semibold text-white">
                  Sign in
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
