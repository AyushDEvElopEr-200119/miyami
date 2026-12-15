import Image from "next/image";
import { img } from "@/lib/data";

/** Photo header shared by the Car Rentals and Cruises pages; `children` is the search panel. */
export function ListingHero({ photo, title, accent, text, children }: { photo: string; title: string; accent: string; text: string; children: React.ReactNode }) {
  return (
    <section className="relative bg-brand-950 pb-12 pt-14 text-white">
      <Image src={img(photo, 2000)} alt="" fill priority sizes="100vw" className="object-cover opacity-50" />
      <div className="absolute inset-0 bg-gradient-to-r from-brand-950 via-brand-900/70 to-brand-800/20" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <h1 data-hero-title className="text-5xl font-semibold sm:text-6xl">
          {title} <em className="font-normal text-flamingo">{accent}</em>
        </h1>
        <p data-hero-fade className="mt-4 max-w-xl text-lg text-white/85">
          {text}
        </p>
        <div data-hero-fade className="mt-8 rounded-3xl bg-white p-3 text-ink shadow-2xl shadow-brand-950/20">
          {children}
        </div>
      </div>
    </section>
  );
}

const cell = "flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 text-left";

/** A labelled <select> that looks like the hotel search fields. */
export function SelectCell({
  icon,
  label,
  value,
  onChange,
  options,
  className = "",
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly (string | { value: string; label: string })[];
  className?: string;
}) {
  return (
    <label className={`${cell} focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-200 ${className}`}>
      <span className="shrink-0 text-brand-600">{icon}</span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-xs font-semibold text-muted">{label}</span>
        <select value={value} onChange={(e) => onChange(e.target.value)} className="-ml-1 w-full truncate bg-transparent font-semibold outline-none">
          {options.map((o) => {
            const opt = typeof o === "string" ? { value: o, label: o } : o;
            return (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            );
          })}
        </select>
      </span>
    </label>
  );
}

export function ButtonCell({ icon, label, value, onClick, active }: { icon: React.ReactNode; label: string; value: string; onClick: () => void; active: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-expanded={active} className={`${cell} w-full ${active ? "border-brand-600 ring-2 ring-brand-200" : ""}`}>
      <span className="shrink-0 text-brand-600">{icon}</span>
      <span className="flex min-w-0 flex-col">
        <span className="text-xs font-semibold text-muted">{label}</span>
        <span className="truncate font-semibold">{value}</span>
      </span>
    </button>
  );
}

export function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold ${on ? "border-brand-800 bg-brand-800 text-white" : "border-line bg-white hover:border-brand-600"}`}
    >
      {children}
    </button>
  );
}

export function NoResults({ what, onReset }: { what: string; onReset: () => void }) {
  return (
    <div className="rounded-[2rem] border-2 border-dashed border-line p-12 text-center">
      <p className="font-display text-2xl font-semibold">No {what} match those filters.</p>
      <button type="button" onClick={onReset} className="mt-4 rounded-full bg-brand-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-900">
        Clear all filters
      </button>
    </div>
  );
}

export function GoodToKnow({ items }: { items: { title: string; text: string }[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
      <h2 className="text-3xl sm:text-4xl">Good to know</h2>
      <div data-stagger className="mt-8 grid gap-5 md:grid-cols-3">
        {items.map((i) => (
          <div key={i.title} className="rounded-[2rem] border border-line bg-paper p-6">
            <h3 className="font-bold">{i.title}</h3>
            <p className="mt-2 text-sm text-muted">{i.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
