"use client";

/**
 * Sign in / Create account forms.
 * Front-end only: validation runs in the browser and a successful submit
 * goes to /account. Wire `onSubmit` to your auth provider when it's ready.
 */

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";

export const inputClass =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-ink outline-none transition placeholder:text-muted/60 focus:border-sea-500 focus:ring-4 focus:ring-sea-100";

export function Field({
  label,
  hint,
  error,
  children,
  className = "",
}: {
  label: string;
  hint?: React.ReactNode;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 flex items-center justify-between text-sm font-semibold text-ink">
        {label}
        {hint}
      </span>
      {children}
      {error && <span className="mt-1.5 block text-sm font-medium text-danger-600">{error}</span>}
    </label>
  );
}

function PasswordInput({
  value,
  onChange,
  autoComplete,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  autoComplete: string;
  placeholder?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Lock className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
      <input
        type={show ? "text" : "password"}
        className={`${inputClass} pl-11 pr-12`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        placeholder={placeholder}
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-muted hover:bg-canvas hover:text-ink"
      >
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

function SocialButtons({ verb }: { verb: string }) {
  return (
    <>
      <div className="my-7 flex items-center gap-4 text-xs font-semibold uppercase tracking-widest text-muted">
        <span className="h-px flex-1 bg-line" /> or {verb} with <span className="h-px flex-1 bg-line" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" className="flex items-center justify-center gap-2.5 rounded-xl bg-ink px-4 py-3 font-semibold text-white transition hover:bg-black">
          <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden>
            <path d="M16.37 1.43c0 1.14-.49 2.27-1.18 3.08-.74.9-1.99 1.57-2.99 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.57-2.27 1.21-2.98.8-.94 2.14-1.64 3.25-1.68.03.13.05.28.05.43zm4.56 15.71c-.03.07-.46 1.58-1.52 3.12-.94 1.34-1.94 2.71-3.43 2.71-1.52 0-1.9-.88-3.63-.88-1.7 0-2.3.91-3.67.91-1.38 0-2.33-1.26-3.43-2.8C3.96 18.38 2.92 15.57 2.92 12.92c0-4.28 2.8-6.55 5.55-6.55 1.45 0 2.68.95 3.6.95.87 0 2.22-1.01 3.9-1.01.61 0 2.89.06 4.37 2.19-.13.09-2.38 1.37-2.38 4.19 0 3.26 2.85 4.42 2.96 4.45z" />
          </svg>
          Apple
        </button>
        <button type="button" className="flex items-center justify-center gap-2.5 rounded-xl border border-line bg-white px-4 py-3 font-semibold text-ink transition hover:border-ink/30">
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          Google
        </button>
      </div>
    </>
  );
}

function SubmitButton({ busy, children }: { busy: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="flex w-full items-center justify-center gap-2 rounded-xl bg-sun-500 px-6 py-3.5 font-semibold text-white shadow-lg shadow-sun-600/25 transition hover:bg-sun-600 disabled:opacity-70"
    >
      {busy ? <Loader2 className="size-5 animate-spin" /> : children}
    </button>
  );
}

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

/* ------------------------------------------------------------------ */

export function SignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!isEmail(email)) next.email = "Enter a valid email address.";
    if (password.length < 8) next.password = "Passwords have at least 8 characters.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    setTimeout(() => router.push("/account"), 700);
  };

  return (
    <>
      <form onSubmit={submit} noValidate className="space-y-5">
        <Field label="Email" error={errors.email}>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              type="email"
              className={`${inputClass} pl-11`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              placeholder="you@example.com"
            />
          </div>
        </Field>
        <Field
          label="Password"
          error={errors.password}
          hint={
            <Link href="#" className="text-sm font-semibold text-sea-700 hover:underline">
              Forgot password?
            </Link>
          }
        >
          <PasswordInput value={password} onChange={setPassword} autoComplete="current-password" />
        </Field>
        <label className="flex items-center gap-2.5 text-sm text-ink/80">
          <input type="checkbox" defaultChecked className="size-4 rounded accent-sea-600" /> Keep me signed in on this device
        </label>
        <SubmitButton busy={busy}>
          Sign in <ArrowRight className="size-4" />
        </SubmitButton>
      </form>
      <SocialButtons verb="sign in" />
      <p className="mt-8 text-center text-sm text-muted">
        New to BooyahGo?{" "}
        <Link href="/signup" className="font-semibold text-sea-700 hover:underline">
          Create a free account
        </Link>
      </p>
    </>
  );
}

/* ------------------------------------------------------------------ */

function strength(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 14) s++;
  return s;
}
const STRENGTH = [
  { label: "Too short", color: "bg-line" },
  { label: "Weak", color: "bg-danger-500" },
  { label: "Fair", color: "bg-amber-400" },
  { label: "Good", color: "bg-sea-500" },
  { label: "Strong", color: "bg-emerald-600" },
];

export function SignUpForm() {
  const router = useRouter();
  const [form, setForm] = useState({ first: "", last: "", email: "", password: "", zip: "" });
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });
  const s = strength(form.password);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.first.trim()) next.first = "Enter your first name.";
    if (!form.last.trim()) next.last = "Enter your last name.";
    if (!isEmail(form.email)) next.email = "Enter a valid email address.";
    if (form.password.length < 8) next.password = "Use at least 8 characters.";
    if (form.zip && !/^\d{5}$/.test(form.zip)) next.zip = "ZIP codes have 5 digits.";
    if (!agree) next.agree = "Please accept the Terms to continue.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    setTimeout(() => router.push("/account"), 800);
  };

  return (
    <>
      <form onSubmit={submit} noValidate className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="First name" error={errors.first}>
            <input className={inputClass} value={form.first} onChange={set("first")} autoComplete="given-name" />
          </Field>
          <Field label="Last name" error={errors.last}>
            <input className={inputClass} value={form.last} onChange={set("last")} autoComplete="family-name" />
          </Field>
        </div>
        <Field label="Email" error={errors.email}>
          <input type="email" className={inputClass} value={form.email} onChange={set("email")} autoComplete="email" placeholder="you@example.com" />
        </Field>
        <Field label="Password" error={errors.password}>
          <PasswordInput value={form.password} onChange={(v) => setForm({ ...form, password: v })} autoComplete="new-password" placeholder="At least 8 characters" />
          <span className="mt-2 flex items-center gap-3">
            <span className="grid flex-1 grid-cols-4 gap-1.5">
              {[1, 2, 3, 4].map((n) => (
                <span key={n} className={`h-1.5 rounded-full transition-colors ${n <= s ? STRENGTH[s].color : "bg-line"}`} />
              ))}
            </span>
            <span className="w-16 text-right text-xs font-semibold text-muted">{form.password ? STRENGTH[s].label : ""}</span>
          </span>
        </Field>
        <Field label="Home ZIP code" hint={<span className="text-xs font-normal text-muted">Optional · for local deals</span>} error={errors.zip}>
          <input className={inputClass} value={form.zip} onChange={set("zip")} inputMode="numeric" autoComplete="postal-code" maxLength={5} placeholder="33139" />
        </Field>

        <div className="space-y-3 rounded-2xl bg-canvas p-4 text-sm">
          <label className="flex items-start gap-3">
            <input type="checkbox" defaultChecked className="mt-0.5 size-4 accent-sea-600" />
            <span className="text-ink/80">Email me member-only deals and trip ideas. Unsubscribe anytime.</span>
          </label>
          <label className="flex items-start gap-3">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 size-4 accent-sea-600" />
            <span className="text-ink/80">
              I agree to the{" "}
              <Link href="#" className="font-semibold text-sea-700 underline">
                Terms of Use
              </Link>{" "}
              and{" "}
              <Link href="#" className="font-semibold text-sea-700 underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          {errors.agree && <p className="font-medium text-danger-600">{errors.agree}</p>}
        </div>

        <SubmitButton busy={busy}>
          Create account <ArrowRight className="size-4" />
        </SubmitButton>
      </form>
      <SocialButtons verb="sign up" />
      <p className="mt-8 text-center text-sm text-muted">
        Already a member?{" "}
        <Link href="/signin" className="font-semibold text-sea-700 hover:underline">
          Sign in
        </Link>
      </p>
    </>
  );
}
