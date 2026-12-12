"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Heart, Menu, User, X } from "lucide-react";

const nav = [
  { href: "/hotels", label: "Stays" },
  { href: "/activities", label: "Experiences" },
  { href: "/#regions", label: "Destinations" },
  { href: "/#deals", label: "Deals" },
];

/** The BooyahGo logo (public/brand/logo.png). Use this everywhere the brand appears. */
export function Logo({ className = "h-12 w-auto", priority = false }: { className?: string; priority?: boolean }) {
  return (
    <Image
      src="/brand/logo.png"
      alt="BooyahGo — Making every journey smooth"
      width={1262}
      height={691}
      priority={priority}
      className={className}
    />
  );
}

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header data-header className="sticky top-0 z-50 px-3 pt-3 sm:px-5">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 rounded-full border border-white/60 bg-paper/90 pl-4 pr-2 shadow-lg shadow-brand-950/10 backdrop-blur-md">
        <Link href="/" aria-label="BooyahGo home" className="shrink-0">
          <Logo priority className="h-12 w-auto sm:h-[52px]" />
        </Link>

        <nav className="mx-auto hidden items-center gap-1 md:flex">
          {nav.map(({ href, label }) => {
            const active = !href.startsWith("/#") && pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  active ? "bg-ink text-white" : "text-ink/75 hover:text-ink"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-1 md:flex">
          <Link href="/account#saved" aria-label="Saved trips" className="grid size-10 place-items-center rounded-full text-ink/75 hover:bg-canvas">
            <Heart className="size-5" />
          </Link>
          <Link href="/account" aria-label="My account" className="grid size-10 place-items-center rounded-full text-ink/75 hover:bg-canvas">
            <User className="size-5" />
          </Link>
          <Link href="/signin" className="flex items-center gap-2 rounded-full bg-brand-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-900">
            Sign in
          </Link>
        </div>

        <button
          className="ml-auto grid size-11 place-items-center rounded-full bg-ink text-white md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <div className="mx-auto mt-2 max-w-7xl rounded-3xl bg-paper p-3 shadow-xl md:hidden">
          {nav.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="block rounded-2xl px-4 py-3 font-display text-xl hover:bg-canvas"
            >
              {label}
            </Link>
          ))}
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Link href="/account" onClick={() => setOpen(false)} className="rounded-full border border-line py-3 text-center font-semibold text-ink">
              My account
            </Link>
            <Link href="/signin" onClick={() => setOpen(false)} className="rounded-full bg-brand-800 py-3 text-center font-semibold text-white">
              Sign in
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
