"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState, type ReactNode } from "react";
import { site } from "@/lib/site";
import { slotsLine, useSeason } from "@/lib/season";
import { Words } from "@/components/ui/Reveal";
import { Sample } from "@/components/ui/Sample";

const TOWNS = [...site.serviceTowns.slice(0, 8), "Somewhere else"];
const SCOPE = ["a terrace", "retaining walls", "steps & paths", "planting", "lighting", "the whole backyard"];
const BUDGET = [...site.priceBands.map((b) => `$${b.low}–${b.high}k`), `$${site.priceBands[site.priceBands.length - 1].high}k+`, "not sure yet"];
const WHEN = ["design this winter", "build this spring", "build later", "just thinking"];

function list(xs: string[]) {
  if (xs.length <= 1) return xs[0] ?? "";
  return `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;
}

type Errors = Partial<Record<"name" | "contact" | "town" | "budget", string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const validContact = (v: string) => EMAIL.test(v.trim()) || v.replace(/\D/g, "").length >= 10;

function Chips({
  id,
  label,
  options,
  value,
  multi,
  onChange,
  error,
  optional,
}: {
  id: string;
  label: string;
  options: string[];
  value: string[];
  multi?: boolean;
  onChange: (v: string[]) => void;
  error?: string;
  optional?: boolean;
}) {
  return (
    <fieldset id={id} tabIndex={-1} aria-describedby={error ? `${id}-err` : undefined} className="outline-none">
      <legend className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-vellum/60">
        {label}
        {optional && <span className="ml-2 normal-case tracking-normal text-vellum/40">optional</span>}
      </legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value.includes(o);
          return (
            <button
              type="button"
              key={o}
              aria-pressed={on}
              onClick={() => onChange(multi ? (on ? value.filter((v) => v !== o) : [...value, o]) : on ? [] : [o])}
              className={`chip min-h-11 rounded-full border px-3.5 py-2 text-[13.5px] transition ${on ? "border-vellum bg-vellum text-dusk" : "border-vellum/25 text-vellum/80 hover:border-vellum/60"}`}
            >
              {o}
            </button>
          );
        })}
      </div>
      {error && (
        <p id={`${id}-err`} className="mt-2 text-[13px] text-warm">
          {error}
        </p>
      )}
    </fieldset>
  );
}

function Field({
  id,
  label,
  error,
  children,
  hint,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-vellum/60">
        {label}
        {hint && <span className="ml-2 normal-case tracking-normal text-vellum/40">{hint}</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-err`} className="mt-2 text-[13px] text-warm">
          {error}
        </p>
      )}
    </div>
  );
}

const input =
  "mt-2 block w-full rounded-none border-b bg-transparent py-3 text-[16px] text-vellum outline-none placeholder:text-vellum/35 focus-visible:border-warm focus-visible:bg-vellum/[0.04] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-warm/60";

export function Reserve() {
  const { copy, season } = useSeason();
  const [town, setTown] = useState<string[]>([]);
  const [scope, setScope] = useState<string[]>([]);
  const [budget, setBudget] = useState<string[]>([]);
  const [when, setWhen] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);

  const place = town[0] ? (town[0] === "Somewhere else" ? "just outside your usual towns" : `in ${town[0]}`) : "in …";
  // while filling in, gaps show as "…"; once sent, the optional clauses drop out if left empty
  const sentenceOf = (final: boolean) =>
    final
      ? `Hi ${site.name} — I’m ${place}${scope.length ? `, thinking about ${list(scope)}` : ""}, with a budget around ${budget[0]}${when[0] ? `, and I’d like to ${when[0]}` : ""}.`
      : `Hi ${site.name} — I’m ${place}, thinking about ${scope.length ? list(scope) : "…"}, with a budget around ${budget[0] ?? "…"}, and I’d like to ${when[0] ?? "…"}.`;
  const sentence = sentenceOf(false);
  const fit = budget[0] && budget[0] !== "not sure yet";
  const first = name.trim().split(/\s+/)[0] || "neighbour";
  const contactIsEmail = EMAIL.test(contact.trim());
  // the thank-you mounts after the form's exit: bring it into view and give it focus then
  const thanksRef = (el: HTMLHeadingElement | null) => {
    if (!el) return;
    el.focus({ preventScroll: true });
    if (el.getBoundingClientRect().top < 80) el.scrollIntoView({ block: "center" });
  };
  const reset = () => {
    setTown([]);
    setScope([]);
    setBudget([]);
    setWhen([]);
    setName("");
    setContact("");
    setMessage("");
    setErrors({});
    setTried(false);
    setSent(false);
  };

  const check = (): Errors => {
    const e: Errors = {};
    if (!name.trim()) e.name = "Your name, so we know who to ask for.";
    if (!contact.trim()) e.contact = "A phone number or email, so we can reply.";
    else if (!validContact(contact)) e.contact = "That doesn’t look like a phone number or an email. Check it?";
    if (!town.length) e.town = "Pick the closest town or neighbourhood.";
    if (!budget.length) e.budget = "A rough band is fine, or ‘not sure yet’.";
    return e;
  };
  // once someone has tried to send, errors clear as they fix each one
  const live = tried ? check() : errors;
  const order: (keyof Errors)[] = ["town", "budget", "name", "contact"];
  const firstId: Record<keyof Errors, string> = { town: "rq-town", budget: "rq-budget", name: "rq-name", contact: "rq-contact" };

  return (
    <section id="reserve" data-nav="dark" className="relative scroll-mt-16 bg-dusk text-vellum">
      <div className="mx-auto grid max-w-[1500px] grid-cols-1 gap-14 px-5 py-24 sm:px-8 lg:grid-cols-12 lg:px-10 lg:py-32">
        <div className="lg:col-span-5">
          <p className="eyebrow text-warm/80">Start with a design</p>
          <h2 className="display mt-6 text-[2.7rem] sm:text-6xl lg:text-[4.2rem]">
            <Words text="Tell us about" />
            <br />
            <Words italic="the yard." delay={0.12} />
          </h2>
          <p className="mt-6 max-w-sm text-[15.5px] leading-relaxed text-vellum/70">
            A minute of taps and a line or two. We reply within one business day
            <Sample className="text-vellum" /> to book the site walk — the first step of the design.
          </p>
          <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.1em] text-vellum/50">
            {slotsLine(season, site.winterSlots)}
            <Sample className="text-vellum" />
          </p>
          <p className="mt-4 text-[14.5px] text-vellum/70">
            Rather talk it through?{" "}
            <a href={site.phoneHref} className="inline-flex min-h-11 items-center font-mono text-vellum underline decoration-vellum/30 underline-offset-4 hover:text-warm">
              Call {site.phone}
            </a>
          </p>
        </div>

        <div className="lg:col-span-7">
          <AnimatePresence mode="wait" initial={false}>
            {!sent ? (
              <motion.form
                key="form"
                noValidate
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.4 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  const errs = check();
                  setTried(true);
                  setErrors(errs);
                  const first = order.find((k) => errs[k]);
                  if (first) {
                    document.getElementById(firstId[first])?.focus();
                    return;
                  }
                  setSent(true);
                }}
                className="space-y-8"
                aria-label={`Design request for ${site.name} (demo: nothing is sent)`}
              >
                <Chips id="rq-town" label="Where’s the yard?" options={TOWNS} value={town} onChange={setTown} error={live.town} />
                <Chips id="rq-scope" label="Thinking about" options={SCOPE} value={scope} multi onChange={setScope} optional />
                <Chips id="rq-budget" label="Budget, roughly" options={BUDGET} value={budget} onChange={setBudget} error={live.budget} />
                <Chips id="rq-when" label="Hoping to" options={WHEN} value={when} onChange={setWhen} optional />
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <Field id="rq-name" label="Name" error={live.name}>
                    <input
                      id="rq-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="name"
                      aria-invalid={!!live.name}
                      aria-describedby={live.name ? "rq-name-err" : undefined}
                      className={`${input} ${live.name ? "border-warm" : "border-vellum/30"}`}
                      placeholder="Your name"
                    />
                  </Field>
                  <Field id="rq-contact" label="Phone or email" error={live.contact}>
                    <input
                      id="rq-contact"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      autoComplete="email"
                      aria-invalid={!!live.contact}
                      aria-describedby={live.contact ? "rq-contact-err" : undefined}
                      className={`${input} ${live.contact ? "border-warm" : "border-vellum/30"}`}
                      placeholder="How we reach you"
                    />
                  </Field>
                </div>
                <Field id="rq-msg" label="Anything we should know?" hint="optional">
                  <textarea
                    id="rq-msg"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={3}
                    maxLength={1200}
                    className={`${input} resize-y border-vellum/30 leading-relaxed`}
                    placeholder="The slope, the soggy corner, the tree you want to keep, a rough yard size…"
                  />
                </Field>
                <div className="rounded-sm border border-vellum/15 bg-dusk-2/70 p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-vellum/45">Your note, so far</p>
                  <p className="display mt-3 text-[1.45rem] leading-snug text-vellum sm:text-[1.65rem]">{sentence}</p>
                </div>
                <div className="flex flex-wrap items-center gap-5">
                  <button type="submit" className="pill min-h-11">
                    {season === "design" ? "Reserve my design slot" : copy.primary} <span aria-hidden>↗</span>
                  </button>
                  <span className="text-[12.5px] text-vellum/50">Demo: nothing is sent anywhere.</span>
                </div>
                {tried && Object.keys(live).length > 0 && (
                  <p role="alert" className="text-[13.5px] text-warm">
                    {Object.keys(live).length === 1 ? "One thing to fix above." : `${Object.keys(live).length} things to fix above.`}
                  </p>
                )}
              </motion.form>
            ) : (
              <motion.div key="lead" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                <div role="status">
                  <h3 ref={thanksRef} tabIndex={-1} className="display text-[2.1rem] leading-tight outline-none sm:text-[2.6rem]">
                    Thanks, {first} — <em className="text-[#f7dcc0]">we’ll reply within one business day.</em>
                  </h3>
                  <p className="mt-4 max-w-xl text-[15.5px] leading-relaxed text-vellum/75">
                    We’ll {contactIsEmail ? "email" : "call or text"} {contact.trim()} to book a site walk at a time that suits you. Nothing to prepare: we bring the tape, you bring the
                    wish list.
                  </p>
                </div>
                <ol className="mt-7 grid grid-cols-1 gap-3 font-mono text-[11.5px] leading-relaxed text-vellum/70 sm:grid-cols-3">
                  {[
                    ["Within a day", "We reply and book the site walk."],
                    ["Week 1", "Walk, measure, soils. About an hour."],
                    [site.designWeeks, "Concepts, then the set and a fixed price."],
                  ].map(([w, t]) => (
                    <li key={w} className="border-t border-vellum/15 pt-3">
                      <span className="block uppercase tracking-[0.1em] text-warm/85">{w}</span>
                      {t}
                    </li>
                  ))}
                </ol>
                <p className="mt-10 font-mono text-[11px] uppercase tracking-[0.14em] text-warm/85">This is the lead that lands in {site.name}’s inbox</p>
                <div className="mt-5 overflow-hidden rounded-md bg-vellum text-graphite shadow-[0_40px_80px_-40px_rgba(0,0,0,0.8)]">
                  <div className="border-b border-graphite/10 px-5 py-3 font-mono text-[11px] text-graphite/60">
                    <p>
                      <span className="inline-block w-16">From</span>
                      {name || "A homeowner"} {contact ? `· ${contact}` : ""}
                    </p>
                    <p>
                      <span className="inline-block w-16">To</span>
                      {site.email}
                    </p>
                    <p className="mt-1 text-graphite">
                      <span className="inline-block w-16 text-graphite/60">Subject</span>
                      Design enquiry — {[town[0], list(scope), budget[0]].filter(Boolean).join(", ")}
                    </p>
                  </div>
                  <div className="px-5 py-5">
                    <p className="display text-[1.35rem] leading-snug">{sentenceOf(true)}</p>
                    {message.trim() && <p className="mt-3 whitespace-pre-line text-[14.5px] leading-relaxed text-graphite/80">{message.trim()}</p>}
                    <div className="mt-5 flex flex-wrap gap-2 font-mono text-[10px] uppercase tracking-[0.1em]">
                      <span className="rounded-full bg-graphite px-2.5 py-1 text-vellum">{SEASON_TAG[season]}</span>
                      <span className={`rounded-full px-2.5 py-1 ${fit ? "bg-moss text-vellum" : "bg-vellum-3 text-graphite"}`}>{fit ? "Budget in range" : "Budget: talk it through"}</span>
                      <span className="rounded-full border border-graphite/25 px-2.5 py-1">
                        Call back within 1 working day
                        {site.showConceptBanner && <span className="ml-1.5 opacity-55">· sample</span>}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-5">
                  <button type="button" onClick={() => setSent(false)} className="ghost min-h-11 text-vellum/80">
                    Edit the note
                  </button>
                  <button type="button" onClick={reset} className="ghost min-h-11 text-vellum/80">
                    Start a new request
                  </button>
                  <span className="text-[12.5px] text-vellum/50">Nothing was sent. In the live site this goes to {site.name}, with a text alert.</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

const SEASON_TAG = { design: "Design season lead", order: "Late-winter lead", build: "Build season · for next year", outside: "Winter list" } as const;
