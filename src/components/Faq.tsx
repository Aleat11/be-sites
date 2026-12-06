import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { GlassCard } from "./site";

export const faqs = [
  {
    q: "What is included in a website project?",
    a: "Every project is scoped around your business, services, proof, and inquiry process. You receive a clear written scope, agreed milestones, a fast mobile experience, and ownership at handoff. A 1-3 page website is a flat $850.",
  },
  {
    q: "How long does a website project take?",
    a: "Your written scope includes a clear timeline and milestones before work begins. Timing depends on the number of services, available content, and review rounds, so expectations are agreed upfront.",
  },
  {
    q: "Do I need to pay for hosting?",
    a: "Hosting is fast with unlimited bandwidth, so there are no surprise overage bills. You only pay ~$10/year for the domain, registered in your name so you own it outright.",
  },
  {
    q: "What is the Care Plan and do I need it?",
    a: "It's $79/month: hosting, security updates, monthly backups, one hour of content edits, uptime monitoring, and a quarterly refresh. It's optional. Clients who skip it usually end up with a site that quietly goes stale.",
  },
  {
    q: "How do payments work?",
    a: "You see a free live preview before you pay a dollar. After that, it is 50% deposit to start and the final 50% only after you approve your live site. You know what is due and when before the project begins.",
  },
  {
    q: "Will my site actually rank on Google?",
    a: "Your site is built so Google can find your business and match it to nearby searches: clear service pages, accurate business details, fast load times, and a Google Business Profile set up for local calls. Rankings depend on your market and competition, so we do not promise a position. What we control is a site that turns visits into calls and quote requests.",
  },
  {
    q: "Can I edit the site myself later?",
    a: "Yes. You get admin access and a short walkthrough video at handoff. If you'd rather not touch it, send edits to us on the Care Plan and they're done the same week.",
  },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-3xl space-y-3">
      {faqs.map((f, i) => {
        const isOpen = open === i;
        return (
          <GlassCard key={f.q} tilt={false} className="overflow-hidden">
            <button
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="group flex w-full items-center gap-4 px-5 py-5 text-left md:px-7"
            >
              <span className="font-mono text-[11px] text-accent">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="flex-1 font-display text-base font-medium tracking-tight transition-colors duration-300 group-hover:text-accent md:text-lg">
                {f.q}
              </span>
              <span
                className={`relative h-5 w-5 shrink-0 transition-transform duration-500 ${isOpen ? "rotate-[135deg]" : ""}`}
              >
                <span className="absolute left-0 top-1/2 h-px w-5 -translate-y-1/2 bg-foreground" />
                <span className="absolute left-1/2 top-0 h-5 w-px -translate-x-1/2 bg-foreground" />
              </span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                >
                  <p className="px-5 pb-6 pl-[3.4rem] text-sm leading-relaxed text-muted-foreground md:px-7 md:pl-[3.9rem]">
                    {f.a}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </GlassCard>
        );
      })}
    </div>
  );
}
