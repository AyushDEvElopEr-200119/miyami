import Image from "next/image";
import { Check } from "lucide-react";
import { img } from "@/lib/data";
import { PageMotion } from "@/components/Motion";

/** Split layout shared by Sign in and Create account: form on the left, a Miami postcard on the right. */
export default function AuthShell({
  kicker,
  title,
  accent,
  intro,
  children,
  side,
}: {
  kicker: string;
  title: string;
  accent: string;
  intro: React.ReactNode;
  children: React.ReactNode;
  side: { image: string; alt: string; headline: string; perks: string[] };
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6">
      <div className="grid overflow-hidden rounded-[2.5rem] bg-paper shadow-xl shadow-sea-900/5 lg:grid-cols-[1.05fr_1fr]">
        {/* form */}
        <div className="px-6 py-10 sm:px-12 sm:py-14 lg:px-16">
          <div data-reveal className="mx-auto max-w-md">
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-sea-700">
              <span className="h-px w-8 bg-sea-600" /> {kicker}
            </p>
            <h1 className="mt-4 text-4xl font-semibold leading-[1.02] text-ink sm:text-5xl">
              {title} <em className="font-normal text-sun-500">{accent}</em>
            </h1>
            <div className="mt-3 text-muted">{intro}</div>
            <div className="mt-8">{children}</div>
          </div>
        </div>

        {/* postcard panel */}
        <div className="relative hidden min-h-[640px] lg:block">
          <Image src={side.image} alt={side.alt} fill priority sizes="50vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-sea-900/90 via-sea-900/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-12 text-white">
            <p className="max-w-md font-display text-4xl font-semibold leading-tight">{side.headline}</p>
            <ul data-stagger className="mt-6 space-y-3">
              {side.perks.map((p) => (
                <li key={p} className="flex items-center gap-3 text-white/90">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-sun-500">
                    <Check className="size-3.5" />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
          {/* boarding-pass style chip */}
          <div className="absolute right-8 top-8 w-60 rotate-3 rounded-2xl bg-paper p-4 text-ink shadow-2xl">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-muted">
              <span>BooyahGo pass</span>
              <span className="text-sun-600">Coral</span>
            </div>
            <div className="mt-3 flex items-end justify-between">
              <div>
                <p className="font-display text-3xl font-semibold leading-none">MIA</p>
                <p className="text-xs text-muted">Miami Beach</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted">Member price</p>
                <p className="text-lg font-bold text-emerald-700">−15%</p>
              </div>
            </div>
            <div className="mt-3 border-t border-dashed border-line pt-3 text-xs text-muted">Unlocked when you sign in</div>
          </div>
        </div>
      </div>
      <PageMotion />
    </div>
  );
}

export const authImages = {
  signin: img("1473116763249-2faaef81ccda", 1400),
  signup: img("1519046904884-53103b34b206", 1400),
};
