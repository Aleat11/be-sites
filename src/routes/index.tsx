import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense, useRef, useState, type FormEvent } from "react";
// Logo is a plain file in public/. The old Lovable asset.json import
// resolved to a /__l5e/ preview-proxy URL that 404s on Vercel.
const logo = { url: "/be-sites-logo.png" };
import { CursorGlow, Eyebrow, GlassCard, Kinetic, Reveal, Stat } from "@/components/site";
import { AuroraBlobs, Coverflow, CursorRings, ShimmerText, TextMorph, type CoverflowItem } from "@/components/effects";
import { Faq, faqs } from "@/components/Faq";

const Aquaria = lazy(() =>
  import("@/components/Aquaria").then((m) => ({ default: m.SafeAquaria })),
);

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Be-Sites: Websites for Home-Service Businesses" },
      {
        name: "description",
        content:
          "Be-Sites builds clear, fast websites for established home-service businesses. $850 flat for 1-3 page websites.",
      },
      { property: "og:title", content: "Be-Sites: Websites that turn local visits into inquiries" },
      {
        property: "og:description",
        content:
          "Clear, fast websites for established home-service businesses, with service pages, proof, and a tested inquiry process.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://sites.be-extraordinary.site/" },
      { property: "og:image", content: "https://sites.be-extraordinary.site/favicon.png" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "https://sites.be-extraordinary.site/favicon.png" },
    ],
    links: [
      { rel: "canonical", href: "https://sites.be-extraordinary.site/" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          name: "Be-Sites",
          url: "https://sites.be-extraordinary.site/",
          description:
            "Be-Sites builds clear, fast websites for established home-service businesses. $850 flat for 1-3 page websites.",
          email: "antwane.leater@be-extraordinary.site",
          telephone: "+1-213-650-6047",
          priceRange: "$850 - $1,799",
          areaServed: "United States",
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }),
      },
    ],
  }),
  component: Index,
});

const CONTACT_EMAIL = "antwane.leater@be-extraordinary.site";
const CONTACT_PHONE_DISPLAY = "(213) 650-6047";
const CONTACT_PHONE_HREF = "tel:+12136506047";
const LEAD_ENDPOINT = "https://be-sites-lead-form.vercel.app/api/submit";
const SUCCESS_MSG =
  "Request received. We will call you within one business day.";

const TRADES = [
  "Plumbing",
  "Electrical",
  "HVAC",
  "Roofing",
  "Landscaping",
  "Concrete",
  "Remodeling",
  "Handyman",
  "Tree Service",
  "Fencing",
  "Garage Doors",
  "Painting",
  "Pest Control",
  "Other trade",
];

const TIMELINES = [
  "ASAP, ready to start now",
  "Within 2 weeks",
  "Within a month",
  "Just researching",
];

const nav = [
  { label: "Work", href: "#work" },
  { label: "Process", href: "#process" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

const capabilities = [
  {
    n: "01",
    t: "Loads fast anywhere",
    d: "Your site loads fast on a phone with weak signal, so a customer standing in a driveway can call you before they give up and tap the next result.",
  },
  {
    n: "02",
    t: "Built to show up on Google",
    d: "Service pages and page titles written so Google can match your business to nearby searches for your trade and city.",
  },
  {
    n: "03",
    t: "Made for phones first",
    d: "Most customers find you on a phone. Your site is designed for the phone first, with tap to call and quote buttons where thumbs expect them.",
  },
  {
    n: "04",
    t: "Calls and quotes up front",
    d: "Click to call buttons and a short quote form sit where visitors look first, so asking for a job takes seconds.",
  },
  {
    n: "05",
    t: "Google profile tuned for calls",
    d: "Your Google Business Profile is set up with the right services, hours, photos, and service area, so nearby customers can call you straight from Google Maps.",
  },
  {
    n: "06",
    t: "See what is working",
    d: "You get simple reports that show how many people visited and called, so you know what your site is doing without guessing.",
  },
];

const process = [
  { k: "Start", d: "Text me your business name and trade. Get a live preview in 24 hours before you commit." },
  { k: "Build", d: "Your site is built around your services, photos, and service area. Most builds take days, not weeks." },
  { k: "Polish", d: "We test it on phones, check the speed, proof every page, and make sure the call and quote buttons work." },
  { k: "Launch", d: "Your domain is connected, your site is secured, and you get a short walkthrough video at handoff." },
];

const tiers = [
  {
    name: "Website Build",
    price: "$850",
    note: "1-3 pages, flat",
    highlight: true,
    cta: "Pay $425 deposit",
    href: "https://buy.stripe.com/aFabIU52D8Qm9cq9us9bO00",
    points: ["1-3 page custom website", "Proof and trust sections", "Tested inquiry process", "Fast mobile experience", "Written scope + milestones", "Ownership at handoff"],
  },
  {
    name: "Growth",
    price: "$1,799",
    note: "up to 8 pages",
    highlight: false,
    cta: "Pay $899.50 deposit",
    href: "https://buy.stripe.com/3cI9AMbr1feKaguayw9bO01",
    points: ["Up to 8 custom pages", "Everything in Website Build", "Blog and articles setup", "Advanced on-page SEO", "Review and referral funnels", "Quarterly strategy call"],
  },
  {
    name: "Care Plan",
    price: "$79",
    note: "per month",
    highlight: false,
    cta: "Start Care Plan",
    href: "https://buy.stripe.com/bJe3codz96IefAOdKI9bO02",
    points: ["Hosting + SSL managed", "Monthly backups", "1 hour of edits monthly", "Security updates", "Uptime monitoring", "Quarterly refresh"],
  },
];

const marquee = [
  "ROOFERS",
  "PLUMBERS",
  "ELECTRICIANS",
  "HVAC",
  "LANDSCAPERS",
  "CONCRETE",
  "REMODELERS",
  "CONTRACTORS",
];

// Sample builds: mockups made for outreach, not client work. Trade + city
// verified from each demo page's own title tag.
const PREVIEWS = "https://be-sites-previews-djprospect11-3280s-projects.vercel.app";
const samples: CoverflowItem[] = [
  {
    img: "/work/j-alvarado-roofing-hero.jpg",
    trade: "Roofing",
    note: "Roofing sample for a Quartz Hill contractor.",
    href: `${PREVIEWS}/j-alvarado-roofing.html`,
  },
  {
    img: "/work/lunas-plumbing-hero.jpg",
    trade: "Plumbing",
    note: "Plumbing sample for a Riverside shop.",
    href: `${PREVIEWS}/lunas-plumbing.html`,
  },
  {
    img: "/work/proair-hero.jpg",
    trade: "Heating & Air",
    note: "Heating and air sample for a Riverside company.",
    href: `${PREVIEWS}/proair.html`,
  },
  {
    img: "/work/maria-oscar-roofing-hero.jpg",
    trade: "Roofing",
    note: "Roofing sample for a Riverside crew.",
    href: `${PREVIEWS}/maria-oscar-roofing.html`,
  },
  {
    img: "/work/aftershock-electric-hero.jpg",
    trade: "Electrical",
    note: "Electrical sample for a Riverside company.",
    href: `${PREVIEWS}/aftershock-electric.html`,
  },
];

const inputCls =
  "glass-soft w-full rounded-xl px-5 py-3.5 text-sm outline-none transition-shadow duration-300 placeholder:text-muted-foreground focus:shadow-[0_0_0_2px_var(--color-ring)]";
const labelCls =
  "mb-1.5 block text-left font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground";

// Structural NANP check, mirrored on the server (api/submit) which is the
// real gate: 10 digits, area code can't start 0/1 or be an N11 code,
// exchange can't start 0/1, fictional 555-01xx range rejected.
function validNanpPhone(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.length === 11 && d.startsWith("1")) d = d.slice(1);
  if (d.length !== 10) return false;
  const npa = d.slice(0, 3);
  const nxx = d.slice(3, 6);
  const line = d.slice(6);
  if (!/^[2-9]/.test(npa)) return false;
  if (npa[1] === "1" && npa[2] === "1") return false;
  if (!/^[2-9]/.test(nxx)) return false;
  if (nxx === "555" && line >= "0100" && line <= "0199") return false;
  return true;
}

function QuoteForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");
  // Bot protection: time-on-page stamp. The server silently drops submits
  // that arrive faster than a human can fill the form (and any submit that
  // doesn't carry this stamp at all). Paired with the hidden faxNumber
  // honeypot below.
  const startedAt = useRef(Date.now());

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      businessName: String(fd.get("businessName") || ""),
      trade: String(fd.get("trade") || ""),
      phone: String(fd.get("phone") || ""),
      email: String(fd.get("email") || ""),
      timeline: String(fd.get("timeline") || ""),
      message: String(fd.get("message") || ""),
      faxNumber: String(fd.get("faxNumber") || ""),
      elapsedMs: Date.now() - startedAt.current,
    };
    if (!validNanpPhone(payload.phone)) {
      setError("Please enter a valid US phone number.");
      setStatus("error");
      return;
    }
    setStatus("sending");
    setError("");
    // Instant email backup (FormSubmit, same pattern as the Be Extraordinary
    // quiz): fires in parallel with the store submit, never blocks the form.
    // Skipped when the honeypot is filled. djprospect11@gmail.com is already
    // activated, so no setup click is needed.
    if (!payload.faxNumber) {
      fetch("https://formsubmit.co/ajax/djprospect11@gmail.com", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: `New Be-Sites lead: ${payload.businessName} (${payload.trade})`,
          _template: "table",
          business: payload.businessName,
          trade: payload.trade,
          phone: payload.phone,
          email: payload.email,
          timeline: payload.timeline,
          message: payload.message,
          source: "sites.be-extraordinary.site",
          date: new Date().toISOString(),
        }),
      }).catch((err) => console.warn("lead email backup error:", err));
    }
    try {
      const res = await fetch(LEAD_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && (data.ok || data.duplicate)) {
        setStatus("done");
      } else {
        setError(data.error || "Could not save your request. Please try again.");
        setStatus("error");
      }
    } catch {
      setError("Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <p className="mx-auto mt-10 max-w-md rounded-2xl border border-accent/40 bg-accent/10 px-6 py-5 text-sm leading-relaxed text-foreground">
        {SUCCESS_MSG}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto mt-10 grid max-w-2xl gap-4 text-left sm:grid-cols-2">
      <div>
        <label className={labelCls} htmlFor="qf-business">Business name *</label>
        <input id="qf-business" name="businessName" required placeholder="Acme Plumbing Co." className={inputCls} />
      </div>
      <div>
        <label className={labelCls} htmlFor="qf-trade">Trade *</label>
        <select id="qf-trade" name="trade" required defaultValue="" className={inputCls}>
          <option value="" disabled>Select your trade…</option>
          {TRADES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelCls} htmlFor="qf-phone">Phone *</label>
        <input id="qf-phone" name="phone" type="tel" required placeholder="(555) 123-4567" className={inputCls} />
      </div>
      <div>
        <label className={labelCls} htmlFor="qf-email">Email *</label>
        <input id="qf-email" name="email" type="email" required placeholder="you@business.com" className={inputCls} />
      </div>
      <div className="sm:col-span-2">
        <label className={labelCls} htmlFor="qf-timeline">When do you want to go live? *</label>
        <select id="qf-timeline" name="timeline" required defaultValue="" className={inputCls}>
          <option value="" disabled>Select…</option>
          {TIMELINES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label className={labelCls} htmlFor="qf-needs">What do you need? (optional)</label>
        <textarea
          id="qf-needs"
          name="message"
          rows={3}
          placeholder="Services, service area, anything we should know…"
          className={`${inputCls} resize-none`}
        />
      </div>
      {/* Honeypot: off-screen, never seen or filled by humans. Bots that
          fill every field trip it and get silently dropped server-side. */}
      <div
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px", top: "auto", width: "1px", height: "1px", overflow: "hidden" }}
      >
        <label htmlFor="qf-fax">Fax number</label>
        <input id="qf-fax" name="faxNumber" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      {status === "error" && (
        <p className="text-sm text-red-400 sm:col-span-2">{error}</p>
      )}
      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={status === "sending"}
          className="btn-sheen btn-glow w-full rounded-full bg-primary px-6 py-4 text-sm font-medium text-primary-foreground transition-transform duration-300 hover:scale-[1.02] disabled:opacity-60 sm:w-auto sm:px-10"
        >
          {status === "sending" ? "Sending…" : "Request my free prototype"}
        </button>
      </div>
    </form>
  );
}

function Index() {
  return (
    <div className="noise relative min-h-screen overflow-hidden pb-24 md:pb-0">
      {/* Full-page Aquaria background: fixed behind all content. 30% so the
          swarm reads everywhere without washing out small text and form
          fields (50% was too bright behind the pricing cards and quote
          form). Root has no bg of its own: body already carries
          --background, so the layer shows through everywhere. */}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[-1] opacity-30">
        <ClientOnly fallback={null}>
          <Suspense fallback={null}>
            <Aquaria />
          </Suspense>
        </ClientOnly>
      </div>
      <CursorGlow />

      {/* ---------- NAV ---------- */}
      <header className="fixed inset-x-0 top-0 z-40 px-4 pt-4">
        <nav className="glass mx-auto flex max-w-6xl items-center gap-6 rounded-full px-5 py-3">
          <a href="#top" className="flex items-center gap-2.5">
            <img src={logo.url} alt="Be-Sites logo" className="h-7 w-7 rounded-md object-cover" />
            <span className="font-display text-sm font-semibold tracking-tight">Be-Sites</span>
          </a>
          <ul className="ml-auto hidden items-center gap-7 text-sm text-muted-foreground md:flex">
            {nav.map((i) => (
              <li key={i.href}>
                <a href={i.href} className="transition-colors hover:text-foreground">
                  <Kinetic>{i.label}</Kinetic>
                </a>
              </li>
            ))}
          </ul>
          <a
            href={CONTACT_PHONE_HREF}
            className="hidden text-sm font-medium text-foreground transition-colors hover:text-accent lg:inline-flex"
          >
            {CONTACT_PHONE_DISPLAY}
          </a>
          <a
            href="#contact"
            className="btn-sheen ml-auto rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-transform duration-300 hover:scale-[1.04] md:ml-0"
          >
            Get Free Prototype
          </a>
        </nav>
      </header>

      {/* ---------- HERO ---------- */}
      <section id="top" className="relative min-h-[100svh] pb-24 pt-36">
        <div className="grid-bg absolute inset-0" aria-hidden />
        <CursorRings />

        <div className="relative z-10 mx-auto max-w-6xl px-5 text-center [text-shadow:0_2px_24px_var(--color-background)]">
          <Reveal>
            <Eyebrow>Websites for home-service businesses</Eyebrow>
          </Reveal>
          <Reveal delay={0.08}>
            <h1 className="mx-auto mt-7 max-w-5xl font-display text-[clamp(2.5rem,7vw,5.7rem)] font-semibold leading-[0.98] tracking-[-0.04em]">
              <span className="text-foreground">Fast Websites for Home-Service Pros. <ShimmerText>1 Job Pays for the Whole Site.</ShimmerText></span>
            </h1>
          </Reveal>
          <Reveal delay={0.16}>
            <div className="mx-auto mt-7 max-w-2xl space-y-3 text-balance text-base leading-relaxed text-foreground/80 md:text-lg">
              <p>
                Be-Sites builds fast websites for roofers, plumbers, HVAC, and electricians.
                One extra job can cover the full cost of your site.
              </p>
              <p className="text-sm text-foreground/70 md:text-base">
                <span className="font-medium text-foreground">$850 flat</span> for a 1-3 page
                website, live in 7 days. See a free preview of your site before you pay a dollar.
              </p>
              <p className="text-sm text-foreground/70 md:text-base">
                <TextMorph />
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.24}>
            <div className="mx-auto mt-10 flex max-w-xl flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <a
                href="#contact"
                className="btn-sheen btn-glow rounded-full bg-primary px-7 py-3.5 text-center text-sm font-medium text-primary-foreground transition-transform duration-300 hover:scale-[1.04]"
              >
                See a Free Prototype of Your Site
              </a>
              <a
                href={CONTACT_PHONE_HREF}
                className="rounded-full border border-border bg-background/40 px-7 py-3.5 text-center text-sm font-medium text-foreground backdrop-blur transition-transform duration-300 hover:scale-[1.04]"
              >
                Call or Text {CONTACT_PHONE_DISPLAY}
              </a>
            </div>
          </Reveal>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-background" />
      </section>

      {/* ---------- MARQUEE ---------- */}
      <div className="relative overflow-hidden border-y border-border py-5">
        <div className="marquee-track">
          {[...marquee, ...marquee].map((m, i) => (
            <span
              key={i}
              className="flex items-center gap-8 whitespace-nowrap px-8 font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground"
            >
              {m}
              <span className="h-1 w-1 rounded-full bg-accent" />
            </span>
          ))}
        </div>
      </div>

      {/* ---------- STATS ---------- */}
      <section className="mx-auto max-w-6xl px-5 py-24">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-3">
          {[
            { v: 850, p: "$", s: "", l: "Starter, flat pricing" },
            { v: 7, p: "", s: " days", l: "Deposit to go-live" },
            { v: 100, p: "", s: "%", l: "Mobile responsive" },
          ].map((s, i) => (
            <Reveal key={s.l} delay={i * 0.06}>
              <Stat value={s.v} prefix={s.p} suffix={s.s} label={s.l} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- WORK ---------- */}
      <section id="work" className="mx-auto max-w-6xl px-5 py-24">
        <Reveal x={-34} y={12}>
          <Eyebrow>Sample builds</Eyebrow>
          <h2 className="mt-6 max-w-2xl font-display text-accent text-[clamp(2rem,4.6vw,3.4rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
            See what your site could look like.
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
            Real mockups built for real trades. Click a card to bring it forward,
            then open the full page.
          </p>
        </Reveal>
        <Reveal delay={0.1} className="mt-14">
          <Coverflow items={samples} />
        </Reveal>
      </section>

      {/* ---------- CAPABILITIES ---------- */}
      <section id="capabilities" className="mx-auto max-w-6xl px-5 py-24">
        <Reveal x={-34} y={12}>
          <Eyebrow>What's under the hood</Eyebrow>
          <h2 className="mt-6 max-w-2xl font-display text-accent text-[clamp(2rem,4.6vw,3.4rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
            Every build ships with the things your competitors skipped.
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {capabilities.map((c, i) => (
            <Reveal key={c.n} delay={(i % 3) * 0.07}>
              <GlassCard className="h-full p-7">
                <span className="font-mono text-[11px] tracking-[0.2em] text-accent">{c.n}</span>
                <h3 className="mt-5 font-display text-xl font-medium tracking-tight">
                  <Kinetic>{c.t}</Kinetic>
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{c.d}</p>
              </GlassCard>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- PROCESS ---------- */}
      <section id="process" className="relative mx-auto max-w-6xl px-5 py-24">
        <Reveal x={34} y={12}>
          <Eyebrow>The process</Eyebrow>
          <h2 className="mt-6 max-w-2xl font-display text-accent text-[clamp(2rem,4.6vw,3.4rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
            Four steps. No agency theatre.
          </h2>
        </Reveal>
        <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-border md:grid-cols-4">
          {process.map((p, i) => (
            <Reveal key={p.k} delay={i * 0.08} className="h-full">
              <div className="group relative h-full bg-card/40 p-7 transition-colors duration-500 hover:bg-card">
                <span className="font-mono text-[11px] text-muted-foreground">
                  0{i + 1} /04
                </span>
                <h3 className="mt-6 font-display text-lg font-medium tracking-tight">{p.k}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.d}</p>
                <span className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-accent transition-transform duration-500 group-hover:scale-x-100" />
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- PRICING ---------- */}
      <section id="pricing" className="mx-auto max-w-6xl px-5 py-24">
        <Reveal x={-34} y={12}>
          <Eyebrow>Pricing</Eyebrow>
          <h2 className="mt-6 max-w-2xl font-display text-accent text-[clamp(2rem,4.6vw,3.4rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
            Flat prices. Written scope. No surprises.
          </h2>
        </Reveal>
        <Reveal delay={0.06} className="mt-10">
          <div className="rounded-2xl border border-accent/40 bg-accent/10 px-6 py-5 text-center">
            <p className="mx-auto max-w-3xl text-sm leading-relaxed text-foreground md:text-base">
              See a free live preview before you pay a dollar. 50% deposit to start, final 50%
              only after you approve your live site. Full domain and site ownership at launch.
              Zero agency lock-in.
            </p>
          </div>
        </Reveal>
        <div className="mx-auto mt-8 grid max-w-6xl gap-4 md:grid-cols-3">
          {tiers.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.08} className={`h-full ${t.highlight ? "electric-frame" : ""}`}>
              <GlassCard
                className={`pricing-card flex h-full flex-col p-8 ${t.highlight ? "shadow-[var(--shadow-glow)]" : ""}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-foreground/85">
                    {t.name}
                  </span>
                  {t.highlight && (
                    <span className="shrink-0 rounded-full bg-accent px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.15em] text-accent-foreground">
                      Popular
                    </span>
                  )}
                </div>
                <div className="mt-6">
                  <span className="block font-display text-5xl font-semibold tracking-[-0.04em]">
                    {t.price}
                  </span>
                  <span className="mt-1 block text-sm text-foreground/80">{t.note}</span>
                </div>
                <ul className="mt-8 space-y-3 text-[15px] leading-relaxed text-foreground/90">
                  {t.points.map((p) => (
                    <li key={p} className="flex items-start gap-3">
                      <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-accent" />
                      {p}
                    </li>
                  ))}
                </ul>
                <a
                  href={t.href}
                  target="_blank"
                  rel="noreferrer"
                  className={`btn-sheen mt-9 rounded-full px-5 py-3 text-center text-sm font-medium transition-transform duration-300 hover:scale-[1.03] ${
                    t.highlight
                      ? "btn-glow bg-primary text-primary-foreground"
                      : "glass-soft text-foreground"
                  }`}
                >
                  {t.cta}
                </a>
              </GlassCard>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section id="faq" className="mx-auto max-w-6xl px-5 py-24">
        <Reveal y={36} scale={0.97} className="text-center">
          <Eyebrow>Questions & answers</Eyebrow>
          <h2 className="mx-auto mt-6 max-w-2xl font-display text-accent text-[clamp(2rem,4.6vw,3.4rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
            Everything people ask before they say yes.
          </h2>
        </Reveal>
        <div className="mt-14">
          <Faq />
        </div>
      </section>

      {/* ---------- CONTACT ---------- */}
      <section id="contact" className="mx-auto max-w-6xl px-5 pb-32 pt-10">
        <Reveal y={42} scale={0.96}>
          <GlassCard tilt={false} className="overflow-hidden p-10 text-center md:p-20">
            <div className="grid-bg pointer-events-none absolute inset-0" aria-hidden />
            <AuroraBlobs />
            <div className="relative">
              <h2 className="mx-auto max-w-2xl font-display text-accent text-[clamp(2.1rem,5.5vw,4rem)] font-semibold leading-[0.98] tracking-[-0.04em]">
                Ready for a website that{" "}
                <span className="text-accent">brings in jobs?</span>
              </h2>
              <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-muted-foreground">
                Flat $850 for a 1-3 page site. Send your details and get a free preview before
                you commit.
              </p>
              <QuoteForm />
            </div>
          </GlassCard>
        </Reveal>
      </section>

      {/* ---------- FOOTER ---------- */}
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 md:flex-row md:items-center">
          <div className="flex items-center gap-2.5">
            <img src={logo.url} alt="Be-Sites" className="h-7 w-7 rounded-md object-cover" />
            <span className="font-display text-sm font-semibold tracking-tight">Be-Sites</span>
          </div>
          <a
            href={CONTACT_PHONE_HREF}
            className="text-xs text-muted-foreground transition-colors hover:text-foreground md:ml-auto"
          >
            {CONTACT_PHONE_DISPLAY}
          </a>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            {CONTACT_EMAIL}
          </a>
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Be-Sites. Built fast, built to be found.
          </p>
        </div>
      </footer>

      {/* ---------- STICKY MOBILE ACTION BAR ---------- */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/90 px-4 pb-[max(env(safe-area-inset-bottom),0.75rem)] pt-3 backdrop-blur md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-2 gap-3">
          <a
            href="#contact"
            className="btn-sheen rounded-full bg-primary px-4 py-3 text-center text-sm font-medium text-primary-foreground"
          >
            Get Free Prototype
          </a>
          <a
            href={CONTACT_PHONE_HREF}
            className="rounded-full border border-border bg-background/60 px-4 py-3 text-center text-sm font-medium text-foreground"
          >
            Call / Text Now
          </a>
        </div>
      </div>
    </div>
  );
}
