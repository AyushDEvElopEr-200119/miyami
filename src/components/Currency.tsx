"use client";

/**
 * Display-currency switcher (proposal §1.2 / §3.5). Prices are rendered in USD everywhere;
 * when a visitor picks another currency, <CurrencyDisplay/> rewrites "$123" amounts on
 * the page after hydration using indicative rates. This keeps every existing `usd()` call
 * working. Real conversion (rate source, rounding, settlement currency) belongs to the
 * backend; the charge currency at checkout depends on the payment gateway.
 */

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";

export const CURRENCIES = [
  { code: "USD", label: "US dollar", rate: 1 },
  { code: "EUR", label: "Euro", rate: 0.92 },
  { code: "GBP", label: "British pound", rate: 0.79 },
  { code: "INR", label: "Indian rupee", rate: 84 },
  { code: "CAD", label: "Canadian dollar", rate: 1.37 },
  { code: "AUD", label: "Australian dollar", rate: 1.53 },
  { code: "AED", label: "UAE dirham", rate: 3.67 },
] as const;
export type CurrencyCode = (typeof CURRENCIES)[number]["code"];

const KEY = "bg-currency";
const EVENT = "bg-currency-change";
const AMOUNT = /\$\s?(\d{1,3}(?:,\d{3})*(?:\.\d+)?|\d+(?:\.\d+)?)/g;

function read(): CurrencyCode {
  const v = typeof localStorage !== "undefined" ? localStorage.getItem(KEY) : null;
  return CURRENCIES.some((c) => c.code === v) ? (v as CurrencyCode) : "USD";
}

const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
};

/** Saved display currency; "USD" on the server and during hydration. */
export function useCurrency(): [CurrencyCode, (c: CurrencyCode) => void] {
  const code = useSyncExternalStore(subscribe, read, () => "USD" as CurrencyCode);
  return [
    code,
    (c) => {
      localStorage.setItem(KEY, c);
      window.dispatchEvent(new Event(EVENT));
    },
  ];
}

/** Header dropdown. */
export function CurrencySwitcher({ dark = true }: { dark?: boolean }) {
  const [code, setCode] = useCurrency();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Currency: ${code}`}
        className={`flex items-center gap-1.5 rounded-full px-2 py-1 ${dark ? "hover:text-white" : "border border-brand-200 px-4 py-2.5 font-semibold text-brand-800"}`}
      >
        <Globe className="size-3.5" /> English · {code}
        <ChevronDown className="size-3" />
      </button>
      {open && (
        <ul role="listbox" className="absolute right-0 top-full z-[70] mt-2 w-56 overflow-hidden rounded-2xl bg-white py-1 text-sm text-ink shadow-xl ring-1 ring-line">
          {CURRENCIES.map((c) => (
            <li key={c.code}>
              <button
                type="button"
                role="option"
                aria-selected={c.code === code}
                onClick={() => {
                  setCode(c.code);
                  setOpen(false);
                }}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-brand-50"
              >
                <b className="w-10">{c.code}</b>
                <span className="flex-1 text-muted">{c.label}</span>
                {c.code === code && <Check className="size-4 text-brand-700" />}
              </button>
            </li>
          ))}
          <li className="border-t border-line px-4 py-2 text-[11px] leading-snug text-muted">Indicative rates for display. You&apos;re charged in the currency shown at checkout.</li>
        </ul>
      )}
    </div>
  );
}

/** Rewrites USD amounts in page text into the chosen display currency. Mount once. */
export function CurrencyDisplay() {
  const [code] = useCurrency();

  useEffect(() => {
    const cur = CURRENCIES.find((c) => c.code === code)!;
    const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: cur.code, maximumFractionDigits: 0 });
    // original USD text and the text we last wrote, per node
    const orig = new Map<Text, string>();
    const wrote = new WeakMap<Text, string>();

    // Text React hasn't hydrated yet must keep its server HTML, or hydration fails.
    // React tags an element with a __reactFiber$ key once it has claimed it, so wait for that.
    const pending = new Set<Text>();
    const hydrated = (el: Element) => Object.keys(el).some((k) => k.startsWith("__reactFiber$"));

    const convert = (node: Text) => {
      const parent = node.parentElement;
      if (!parent || parent.closest("script,style,textarea,[data-no-currency]")) return;
      if (!hydrated(parent)) {
        if ((node.nodeValue ?? "").includes("$")) pending.add(node);
        return;
      }
      pending.delete(node);
      const src = node.nodeValue ?? "";
      if (wrote.get(node) === src) return; // our own write
      if (!src.includes("$")) return;
      orig.set(node, src);
      if (cur.code === "USD") return;
      const out = src.replace(AMOUNT, (_, n: string) => fmt.format(Number(n.replace(/,/g, "")) * cur.rate));
      if (out !== src) {
        wrote.set(node, out);
        node.nodeValue = out;
      }
    };

    const walk = (root: Node) => {
      if (root.nodeType === Node.TEXT_NODE) return convert(root as Text);
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) convert(n as Text);
    };

    // Start only once the page has loaded and the browser is idle, i.e. React has
    // finished hydrating; until then the server HTML must stay untouched.
    let ready = false;
    let idle = 0;
    const start = () => {
      const go = () => {
        ready = true;
        walk(document.body);
      };
      idle = typeof requestIdleCallback === "function" ? requestIdleCallback(go, { timeout: 2000 }) : window.setTimeout(go, 300);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });

    const mo = new MutationObserver((list) => {
      if (!ready) return;
      for (const m of list) {
        if (m.type === "characterData") convert(m.target as Text);
        else m.addedNodes.forEach(walk);
      }
    });
    mo.observe(document.body, { subtree: true, childList: true, characterData: true });
    const timer = setInterval(() => {
      pending.forEach((n) => (n.isConnected ? convert(n) : pending.delete(n)));
    }, 250);

    return () => {
      mo.disconnect();
      clearInterval(timer);
      window.removeEventListener("load", start);
      if (typeof cancelIdleCallback === "function") cancelIdleCallback(idle);
      window.clearTimeout(idle);
      // Put the USD text back so the next currency converts from the original.
      orig.forEach((usdText, node) => {
        if (node.isConnected && wrote.get(node) === node.nodeValue) node.nodeValue = usdText;
      });
    };
  }, [code]);

  return null;
}
