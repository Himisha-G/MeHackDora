import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  HeartHandshake,
  MessageCircleHeart,
  Moon,
  Palette,
  Quote,
  Sparkles,
  Users,
} from "lucide-react";

// TODO: adjust the import to match your actual Fireflies.tsx export (named vs default)
// and whatever props it accepts (count, density, className, etc).
import { Fireflies } from "./Fireflies";

type FeatureSectionsProps = {
  activeIsland: string | null;
  onActiveIslandChange: (island: string | null) => void;
};

/* =========================================================
   DESIGN TOKENS
   A hand-picked palette instead of raw Tailwind defaults.
   Each "waypoint" on the path gets its own lantern color.
   ========================================================= */

const TOKENS = {
  night: "#0a0d1b",
  cream: "#f4efe3",
  lantern: "#e8a659",
};

const features = [
  {
    id: "guidebot",
    href: "/guidebot",
    eyebrow: "WHEN YOU NEED TO BE UNDERSTOOD",
    title: "A place to put your feelings into words.",
    description:
      "GuideBot listens without judgment, validates what you're feeling, and helps you understand what might be weighing on you — then gently guides you toward what you can do next.",
    tagline: "Talk it out. Understand it. Take the next step.",
    icon: MessageCircleHeart,
    hue: "#8fbfa3",
  },
  {
    id: "friendbot",
    href: "/friendbot",
    eyebrow: "WHEN YOU DON'T NEED ADVICE",
    title: "Sometimes you just need a friend.",
    description:
      "When you're tired of being told to look on the bright side, you don't need another lecture. You need someone to yap with, laugh with, complain to, or simply sit beside you.",
    tagline: "No fixing. No lectures. Just a little company.",
    icon: HeartHandshake,
    hue: "#d98f95",
  },
  {
    id: "activity",
    href: "/activity-zone",
    eyebrow: "WHEN YOU NEED A LITTLE DISTRACTION",
    title: "Make something. Write something. Feel something.",
    description:
      "Sometimes the easiest way to make space in your mind is to put something else onto the page.",
    tagline: "A little space for your thoughts and your creativity.",
    icon: Palette,
    hue: "#a995c9",
  },
  {
    id: "connect",
    href: "/connect",
    eyebrow: "WHEN YOU CRAVE REAL CONNECTION",
    title: "Somewhere out there, someone gets it.",
    description:
      "Sometimes what we really need isn't an AI, an activity, or advice. It's another human being.",
    tagline: "No names. No profiles. No pretending. Just two humans talking.",
    icon: Users,
    hue: "#e8a659",
  },
];

/** Converts a hex color to an rgba() string. Used instead of dynamic
 *  Tailwind arbitrary-value classes, which the JIT compiler can't see
 *  at build time when the color comes from a JS variable. */
function withAlpha(hex: string, alpha: number) {
  const clean = hex.replace("#", "");
  const bigint = parseInt(clean, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/* =========================================================
   NIGHT ATMOSPHERE
   ========================================================= */

function NightAtmosphere() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {/* Solid dark blue-to-black base instead of a stretched photo */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, #05070f 0%, #0a0f1f 35%, #070a15 70%, #030408 100%)",
        }}
      />

      {/* Faint indigo glow near the top for depth, nothing photographic */}
      <div className="absolute left-1/2 top-[-10%] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-indigo-500/[0.08] blur-[130px]" />

      {/* Layer the fireflies twice, offset, for a denser field without editing Fireflies.tsx itself */}
      <Fireflies />
      <div className="opacity-70">
        <Fireflies />
      </div>

      <div className="absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-t from-black/40 via-transparent to-transparent" />
    </div>
  );
}

export function FeatureSections({
  activeIsland,
  onActiveIslandChange,
}: FeatureSectionsProps) {
  return (
    <section
      className="relative overflow-hidden text-village-cream"
      style={{ backgroundColor: TOKENS.night }}
    >
      <NightAtmosphere />

      {/* =========================================================
          INTRODUCTION
          ========================================================= */}

      <section className="relative px-6 pb-24 pt-24 sm:px-10 sm:pb-32 sm:pt-32">
        <div
          className="pointer-events-none absolute left-1/2 top-0 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-violet-300/[0.05] blur-3xl"
          aria-hidden
        />

        <div className="relative mx-auto max-w-3xl text-center">
          <div
            className="mb-7 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] backdrop-blur-sm"
            style={{
              borderColor: withAlpha(TOKENS.lantern, 0.3),
              backgroundColor: withAlpha(TOKENS.lantern, 0.08),
              color: withAlpha(TOKENS.lantern, 0.9),
            }}
          >
            <Moon className="size-3.5" />
            Why Ananda exists
          </div>

          <h2 className="font-lantern-display text-4xl font-medium leading-[1.1] tracking-tight text-village-cream sm:text-5xl lg:text-[3.75rem]">
            Sometimes, you don&apos;t need
            <span
              className="block italic"
              style={{ color: withAlpha(TOKENS.cream, 0.6) }}
            >
              to fix anything.
            </span>
          </h2>

          {/* Editorial pull-quote block, in place of three stacked paragraphs */}
          <div className="mx-auto mt-12 max-w-xl text-left">
            <div
              className="flex flex-col gap-6 border-l pl-6 sm:pl-8"
              style={{ borderColor: withAlpha(TOKENS.lantern, 0.25) }}
            >
              <p className="font-lantern-body text-base leading-8 text-village-cream/60 sm:text-lg">
                We asked people what they do when they&apos;re sad,
                overwhelmed, or simply tired from life.
              </p>
              <p className="font-lantern-body text-base leading-8 text-village-cream/60 sm:text-lg">
                Surprisingly, many told us they sleep — not because
                they&apos;re tired, but because sleep feels like an escape.
              </p>
              <p className="font-lantern-body text-base leading-8 text-village-cream/60 sm:text-lg">
                Others told us they just wanted someone to talk to. Someone
                who wouldn&apos;t judge, lecture, or try to fix them. Someone
                who would simply understand.
              </p>
            </div>

            <div className="mt-8 flex items-start gap-3">
              <Quote
                className="mt-1 size-5 shrink-0"
                style={{ color: withAlpha(TOKENS.lantern, 0.8) }}
                fill={withAlpha(TOKENS.lantern, 0.15)}
              />
              <p className="font-lantern-display text-xl font-medium text-village-cream/90 sm:text-2xl">
                So we built Ananda.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          THE LANTERN PATH — four ways of comfort
          ========================================================= */}

      <section className="relative px-6 pb-16 sm:px-10">
        <div className="mx-auto max-w-5xl">
          <div className="mb-20 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-village-cream/40">
              Four little places
            </p>
            <h3 className="mt-3 font-lantern-display text-3xl font-medium tracking-tight text-village-cream sm:text-4xl">
              Four different kinds of comfort.
            </h3>
          </div>

          <div className="relative">
            {/* the path itself — a dashed trail down the middle, desktop only */}
            <div
              className="pointer-events-none absolute left-1/2 top-0 hidden h-full w-px -translate-x-1/2 md:block"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(to bottom, rgba(244,239,227,0.22) 0 6px, transparent 6px 16px)",
              }}
            >
              {/* a small light that drifts endlessly down the path */}
              <div
                className="absolute left-1/2 size-2 -translate-x-1/2 rounded-full animate-[path-walk_16s_ease-in-out_infinite]"
                style={{
                  backgroundColor: TOKENS.lantern,
                  boxShadow: `0 0 12px 4px ${withAlpha(TOKENS.lantern, 0.5)}`,
                }}
              />
            </div>

            <div className="space-y-12 md:space-y-6">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                const isActive = activeIsland === feature.id;
                const isEven = index % 2 === 0;

                return (
                  <div
                    key={feature.id}
                    className={`relative md:flex md:items-center ${
                      isEven ? "md:flex-row" : "md:flex-row-reverse"
                    }`}
                  >
                    {/* lantern marker on the path, desktop only */}
                    <div className="absolute left-1/2 top-10 z-10 hidden -translate-x-1/2 md:block">
                      <div
                        className="flex size-11 items-center justify-center rounded-full border-2 backdrop-blur-sm"
                        style={{
                          borderColor: withAlpha(feature.hue, 0.6),
                          backgroundColor: TOKENS.night,
                          boxShadow: `0 0 0 6px ${TOKENS.night}, 0 0 20px ${withAlpha(
                            feature.hue,
                            0.35
                          )}`,
                        }}
                      >
                        <Icon
                          className="size-4"
                          style={{ color: feature.hue }}
                        />
                      </div>
                    </div>

                    <div className="md:w-1/2" />

                    <div
                      className={`md:w-1/2 ${isEven ? "md:pl-14" : "md:pr-14"}`}
                    >
                      <Link
                        to={feature.href}
                        onMouseEnter={() => onActiveIslandChange(feature.id)}
                        onMouseLeave={() => onActiveIslandChange(null)}
                        className="group block relative overflow-hidden rounded-[1.75rem] border p-7 backdrop-blur-[2px] transition-all duration-500 sm:p-8"
                        style={{
                          borderColor: isActive
                            ? withAlpha(feature.hue, 0.4)
                            : "rgba(244,239,227,0.08)",
                          backgroundColor: isActive
                            ? withAlpha(feature.hue, 0.07)
                            : "rgba(244,239,227,0.035)",
                          transform: isActive
                            ? "translateY(-4px)"
                            : "translateY(0)",
                        }}
                      >
                        <div
                          className="mb-5 flex size-11 items-center justify-center rounded-2xl border md:hidden"
                          style={{
                            borderColor: withAlpha(feature.hue, 0.3),
                            backgroundColor: withAlpha(feature.hue, 0.1),
                            color: feature.hue,
                          }}
                        >
                          <Icon className="size-5" />
                        </div>

                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-village-cream/40">
                          {feature.eyebrow}
                        </p>

                        <h4 className="mt-3 font-lantern-display text-2xl font-medium leading-tight text-village-cream sm:text-[1.7rem]">
                          {feature.title}
                        </h4>

                        <p className="mt-4 font-lantern-body text-sm leading-7 text-village-cream/55 sm:text-[15px]">
                          {feature.description}
                        </p>

                        <div
                          className="mt-6 text-sm font-medium"
                          style={{ color: withAlpha(feature.hue, 0.95) }}
                        >
                          {feature.tagline}
                        </div>

                        <div className="mt-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-village-cream/35 transition-all duration-300 group-hover:gap-3 group-hover:text-village-cream/70">
                          Explore this island
                          <ArrowRight className="size-3.5" />
                        </div>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          ACTIVITY ZONE — TWO EXPERIENCES
          ========================================================= */}

      <section className="relative px-6 py-28 sm:px-10 sm:py-36">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-village-cream/40">
              Inside ActivityZone
            </p>
            <h3 className="mt-3 font-lantern-display text-3xl font-medium text-village-cream sm:text-4xl">
              Make something. Write something.
            </h3>
            <p className="mt-5 font-lantern-body text-sm leading-7 text-village-cream/50 sm:text-base">
              Sometimes the easiest way to make a little space in your mind is
              to put something else onto the page.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {[
              {
                title: "Library of Thoughts",
                href: "/notes",
                copy: "A private little corner for everything that's been on your mind. Journal about your day, leave yourself a note, or simply write without worrying about how it sounds.",
                foot: "A quiet place for your thoughts.",
                icon: BookOpen,
                hue: "#a995c9",
              },
              {
                title: "Draw With a Stranger",
                href: "/coloring",
                copy: "Pick up a color and create something alongside someone you've never met. You don't need to share your name, your story, or anything about yourself. Just make something together.",
                foot: "Two strangers. One little drawing.",
                icon: Palette,
                hue: "#d98f95",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.title}
                  to={card.href}
                  className="group block rounded-[1.75rem] border p-8 backdrop-blur-[2px] transition-all duration-500 hover:-translate-y-1 sm:p-10"
                  style={{
                    borderColor: "rgba(244,239,227,0.08)",
                    backgroundColor: "rgba(244,239,227,0.035)",
                  }}
                >
                  <div
                    className="flex size-12 items-center justify-center rounded-2xl border transition-transform duration-500 group-hover:scale-105"
                    style={{
                      borderColor: withAlpha(card.hue, 0.3),
                      backgroundColor: withAlpha(card.hue, 0.1),
                      color: card.hue,
                    }}
                  >
                    <Icon className="size-5" />
                  </div>

                  <h4 className="mt-7 font-lantern-display text-2xl font-medium text-village-cream">
                    {card.title}
                  </h4>

                  <p className="mt-4 font-lantern-body text-sm leading-7 text-village-cream/55">
                    {card.copy}
                  </p>

                  <div
                    className="mt-7 flex items-center justify-between text-sm font-medium"
                    style={{ color: withAlpha(card.hue, 0.9) }}
                  >
                    <span>{card.foot}</span>
                    <span className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-village-cream/40 transition-all group-hover:text-village-cream/80">
                      Open <span>→</span>
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          <p className="mt-10 text-center font-lantern-display text-lg font-medium italic text-village-cream/55">
            A small reminder that you&apos;re not alone.
          </p>
        </div>
      </section>

      {/* =========================================================
          CONNECT — EMOTIONAL CLOSING
          ========================================================= */}

      <section className="relative px-6 pb-32 pt-20 sm:px-10 sm:pb-44">
        <div className="mx-auto max-w-3xl text-center">
          <div
            className="mx-auto flex size-16 items-center justify-center rounded-3xl border"
            style={{
              borderColor: withAlpha(TOKENS.lantern, 0.3),
              backgroundColor: withAlpha(TOKENS.lantern, 0.1),
              color: TOKENS.lantern,
            }}
          >
            <Users className="size-7" />
          </div>

          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-village-cream/40">
            When you crave real connection
          </p>

          <h3 className="mt-4 font-lantern-display text-4xl font-medium leading-tight text-village-cream sm:text-5xl lg:text-[3.5rem]">
            Somewhere out there,
            <span className="block italic text-village-cream/60">
              someone gets it.
            </span>
          </h3>

          <div className="mx-auto mt-8 max-w-xl space-y-5 font-lantern-body text-sm leading-7 text-village-cream/55 sm:text-base">
            <p>
              Sometimes what we really need isn&apos;t an AI, an activity, or
              advice. It&apos;s another human being.
            </p>
            <p>
              Connect lets you talk to a complete stranger without revealing
              who you are. Share what&apos;s on your mind, listen to someone
              else&apos;s story, and remember that behind every screen is
              another person trying to get through their own day.
            </p>
          </div>

          <div
            className="mx-auto mt-10 inline-flex max-w-xl items-center gap-3 rounded-full border px-6 py-3 text-sm font-medium backdrop-blur-sm"
            style={{
              borderColor: "rgba(244,239,227,0.1)",
              backgroundColor: "rgba(244,239,227,0.04)",
              color: "rgba(244,239,227,0.75)",
            }}
          >
            <Sparkles
              className="size-4"
              style={{ color: withAlpha(TOKENS.lantern, 0.75) }}
            />
            No names. No profiles. No pretending. Just two humans talking.
          </div>
        </div>
      </section>

      {/* =========================================================
          ENDING
          ========================================================= */}

      <section className="relative px-6 pb-24 text-center sm:px-10">
        <div className="mx-auto max-w-2xl">
          <p className="font-lantern-display text-2xl font-medium italic text-village-cream/80 sm:text-3xl">
            There&apos;s always a little place to land.
          </p>
          <p className="mt-4 text-sm text-village-cream/35">Welcome to Ananda.</p>
        </div>
      </section>

      {/* =========================================================
          FONTS & ANIMATIONS
          ========================================================= */}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400;1,9..144,500&family=Karla:wght@400;500&display=swap');

        .font-lantern-display {
          font-family: 'Fraunces', ui-serif, Georgia, serif;
          font-optical-sizing: auto;
        }

        .font-lantern-body {
          font-family: 'Karla', ui-sans-serif, system-ui, sans-serif;
        }

        @keyframes path-walk {
          0% { top: 2%; opacity: 0; }
          8% { opacity: 1; }
          92% { opacity: 1; }
          100% { top: 97%; opacity: 0; }
        }

        @media (prefers-reduced-motion: reduce) {
          [class*="animate-"] {
            animation: none !important;
          }
        }
      `}</style>
    </section>
  );
}
