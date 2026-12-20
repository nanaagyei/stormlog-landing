"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Section, SectionHeading } from "@/components/ui/section";
import type { SubscribeResult } from "@/app/api/subscribe/route";

type Phase = "idle" | "loading" | "success";
type Toast = { id: number; title: string; body: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SPRING = { type: "spring", stiffness: 420, damping: 32 } as const;
const CONFETTI_COLORS = ["var(--color-brand)", "var(--color-ink)", "#8fe0b9", "var(--color-warning)"];

/** About two dozen short-lived particles thrown up from the button. Not rendered under reduced motion. */
function Confetti({ burst }: { burst: number }) {
  const [pieces] = useState(() =>
    Array.from({ length: 24 }, (_, i) => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.9;
      const speed = 70 + Math.random() * 90;
      return {
        x: Math.cos(angle) * speed,
        y: Math.sin(angle) * speed,
        rotate: (Math.random() - 0.5) * 540,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        round: i % 3 === 0,
      };
    })
  );
  return (
    <span key={burst} aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          className={p.round ? "absolute size-1.5 rounded-full" : "absolute h-2 w-1 rounded-[1px]"}
          style={{ background: p.color }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          // Up and out, then gravity pulls each piece below its start while it fades.
          animate={{ x: [0, p.x, p.x * 1.15], y: [0, p.y, p.y + 90], opacity: [1, 1, 0], rotate: p.rotate }}
          transition={{ duration: 0.95, ease: ["easeOut", "easeIn"], times: [0, 0.45, 1] }}
        />
      ))}
    </span>
  );
}

function Spinner() {
  return (
    <motion.svg
      viewBox="0 0 24 24"
      className="size-5"
      aria-hidden="true"
      animate={{ rotate: 360 }}
      transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
    >
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2.5" />
      <path d="M12 3a9 9 0 0 1 9 9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </motion.svg>
  );
}

export function Newsletter() {
  const inputId = useId();
  const errorId = useId();
  const reduced = useReducedMotion();
  const [email, setEmail] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(0);
  const [burst, setBurst] = useState(0);
  const [toast, setToast] = useState<Toast | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  // Only drives the button's emphasis; submission reads the field itself.
  const ready = EMAIL.test(email.trim());

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (phase !== "idle") return;
    const form = event.currentTarget;
    // Read the DOM, not state: text typed before hydration never reached onChange.
    const data = new FormData(form);
    const address = String(data.get("email") ?? "").trim();
    if (!EMAIL.test(address)) {
      setError("Enter a valid email address.");
      setShake((n) => n + 1);
      return;
    }

    setError(null);
    setPhase("loading");
    let result: SubscribeResult;
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: address, company: data.get("company") }),
      });
      result = (await response.json()) as SubscribeResult;
    } catch {
      result = { error: "We couldn't reach the server. Check your connection and try again." };
    }

    if ("error" in result) {
      setPhase("idle");
      setError(result.error);
      setShake((n) => n + 1);
      return;
    }

    setPhase("success");
    form.reset();
    setEmail("");
    setBurst((n) => n + 1);
    setToast({
      id: Date.now(),
      ...(result.status === "already"
        ? { title: "You're already subscribed", body: "Thanks for sticking around. Nothing else to do." }
        : { title: "You're subscribed", body: "A welcome email is on its way. Check your inbox in a minute." }),
    });
    later(() => setToast(null), 4500);
    later(() => setPhase("idle"), 4000);
  }

  return (
    <Section id="newsletter" divided>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-end lg:gap-20">
        <SectionHeading id="newsletter" title="Notes from the profiler.">
          Occasional emails about Stormlog: new features, fixes, and short practical guides to profiling ML memory and inference.
          No spam. Unsubscribe anytime.
        </SectionHeading>

        {/* method=post keeps an address out of the URL if someone submits before the script loads. */}
        <form data-fade noValidate method="post" onSubmit={submit} className="w-full">
          <label htmlFor={inputId} className="text-sm text-ink-2">
            Email address
          </label>
          {/* Honeypot: hidden from people and assistive tech; bots that fill every field get silently accepted. */}
          <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-px opacity-0" />
          <motion.div
            key={shake}
            animate={shake && !reduced ? { x: [0, -8, 7, -5, 3, 0] } : undefined}
            transition={{ duration: 0.4 }}
            className="mt-2 flex items-center gap-2 rounded-xl border border-line-strong bg-surface p-1.5 transition-colors focus-within:border-ink-3"
          >
            <input
              id={inputId}
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              required
              placeholder="you@example.com"
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              disabled={phase === "loading"}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              className="h-12 min-w-0 flex-1 bg-transparent px-3 text-base text-ink placeholder:text-ink-3 focus:outline-none disabled:opacity-60"
            />
            <div className="relative flex h-12 shrink-0 justify-end">
              <motion.button
                type="submit"
                layout
                transition={SPRING}
                aria-busy={phase === "loading"}
                whileHover={phase === "idle" ? { scale: 1.03 } : undefined}
                whileTap={phase === "idle" ? { scale: 0.96 } : undefined}
                style={{ borderRadius: 999 }}
                className={[
                  "relative flex h-12 items-center justify-center overflow-hidden font-medium whitespace-nowrap",
                  phase === "loading" ? "w-12" : "px-5",
                  phase === "success" ? "bg-brand text-on-light" : "bg-ink text-on-light",
                  phase === "idle" && !ready ? "opacity-70" : "opacity-100",
                  "transition-[background-color,opacity] duration-200",
                ].join(" ")}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {phase === "loading" ? (
                    <motion.span key="loading" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }}>
                      <Spinner />
                      <span className="sr-only">Subscribing</span>
                    </motion.span>
                  ) : phase === "success" ? (
                    <motion.span
                      key="success"
                      className="flex items-center gap-2"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                    >
                      <Check aria-hidden="true" className="size-4" strokeWidth={2.5} />
                      Subscribed
                    </motion.span>
                  ) : (
                    <motion.span key="idle" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                      Subscribe
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
              {burst > 0 && !reduced ? <Confetti key={burst} burst={burst} /> : null}
            </div>
          </motion.div>
          <p id={errorId} aria-live="polite" className="mt-2 min-h-5 text-sm text-error">
            {error}
          </p>
        </form>
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
        <AnimatePresence>
          {toast ? (
            <motion.div
              key={toast.id}
              role="status"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={SPRING}
              className="pointer-events-auto flex max-w-sm items-start gap-3 rounded-xl border border-line-strong bg-elevated px-4 py-3.5 shadow-[0_20px_60px_-20px_rgb(0_0_0/0.8)]"
            >
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand text-on-light">
                <Check aria-hidden="true" className="size-3" strokeWidth={3} />
              </span>
              <span>
                <span className="block text-[15px] font-medium text-ink">{toast.title}</span>
                <span className="mt-0.5 block text-sm text-ink-2">{toast.body}</span>
              </span>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </Section>
  );
}
