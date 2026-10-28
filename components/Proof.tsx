import { site } from "@/lib/site";
import { Sample } from "@/components/ui/Sample";

/** The track record, straight after the drawing: the numbers a homeowner asks about first. */
export function Proof() {
  const r = site.reviews[2] ?? site.reviews[0];
  return (
    <section aria-labelledby="proof-h" data-nav="light" className="paper relative border-b border-graphite/10 text-graphite">
      <div className="mx-auto max-w-[1500px] px-5 py-14 sm:px-8 lg:px-10 lg:py-16">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="proof-h" className="eyebrow text-cedar">
            The record so far
          </h2>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-graphite/50">Sample figures for a fictional firm</p>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
          {site.proof.map((p) => (
            <li key={p.label} className="border-t border-graphite/20 pt-4">
              <p className="display whitespace-nowrap text-[2.2rem] leading-none sm:text-[3rem]">
                {p.figure}
                <Sample force />
              </p>
              <p className="mt-2 max-w-[16rem] text-[13.5px] leading-snug text-graphite/70">{p.label}</p>
            </li>
          ))}
        </ul>
        <figure className="mt-12 grid grid-cols-1 gap-4 border-t border-graphite/15 pt-8 md:grid-cols-12">
          <figcaption className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-graphite/55 md:col-span-3">
            Sample review
            <br />
            {r.who}
          </figcaption>
          <blockquote className="display text-[1.5rem] leading-snug md:col-span-9 sm:text-[1.9rem]">“{r.quote}”</blockquote>
        </figure>
      </div>
    </section>
  );
}
