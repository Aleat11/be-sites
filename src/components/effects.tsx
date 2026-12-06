import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

/*
 * Fancy effects for the Be-Sites homepage — all original code, written for
 * this site. The ideas come from the Originkit clean-room recon in
 * ~/workspace/originkit-clone (names + patterns only, no Originkit source,
 * video, or assets were ever copied). Every effect respects
 * prefers-reduced-motion and renders real content in the HTML first, so
 * crawlers, screenshots, and no-JS readers still see the full page.
 */

/* ---------- Shimmer text: gradient sweep across a headline phrase ---------- */
export function ShimmerText({ children }: { children: ReactNode }) {
  return <span className="text-shimmer">{children}</span>;
}

/* ---------- Text morph: one word cycling into the next ---------- */
const MORPH_WORDS = [
  "roofers",
  "plumbers",
  "electricians",
  "HVAC pros",
  "remodelers",
  "landscapers",
];

export function TextMorph() {
  const reducedMotion = useReducedMotion();
  const [i, setI] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    const t = setInterval(() => setI((v) => (v + 1) % MORPH_WORDS.length), 2600);
    return () => clearInterval(t);
  }, [reducedMotion]);

  // Reduced motion (or no JS): static first word, still a complete sentence.
  if (reducedMotion) {
    return (
      <span>
        Built for <span className="font-medium text-foreground">{MORPH_WORDS[0]}</span>.
      </span>
    );
  }

  return (
    <span>
      Built for{" "}
      <span className="relative inline-block overflow-hidden align-bottom">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={MORPH_WORDS[i]}
            className="inline-block font-medium text-accent"
            initial={{ y: "110%", filter: "blur(6px)", opacity: 0 }}
            animate={{ y: "0%", filter: "blur(0px)", opacity: 1 }}
            exit={{ y: "-110%", filter: "blur(6px)", opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            {MORPH_WORDS[i]}
          </motion.span>
        </AnimatePresence>
      </span>
      .
    </span>
  );
}

/* ---------- Cursor rings: soft rings bloom where the pointer moves ----------
   Hero only, fine pointers (mouse/trackpad) only, stops when the hero is
   off-screen. One canvas, one rAF loop, rings fade out on their own. */
export function CursorRings() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const host = canvas.parentElement;
    if (!host) return;

    type Ring = { x: number; y: number; r: number; a: number };
    const rings: Ring[] = [];
    let raf = 0;
    let visible = true;
    let last = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      const rect = host.getBoundingClientRect();
      canvas.width = Math.max(1, rect.width * dpr);
      canvas.height = Math.max(1, rect.height * dpr);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const io = new IntersectionObserver(
      ([e]) => {
        if (e) visible = e.isIntersecting;
      },
      {
        threshold: 0,
      },
    );
    io.observe(host);

    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - last < 70) return; // one ring per 70ms keeps it calm
      last = now;
      const rect = host.getBoundingClientRect();
      rings.push({
        x: (e.clientX - rect.left) * dpr,
        y: (e.clientY - rect.top) * dpr,
        r: 6 * dpr,
        a: 0.55,
      });
      if (rings.length > 22) rings.shift();
    };
    host.addEventListener("pointermove", onMove);

    const tick = () => {
      raf = requestAnimationFrame(tick);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!visible || rings.length === 0) return;
      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i];
        if (!ring) continue;
        ring.r += 1.1 * dpr;
        ring.a *= 0.94;
        if (ring.a < 0.02) {
          rings.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(95, 211, 230, ${ring.a.toFixed(3)})`;
        ctx.lineWidth = 1.2 * dpr;
        ctx.stroke();
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", onMove);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

/* ---------- Coverflow: 3D fan of sample builds ----------
   Sample demos, honestly labelled — these are mockups made for outreach,
   not client work. Click a side card to centre it, arrows/dots to step. */
export type CoverflowItem = {
  img: string;
  trade: string;
  note: string;
  href: string;
};

export function Coverflow({ items }: { items: CoverflowItem[] }) {
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = items.length;

  useEffect(() => {
    if (reducedMotion || paused) return;
    const t = setInterval(() => setActive((v) => (v + 1) % n), 5500);
    return () => clearInterval(t);
  }, [reducedMotion, paused, n]);

  const go = (dir: 1 | -1) => setActive((v) => (v + dir + n) % n);

  // Shortest signed distance around the ring, so the fan wraps.
  const offsetOf = (i: number) => {
    let d = i - active;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  return (
    <div
      className="relative"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative mx-auto h-[380px] max-w-5xl [perspective:1400px] sm:h-[420px]">
        {items.map((item, i) => {
          const d = offsetOf(i);
          const abs = Math.abs(d);
          const isCenter = d === 0;
          return (
            <div
              key={item.href}
              aria-hidden={!isCenter}
              onClick={() => !isCenter && setActive(i)}
              className={`absolute left-1/2 top-1/2 w-[78%] max-w-[340px] cursor-pointer overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-float)] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:w-[340px] ${
                isCenter ? "cursor-default" : "hover:border-accent/50"
              }`}
              style={{
                transform: `translate(-50%, -50%) translateX(${d * 62}%) rotateY(${d * -32}deg) translateZ(${-abs * 140}px) scale(${1 - abs * 0.12})`,
                zIndex: 10 - abs,
                opacity: abs > 2 ? 0 : 1 - abs * 0.28,
                pointerEvents: abs > 2 ? "none" : "auto",
              }}
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={item.img}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                <span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white backdrop-blur-sm">
                  {item.trade}
                </span>
              </div>
              <div className="p-5">
                <p className="text-sm leading-relaxed text-muted-foreground">{item.note}</p>
                {isCenter ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={0}
                    className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-accent transition-colors hover:text-foreground"
                  >
                    View sample site
                    <span aria-hidden>→</span>
                  </a>
                ) : (
                  <span className="mt-4 inline-block text-sm font-medium text-muted-foreground">
                    View sample site →
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-2 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous sample"
          className="glass-soft flex h-10 w-10 items-center justify-center rounded-full text-lg text-foreground transition-transform duration-300 hover:scale-110"
        >
          ‹
        </button>
        <div className="flex items-center gap-2">
          {items.map((item, i) => (
            <button
              key={item.href}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show ${item.trade} sample`}
              aria-current={i === active}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === active ? "w-6 bg-accent" : "w-2 bg-muted-foreground/40 hover:bg-muted-foreground"
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next sample"
          className="glass-soft flex h-10 w-10 items-center justify-center rounded-full text-lg text-foreground transition-transform duration-300 hover:scale-110"
        >
          ›
        </button>
      </div>
    </div>
  );
}

/* ---------- Aurora blobs: slow-drifting colour behind the contact card ---------- */
export function AuroraBlobs() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="aurora-blob left-[8%] top-[-30%] h-[420px] w-[420px] bg-[oklch(0.84_0.15_196/22%)]" />
      <div className="aurora-blob right-[4%] top-[30%] h-[360px] w-[360px] bg-[oklch(0.75_0.18_300/16%)]" />
    </div>
  );
}
