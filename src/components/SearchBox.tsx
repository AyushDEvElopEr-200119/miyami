"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { DatePicker, fmtDate, plural, useTrip } from "@/components/DatePicker";
import { BedDouble, CalendarDays, MapPin, Minus, Plus, Search, Ticket, Users } from "lucide-react";

type Tab = "hotels" | "activities";

function Counter({ label, sub, value, min, onChange }: { label: string; sub?: string; value: number; min: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center justify-between py-2">
      <div>
        <p className="font-semibold">{label}</p>
        {sub && <p className="text-xs text-muted">{sub}</p>}
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={`Fewer ${label}`}
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
          className="grid size-8 place-items-center rounded-full border border-line disabled:opacity-40"
        >
          <Minus className="size-4" />
        </button>
        <span className="w-4 text-center font-semibold">{value}</span>
        <button
          type="button"
          aria-label={`More ${label}`}
          onClick={() => onChange(value + 1)}
          className="grid size-8 place-items-center rounded-full border border-line"
        >
          <Plus className="size-4" />
        </button>
      </div>
    </div>
  );
}

const fieldCls =
  "flex flex-1 items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-200";

function DateCell({ label, value, sub, onClick, active }: { label: string; value: string; sub?: string; onClick: () => void; active: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-expanded={active} className={`${fieldCls} w-full text-left ${active ? "border-brand-600 ring-2 ring-brand-200" : ""}`}>
      <CalendarDays className="size-5 shrink-0 text-brand-600" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-xs font-semibold text-muted">{label}</span>
        <span className="truncate font-semibold">
          {value}
          {sub && <span className="ml-1.5 text-xs font-medium text-muted">· {sub}</span>}
        </span>
      </span>
    </button>
  );
}

export default function SearchBox({ initialTab = "hotels", compact = false }: { initialTab?: Tab; compact?: boolean }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>(initialTab);
  const [where, setWhere] = useState("");
  const [adults, setAdults] = useState(2);
  const [kids, setKids] = useState(0);
  const [rooms, setRooms] = useState(1);
  const [guestsOpen, setGuestsOpen] = useState(false);
  const [trip, setTrip, nights] = useTrip();

  const guestSummary =
    tab === "hotels"
      ? `${adults + kids} traveler${adults + kids > 1 ? "s" : ""}, ${rooms} room${rooms > 1 ? "s" : ""}`
      : `${adults + kids} traveler${adults + kids > 1 ? "s" : ""}`;

  return (
    <div className={`rounded-3xl bg-white p-3 shadow-2xl shadow-brand-950/20 ${compact ? "" : "sm:p-4"}`}>
      {!compact && (
        <div className="mb-3 flex gap-1">
          {(
            [
              { id: "hotels", label: "Hotels", icon: BedDouble },
              { id: "activities", label: "Things to Do", icon: Ticket },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition ${
                tab === id ? "bg-brand-800 text-white" : "text-ink/70 hover:bg-brand-50"
              }`}
            >
              <Icon className="size-4" /> {label}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          router.push(tab === "hotels" ? "/hotels" : "/activities");
        }}
        className="flex flex-col gap-2 lg:flex-row"
      >
        <label className={`${fieldCls} lg:flex-[1.4]`}>
          <MapPin className="size-5 shrink-0 text-brand-600" />
          <span className="flex flex-1 flex-col">
            <span className="text-xs font-semibold text-muted">{tab === "hotels" ? "Where to?" : "Destination or activity"}</span>
            <input
              value={where}
              onChange={(e) => setWhere(e.target.value)}
              placeholder={tab === "hotels" ? "City, hotel, or landmark" : "e.g. Grand Canyon, Miami"}
              className="w-full bg-transparent font-semibold outline-none placeholder:font-normal placeholder:text-ink/40"
            />
          </span>
        </label>

        {tab === "hotels" ? (
          <DatePicker
            mode="range"
            title="Check-in – check-out"
            value={{ start: trip.checkIn, end: trip.checkOut }}
            onChange={(v) => setTrip({ checkIn: v.start, checkOut: v.end! })}
            className="flex flex-col gap-2 sm:flex-row lg:flex-[1.7]"
            trigger={(toggle, isOpen) => (
              <>
                <DateCell label="Check-in" value={fmtDate(trip.checkIn)} onClick={toggle} active={isOpen} />
                <DateCell label="Check-out" value={fmtDate(trip.checkOut)} sub={plural(nights, "night")} onClick={toggle} active={isOpen} />
              </>
            )}
          />
        ) : (
          <DatePicker
            mode="single"
            title="When are you going?"
            value={{ start: trip.day, end: null }}
            onChange={(v) => setTrip({ day: v.start })}
            className="flex lg:flex-[1.2]"
            trigger={(toggle, isOpen) => <DateCell label="Date" value={fmtDate(trip.day)} onClick={toggle} active={isOpen} />}
          />
        )}

        <div className="relative flex-1">
          <button type="button" onClick={() => setGuestsOpen(!guestsOpen)} className={`${fieldCls} w-full text-left`}>
            <Users className="size-5 shrink-0 text-brand-600" />
            <span className="flex flex-col">
              <span className="text-xs font-semibold text-muted">Travelers</span>
              <span className="font-semibold">{guestSummary}</span>
            </span>
          </button>
          {guestsOpen && (
            <div className="absolute right-0 top-full z-30 mt-2 w-72 rounded-2xl border border-line bg-white p-4 shadow-xl">
              <Counter label="Adults" sub="Ages 18+" value={adults} min={1} onChange={setAdults} />
              <Counter label="Children" sub="Ages 0–17" value={kids} min={0} onChange={setKids} />
              {tab === "hotels" && <Counter label="Rooms" value={rooms} min={1} onChange={setRooms} />}
              <button
                type="button"
                onClick={() => setGuestsOpen(false)}
                className="mt-3 w-full rounded-xl bg-brand-800 py-2.5 text-sm font-bold text-white"
              >
                Done
              </button>
            </div>
          )}
        </div>

        <button
          type="submit"
          className="flex items-center justify-center gap-2 rounded-xl bg-sun-500 px-7 py-4 font-bold text-white shadow-lg shadow-sun-500/30 transition hover:bg-sun-600"
        >
          <Search className="size-5" /> Search
        </button>
      </form>
    </div>
  );
}
