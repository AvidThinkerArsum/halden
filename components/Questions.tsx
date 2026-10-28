import type { ReactNode } from "react";
import { site } from "@/lib/site";
import { Sample } from "@/components/ui/Sample";

const QS: { q: string; a: ReactNode }[] = [
  {
    q: "What does the design cost, and what if I don’t build with you?",
    a: (
      <>
        {site.designFee}
        <Sample /> depending on the yard. The drawings are yours to keep either way. If we build it, the whole fee comes off the build price.
      </>
    ),
  },
  {
    q: "How long from the first call to a finished garden?",
    a: (
      <>
        Site walk within two weeks, design in {site.designWeeks}, permits and stone in February, crews from March. Most gardens drawn by January are lit by July.
      </>
    ),
  },
  {
    q: "Will the price change once you start digging?",
    a: "The drawing prices access, drainage, stone and haul-off before you sign anything. After that the only changes are ones you ask for, priced in writing first.",
  },
  {
    q: "Our yard is steep, soggy or full of roots. Is that a problem?",
    a: `That’s most yards on ${site.region}. Slopes get terraces, clay gets a drain line to daylight, and big trees get their root zones mapped before a single footing is placed.`,
  },
  {
    q: "Do you handle permits and engineering?",
    a: "Yes. Walls over 4' need an engineer and a permit in most Eastside cities. We file both and their cost is in the fixed price.",
  },
  {
    q: "What’s guaranteed?",
    a: (
      <>
        Five years on stone, walls and lighting, and any plant that fails in its first year is replaced once
        <Sample />.
      </>
    ),
  },
  {
    q: "What’s the smallest project you take on?",
    a: "Usually around $15k. Below that we’ll still pick up the phone, tell you who’s a better fit, and what to do first so the next step costs less.",
  },
];

/** The questions people ask on the site walk, answered before they have to book one. */
export function Questions() {
  return (
    <section id="questions" data-nav="light" className="relative bg-vellum-2 text-graphite">
      <div className="mx-auto grid max-w-[1500px] grid-cols-1 gap-10 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:px-10 lg:py-28">
        <div className="lg:col-span-4">
          <p className="eyebrow text-cedar">Before you ask</p>
          <h2 className="display mt-6 text-[2.5rem] sm:text-5xl lg:text-[3.6rem]">
            Fair questions, <em>straight answers.</em>
          </h2>
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-graphite/70">The ones we hear on every site walk. Anything else, put it in the note below.</p>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          {QS.map(({ q, a }, i) => (
            <details key={q} className="group border-t border-graphite/20 last:border-b" open={i === 0}>
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-4 text-[17px] font-medium leading-snug outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cedar [&::-webkit-details-marker]:hidden">
                {q}
                <span aria-hidden className="relative h-3 w-3 shrink-0">
                  <span className="absolute inset-x-0 top-1/2 h-px bg-current" />
                  <span className="absolute inset-y-0 left-1/2 w-px bg-current transition-transform duration-300 group-open:scale-y-0" />
                </span>
              </summary>
              <p className="max-w-2xl pb-6 text-[15.5px] leading-relaxed text-graphite/75">{a}</p>
            </details>
          ))}
          <a href="#reserve" className="pill mt-10 min-h-11">
            Start with a design <span aria-hidden>↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
