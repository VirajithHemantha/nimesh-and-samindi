"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Link2, MessageSquareText } from "lucide-react";
import { useRef, useState } from "react";
import { C, F, coupleNames } from "../data";
import { displayName, greeting, guestLink, PREFIXES, whatsappMessage, type Prefix } from "../guest";

const label = "mb-1.5 block text-[0.68rem] uppercase tracking-[0.18em]";
const field = { fontFamily: F.body, background: C.bg, border: "1px solid rgba(199, 162, 75, 0.45)", borderRadius: 10, color: C.ink, fontSize: 17 } as const;

/** Clipboard API needs https/localhost — fall back to a hidden textarea elsewhere (e.g. LAN testing). */
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = Object.assign(document.createElement("textarea"), { value: text });
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;opacity:0;pointer-events:none";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

export default function AdminForm() {
  const [prefix, setPrefix] = useState<Prefix>("Mr.");
  const [name, setName] = useState("");
  const [result, setResult] = useState<{ name: string; link: string; message: string } | null>(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const flash = (msg: string) => {
    setToast(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2000);
  };

  const generate = (e: React.FormEvent) => {
    e.preventDefault();
    const dn = displayName(prefix, name);
    if (!dn) {
      setResult(null);
      return setError("Please enter the guest's name.");
    }
    setError("");
    const base = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
    const link = guestLink(base, dn);
    setResult({ name: dn, link, message: whatsappMessage(dn, link) });
  };

  const copy = async (text: string, msg: string) => flash((await copyText(text)) ? msg : "Copy failed — please copy manually");

  // the generated output is stale once the inputs change
  const stale = result !== null && result.name !== displayName(prefix, name);

  return (
    <main className="min-h-screen px-5 py-10 sm:py-16" style={{ background: C.bg, color: C.ink, fontFamily: F.body }}>
      <div className="mx-auto max-w-xl">
        <header className="mb-8 text-center">
          <p className="mb-2 text-[0.7rem] uppercase tracking-[0.34em]" style={{ fontFamily: F.sans, color: C.gold }}>
            Admin
          </p>
          <h1 style={{ fontFamily: F.deco, color: C.green, fontSize: "clamp(1.4rem,4vw,1.9rem)", letterSpacing: "0.05em" }}>Invitation Link Generator</h1>
          <p className="mt-1" style={{ color: C.muted }}>
            {coupleNames}
          </p>
        </header>

        <form
          onSubmit={generate}
          className="rounded-2xl p-6 sm:p-8"
          style={{ background: C.card, border: "1px solid rgba(199, 162, 75, 0.35)", boxShadow: "0 24px 50px -36px rgba(70,40,30,0.4)" }}
        >
          <div className="grid gap-5 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div>
              <label htmlFor="prefix" className={label} style={{ fontFamily: F.sans, color: C.gold }}>
                Select prefix
              </label>
              <select id="prefix" value={prefix} onChange={(e) => setPrefix(e.target.value as Prefix)} className="w-full px-3 py-3 focus:outline-none" style={field}>
                {PREFIXES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="guest" className={label} style={{ fontFamily: F.sans, color: C.gold }}>
                Guest name
              </label>
              <input
                id="guest"
                type="text"
                placeholder="e.g. Sanjaya"
                value={name}
                maxLength={80}
                autoComplete="off"
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 focus:outline-none"
                style={field}
              />
            </div>
          </div>

          {error && (
            <p className="mt-4 text-sm" style={{ color: "#a0453a" }} role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-[0.78rem] font-semibold uppercase tracking-[0.2em] transition-transform hover:-translate-y-0.5 active:scale-95"
            style={{ fontFamily: F.sans, background: "linear-gradient(135deg,#587261,#3E5341)", color: C.cream }}
          >
            <Link2 className="h-4 w-4" aria-hidden /> Generate Link
          </button>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <CopyButton disabled={!result || stale} onClick={() => result && copy(result.link, "Link copied!")} icon={<Copy className="h-4 w-4" aria-hidden />}>
              Copy Link Only
            </CopyButton>
            <CopyButton disabled={!result || stale} onClick={() => result && copy(result.message, "Message copied!")} icon={<MessageSquareText className="h-4 w-4" aria-hidden />}>
              Copy Full Message
            </CopyButton>
          </div>
        </form>

        {result && (
          <section className="mt-6 rounded-2xl p-6 sm:p-8" style={{ background: C.card, border: "1px solid rgba(199, 162, 75, 0.35)", opacity: stale ? 0.55 : 1 }} aria-live="polite">
            {stale && (
              <p className="mb-4 text-sm" style={{ fontFamily: F.sans, color: "#a0453a" }}>
                Details changed. Click Generate Link again to update.
              </p>
            )}
            <p className={label} style={{ fontFamily: F.sans, color: C.gold }}>
              Greeting
            </p>
            <p className="mb-5" style={{ fontFamily: F.serif, color: C.green, fontSize: "1.25rem" }}>
              {greeting(result.name)}
            </p>

            <p className={label} style={{ fontFamily: F.sans, color: C.gold }}>
              Invitation link
            </p>
            <a
              href={result.link}
              target="_blank"
              rel="noopener noreferrer"
              className="mb-5 block break-all rounded-lg px-3 py-2.5 text-sm underline-offset-2 hover:underline"
              style={{ fontFamily: F.sans, background: C.bg, color: C.green, border: "1px dashed rgba(199, 162, 75, 0.6)" }}
            >
              {result.link}
            </a>

            <p className={label} style={{ fontFamily: F.sans, color: C.gold }}>
              Message preview
            </p>
            <pre className="whitespace-pre-wrap break-words rounded-lg p-4 text-[0.95rem] leading-relaxed" style={{ fontFamily: F.body, background: C.bg, color: C.ink }}>
              {result.message}
            </pre>
          </section>
        )}
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-6 flex justify-center" aria-live="polite" aria-atomic="true">
        <AnimatePresence>
          {toast && (
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm shadow-lg"
              style={{ fontFamily: F.sans, background: C.green, color: C.cream }}
            >
              <Check className="h-4 w-4" aria-hidden /> {toast}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}

function CopyButton({ disabled, onClick, icon, children }: { disabled: boolean; onClick: () => void; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="inline-flex items-center justify-center gap-2 rounded-full py-3 text-[0.72rem] font-semibold uppercase tracking-[0.16em] transition-colors hover:bg-[#F6EFDD] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
      style={{ fontFamily: F.sans, color: C.green, border: "1px solid rgba(74, 97, 81, 0.45)" }}
    >
      {icon}
      {children}
    </button>
  );
}
