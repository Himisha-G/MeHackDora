import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Bot,
  HeartHandshake,
  Sparkle,
  Users,
  Leaf,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Fireflies } from "./Fireflies";

type Feature = {
  to: string;
  label: string;
  tagline: string;
  blurb: string;
  icon: LucideIcon;
  tone: "gold" | "mint" | "lilac" | "rose";
  items: string[];
};

const FEATURES: Feature[] = [
  {
    to: "/guidebot",
    label: "GuideBot",
    tagline: "THE LANTERN COTTAGE",
    blurb:
      "A steady companion for the heavier days. Ask anything, get grounding steps, gentle reframes and calming guidance whenever you need it.",
    icon: Bot,
    tone: "mint",
    items: [
      "Grounding exercises",
      "Gentle advice",
      "Coping toolkits",
      "Always awake",
    ],
  },
  {
    to: "/friendbot",
    label: "FriendBot",
    tagline: "The cosy porch",
    blurb:
      "No fixing, no advice — just a warm friend who listens. Vent, ramble, celebrate or sit in silence with someone who is happy you came by.",
    icon: HeartHandshake,
    tone: "rose",
    items: [
      "Pure listening",
      "Zero judgement",
      "Daily check-ins",
      "Cheerful company",
    ],
  },
  {
    to: "/activity-zone",
    label: "ActivityZone",
    tagline: "The domed workshop",
    blurb:
      "A little village workshop of soothing things to do with your hands, breath and imagination when the mind needs somewhere to go.",
    icon: Sparkle,
    tone: "lilac",
    items: [
      "Library of calm reads",
      "Writing & journaling",
      "Doodle & colouring challenges",
      "Yoga & light stretches",
      "Mindfulness & gratitude",
    ],
  },
  {
    to: "/connect",
    label: "Connect",
    tagline: "The lantern pagoda",
    blurb:
      "Where villagers gather. Share how your day went, read someone else's story and remember that nobody here is doing this alone.",
    icon: Users,
    tone: "gold",
    items: ["Village chat", "Share your day", "Kind replies", "Found company"],
  },
];

const toneBits: Record<
  Feature["tone"],
  {
    glow: string;
    chip: string;
    text: string;
    bg: string;
    border: string;
    shadow: string;
  }
> = {
  gold: {
    glow: "from-village-gold/30",
    chip: "bg-village-gold/90 text-village-ink",
    text: "text-village-gold",
    bg: "bg-village-gold",
    border: "border-village-gold/50",
    shadow: "shadow-[0_0_15px_var(--color-village-gold)]",
  },
  mint: {
    glow: "from-village-mint/30",
    chip: "bg-village-mint/90 text-village-ink",
    text: "text-village-mint",
    bg: "bg-village-mint",
    border: "border-village-mint/50",
    shadow: "shadow-[0_0_15px_var(--color-village-mint)]",
  },
  lilac: {
    glow: "from-village-lilac/30",
    chip: "bg-village-lilac/90 text-village-ink",
    text: "text-village-lilac",
    bg: "bg-village-lilac",
    border: "border-village-lilac/50",
    shadow: "shadow-[0_0_15px_var(--color-village-lilac)]",
  },
  rose: {
    glow: "from-village-rose/30",
    chip: "bg-village-rose/90 text-village-ink",
    text: "text-village-rose",
    bg: "bg-village-rose",
    border: "border-village-rose/50",
    shadow: "shadow-[0_0_15px_var(--color-village-rose)]",
  },
};

function Reveal({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        shown ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
      }`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export function FeatureSections({
  activeIsland,
  onActiveIslandChange,
}: {
  activeIsland?: string | null;
  onActiveIslandChange?: (id: string | null) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isJourneyVisible, setIsJourneyVisible] = useState(false);

  useEffect(() => {
    if (!onActiveIslandChange) return;

    // Observer for setting active island
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("data-feature-id");
            if (id) onActiveIslandChange(id);
          }
        });
      },
      { threshold: 0.55 }, // triggers when slightly more than half of the card is visible
    );

    document.querySelectorAll("[data-feature-id]").forEach((el) => {
      observer.observe(el);
    });

    // Observer to show/hide the progress UI only when in the features section
    const containerObserver = new IntersectionObserver(
      ([entry]) => {
        setIsJourneyVisible(entry.isIntersecting);
      },
      { threshold: 0, rootMargin: "-10% 0px -10% 0px" },
    );

    if (containerRef.current) {
      containerObserver.observe(containerRef.current);
    }

    return () => {
      observer.disconnect();
      containerObserver.disconnect();
    };
  }, [onActiveIslandChange]);

  const activeIndex = activeIsland
    ? FEATURES.findIndex((f) => f.to === activeIsland)
    : -1;
  const activeFeature = FEATURES[activeIndex];

  return (
    <section
      id="features"
      ref={containerRef}
      className="relative pb-24 overflow-hidden bg-gradient-to-b from-[#0f111a] via-[#0f1f1a] to-[#120c1d]"
    >
      {/* ambient stars / dust */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none mix-blend-screen"
        style={{
          backgroundImage:
            "radial-gradient(circle at center, #ffffff 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Ambient Fireflies */}
      <div className="absolute inset-0 opacity-30 pointer-events-none z-0">
        <Fireflies />
      </div>

      {/* soft fade from the artwork into the story below */}
      <div
        className="pointer-events-none h-32 bg-gradient-to-b from-village-ink to-transparent relative z-10"
        aria-hidden
      />

      {/* Journey Progress UI */}
      <div
        className={`sticky top-0 z-40 w-full bg-village-ink/90 backdrop-blur-md border-b border-village-cream/5 py-3 lg:bg-transparent lg:border-none lg:fixed lg:top-1/2 lg:-translate-y-1/2 lg:left-6 lg:w-32 xl:left-12 lg:h-auto flex flex-col items-center transition-all duration-700 pointer-events-none ${isJourneyVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4 lg:translate-y-4"}`}
      >
        <div className="flex lg:flex-col items-center gap-4 lg:gap-8 relative">
          {/* Glowing magic trail connecting line */}
          <div className="absolute top-1/2 left-2 right-2 h-[2px] bg-gradient-to-r from-transparent via-village-cream/30 to-transparent blur-[0.5px] lg:w-[2px] lg:h-[80%] lg:bg-gradient-to-b lg:left-1/2 lg:top-[10%] -z-10" />

          {/* Faint ambient leaves along the trail (desktop only) */}
          <div className="absolute hidden lg:block inset-0 pointer-events-none opacity-20 -z-20">
            <Leaf
              className="absolute -left-4 top-[15%] size-6 text-village-mint -rotate-45"
              strokeWidth={1}
            />
            <Leaf
              className="absolute -right-5 top-[40%] size-5 text-village-rose rotate-12"
              strokeWidth={1}
            />
            <Leaf
              className="absolute -left-5 top-[65%] size-7 text-village-lilac -rotate-12"
              strokeWidth={1}
            />
            <Leaf
              className="absolute -right-4 top-[85%] size-4 text-village-gold rotate-45"
              strokeWidth={1}
            />
          </div>

          {FEATURES.map((f, i) => {
            const isReached = activeIndex >= i;
            const bits = toneBits[f.tone];
            return (
              <div
                key={f.to}
                className={`size-2.5 rounded-full transition-all duration-700 ease-out z-10 ${isReached ? bits.bg : "bg-village-cream/20"} ${activeIsland === f.to ? "animate-pulse" : ""}`}
                style={{
                  boxShadow: isReached
                    ? `0 0 12px 2px var(--color-${f.tone === "gold" ? "village-gold" : "village-" + f.tone})`
                    : "none",
                  transform: activeIsland === f.to ? "scale(1.4)" : "scale(1)",
                }}
              />
            );
          })}
        </div>
        <div className="mt-2 lg:mt-8 font-display text-[10px] uppercase tracking-widest text-village-cream/60 h-4 transition-all duration-300">
          {activeFeature ? `Exploring ${activeFeature.label}` : ""}
        </div>
      </div>

      <div className="mx-auto w-full max-w-5xl px-5 lg:pl-32">
        <Reveal>
          <div className="text-center lg:text-left lg:ml-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-village-cream/25 bg-village-cream/10 px-4 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-village-cream/85 uppercase backdrop-blur-sm">
              <Sparkle className="size-3.5" /> Four islands, four kinds of
              comfort
            </span>
            <h2 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-village-cream sm:text-5xl">
              Wander a little further
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-village-cream/75 sm:text-base mx-auto lg:mx-0">
              Every cottage in the village holds something small and kind.
              Here&apos;s what waits behind each door.
            </p>
          </div>
        </Reveal>

        <div className="mt-14 space-y-12">
          {FEATURES.map((f, i) => {
            const bits = toneBits[f.tone];
            const isActive = activeIsland === f.to;

            return (
              <div key={f.to} data-feature-id={f.to} className="scroll-m-32">
                <Reveal delay={i * 60}>
                  <Link
                    to={f.to}
                    className={`group relative block overflow-hidden rounded-[2rem] border ${isActive ? bits.border : "border-village-cream/10"} bg-village-ink/40 p-6 backdrop-blur-xl transition-all duration-700 hover:-translate-y-1 hover:bg-village-ink/50 sm:p-9`}
                    style={{
                      boxShadow: isActive
                        ? `0 0 20px -5px var(--color-${f.tone === "gold" ? "village-gold" : "village-" + f.tone})`
                        : "none",
                    }}
                  >
                    {/* Active State Background Emphasis */}
                    <div
                      className={`pointer-events-none absolute inset-0 bg-gradient-to-tr ${bits.glow} to-transparent opacity-0 transition-opacity duration-1000 ${isActive ? "opacity-30" : ""}`}
                      aria-hidden
                    />

                    <div
                      className={`pointer-events-none absolute -right-16 -top-24 size-64 rounded-full bg-gradient-to-b ${bits.glow} to-transparent blur-2xl transition-opacity duration-500 ${isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100 sm:opacity-70"}`}
                      aria-hidden
                    />

                    <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start">
                      <span
                        className={`${isActive ? "village-bob" : "village-float"} grid size-14 shrink-0 place-items-center rounded-2xl ${bits.chip} transition-all duration-700 ${isActive ? bits.shadow : "shadow-[var(--glow-warm)]"}`}
                      >
                        <f.icon className="size-7" strokeWidth={2.3} />
                      </span>

                      <div className="min-w-0 flex-1">
                        <p
                          className={`font-display text-xs tracking-[0.2em] uppercase ${bits.text}`}
                        >
                          {f.tagline}
                        </p>
                        <h3 className="mt-1 font-display text-2xl font-extrabold text-village-cream sm:text-3xl">
                          {f.label}
                        </h3>
                        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-village-cream/75 sm:text-base">
                          {f.blurb}
                        </p>

                        <ul className="mt-5 flex flex-wrap gap-2">
                          {f.items.map((item) => (
                            <li
                              key={item}
                              className="rounded-full px-3 py-1 text-[11px] font-medium tracking-wide transition-colors duration-500"
                              style={{
                                backgroundColor: `color-mix(in oklch, var(--color-${f.tone === "gold" ? "village-gold" : "village-" + f.tone}) 15%, transparent)`,
                                color: "var(--color-village-cream)",
                              }}
                            >
                              {item}
                            </li>
                          ))}
                        </ul>

                        <span className="mt-6 inline-flex items-center gap-2 font-display text-sm font-bold text-village-cream">
                          Enter {f.label}
                          <ArrowRight
                            className={`size-4 transition-transform duration-300 ${isActive ? "translate-x-1" : "group-hover:translate-x-1"}`}
                          />
                        </span>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              </div>
            );
          })}
        </div>

        <Reveal>
          <p className="mt-16 text-center text-xs text-village-cream/55 lg:ml-6">
            A gentle companion, not a replacement for professional care. If
            you&apos;re in crisis, please reach out to a local helpline.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
