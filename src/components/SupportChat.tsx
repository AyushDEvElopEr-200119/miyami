"use client";

/**
 * Floating support chat (proposal §10): AI assistant first, human handover with a ticket.
 * Answers come from a small approved knowledge base; anything else, or a request for a
 * person, hands over. Replace `answer()` with the Support Service / chatbot API later.
 * Opens from any link to "#chat".
 */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bot, Headset, MessageCircle, Paperclip, Send, X } from "lucide-react";

type Msg = { from: "bot" | "agent" | "me" | "system"; text: string; link?: { href: string; label: string } };

const KB: { keys: string[]; text: string; link?: Msg["link"] }[] = [
  { keys: ["voucher", "ticket", "qr", "confirmation"], text: "Your hotel vouchers and QR e-tickets are in My Trips, and we emailed them when your booking was confirmed. In the app they also work offline.", link: { href: "/account", label: "Open My Trips" } },
  { keys: ["cancel", "refund"], text: "Each booking shows its cancellation policy before you pay. If the hotel or provider allows it, you can request a cancellation from My Trips. Refunds go back to your original payment method under that policy. I can't approve refunds myself, but a support agent can help with exceptions." },
  { keys: ["pay", "upi", "card", "net banking", "method"], text: "You can pay by card, UPI, net banking and other methods supported by our payment partner. Card details are entered on the gateway's secure page and never stored by BooyahGo." },
  { keys: ["currency", "usd", "inr", "eur", "gbp"], text: "Use the currency menu at the top of the page to see prices in your currency. The currency you're charged in is shown at checkout and depends on what our payment partner supports." },
  { keys: ["plan", "itinerary", "trip idea"], text: "Our AI Trip Planner builds a day-by-day plan from hotels and experiences you can book.", link: { href: "/itinerary", label: "Open the AI planner" } },
  { keys: ["quote", "quotation", "group", "package", "honeymoon"], text: "For bigger or custom trips, request a quote and a travel expert sends Economy, Standard and Premium options.", link: { href: "/quote", label: "Request a quote" } },
  { keys: ["price", "change", "different"], text: "We recheck price and availability with the supplier right before you pay. If something changed, you'll see the new total and choose whether to continue." },
];

const HUMAN = ["human", "agent", "person", "someone", "representative", "talk to", "complaint"];
const QUICK = ["Where's my voucher?", "Cancellation & refunds", "Payment methods", "Plan a trip", "Talk to a person"];

function answer(q: string): Msg | null {
  const t = q.toLowerCase();
  const hit = KB.find((k) => k.keys.some((w) => t.includes(w)));
  return hit ? { from: "bot", text: hit.text, link: hit.link } : null;
}

export default function SupportChat() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "bot", text: "Hi! I'm the BooyahGo assistant. Ask me about bookings, vouchers, payments or planning a trip. You can ask for a person at any time." }]);
  const [text, setText] = useState("");
  const [human, setHuman] = useState(false);
  const [typing, setTyping] = useState(false);
  const misses = useRef(0);
  const end = useRef<HTMLDivElement>(null);

  // Any link to #chat opens the widget.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.("a[href$='#chat']");
      if (a) {
        e.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [msgs, typing, open]);

  const reply = (m: Msg, delay = 700) => {
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMsgs((x) => [...x, m]);
    }, delay);
  };

  const handover = () => {
    setHuman(true);
    const ticket = `BG-S-${4820 + msgs.length}`;
    setMsgs((x) => [...x, { from: "system", text: `Connecting you to a support agent. Ticket ${ticket} created with this conversation attached.` }]);
    reply({ from: "agent", text: "Hi, I'm Priya from BooyahGo support. I've read your chat so far — how can I help?" }, 1800);
  };

  const send = (q: string) => {
    if (!q.trim()) return;
    setMsgs((x) => [...x, { from: "me", text: q }]);
    setText("");
    if (human) return reply({ from: "agent", text: "Thanks — let me check that for you. I'll update your ticket and reply here in a moment." }, 1400);
    if (HUMAN.some((w) => q.toLowerCase().includes(w))) return handover();
    const a = answer(q);
    if (a) {
      misses.current = 0;
      return reply(a);
    }
    misses.current++;
    // Low confidence twice in a row → hand over instead of guessing.
    if (misses.current >= 2) return handover();
    reply({ from: "bot", text: "I'm not sure I have a reliable answer to that. Could you rephrase, or would you like a support agent?" });
  };

  return (
    <div className="print:hidden">
      {open && (
        <div role="dialog" aria-label="BooyahGo support chat" className="fixed bottom-24 right-4 z-[60] flex h-[min(560px,calc(100vh-8rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-2xl shadow-brand-900/30 ring-1 ring-line sm:right-6">
          <div className="flex items-center gap-3 bg-gradient-to-r from-brand-800 to-brand-600 px-5 py-4 text-white">
            <span className="grid size-10 place-items-center rounded-full bg-white/15">{human ? <Headset className="size-5" /> : <Bot className="size-5" />}</span>
            <div className="flex-1">
              <p className="font-semibold">{human ? "Priya · Support agent" : "BooyahGo Assistant"}</p>
              <p className="flex items-center gap-1.5 text-xs text-white/75">
                <span className="size-2 rounded-full bg-emerald-400" /> {human ? "Live agent" : "AI assistant · replies instantly"}
              </p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="grid size-9 place-items-center rounded-full hover:bg-white/15">
              <X className="size-5" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-canvas p-4" aria-live="polite">
            {msgs.map((m, i) =>
              m.from === "system" ? (
                <p key={i} className="mx-auto max-w-[90%] rounded-full bg-brand-50 px-3 py-1.5 text-center text-xs font-semibold text-brand-800">
                  {m.text}
                </p>
              ) : (
                <div key={i} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${m.from === "me" ? "rounded-br-md bg-brand-800 text-white" : "rounded-bl-md bg-white text-ink shadow-sm"}`}>
                    {m.from === "agent" && <p className="mb-0.5 text-xs font-bold text-sea-700">Priya · BooyahGo</p>}
                    {m.text}
                    {m.link && (
                      <Link href={m.link.href} onClick={() => setOpen(false)} className="mt-2 block font-semibold text-brand-700 underline">
                        {m.link.label} →
                      </Link>
                    )}
                  </div>
                </div>
              ),
            )}
            {typing && (
              <div className="flex gap-1 rounded-2xl bg-white px-4 py-3 shadow-sm [width:fit-content]">
                {[0, 1, 2].map((d) => (
                  <span key={d} className="size-2 animate-bounce rounded-full bg-ink/40" style={{ animationDelay: `${d * 120}ms` }} />
                ))}
              </div>
            )}
            <div ref={end} />
          </div>

          {!human && (
            <div className="no-scrollbar flex gap-2 overflow-x-auto border-t border-line bg-white px-3 py-2">
              {QUICK.map((q) => (
                <button key={q} type="button" onClick={() => send(q)} className="shrink-0 rounded-full border border-brand-200 px-3 py-1.5 text-xs font-semibold text-brand-800 hover:bg-brand-50">
                  {q}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(text);
            }}
            className="flex items-center gap-2 border-t border-line bg-white p-3"
          >
            <label className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full text-ink/50 hover:bg-canvas" title="Attach an image or document">
              <Paperclip className="size-5" />
              <input
                type="file"
                accept="image/*,.pdf"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setMsgs((x) => [...x, { from: "me", text: `📎 ${f.name}` }]);
                  e.target.value = "";
                }}
              />
            </label>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message…" aria-label="Message" className="min-w-0 flex-1 rounded-full bg-canvas px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-200" />
            <button type="submit" aria-label="Send" className="grid size-10 shrink-0 place-items-center rounded-full bg-sun-500 text-white hover:bg-sun-600">
              <Send className="size-4" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={open ? "Close support chat" : "Open support chat"}
        aria-expanded={open}
        className="fixed bottom-6 right-4 z-[60] flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-800 to-brand-600 px-5 py-4 font-semibold text-white shadow-xl shadow-brand-900/30 hover:from-brand-900 sm:right-6"
      >
        {open ? <X className="size-5" /> : <MessageCircle className="size-5" />}
        <span className="hidden sm:inline">{open ? "Close" : "Chat with us"}</span>
      </button>
    </div>
  );
}
