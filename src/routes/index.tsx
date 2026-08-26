import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Bot, HeartHandshake, Sparkle, Users } from "lucide-react";
import villageAsset from "@/assets/village.png";
import { Hotspot } from "@/components/village/Hotspot";
import { Fireflies } from "@/components/village/Fireflies";
import { StarTrail } from "@/components/village/StarTrail";
import { FeatureSections } from "@/components/village/FeatureSections";
import { ScrollToExplore } from "@/components/village/ScrollToExplore";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ananda — A calm world for your mind" },
      {
        name: "description",
        content:
          "Explore a gentle village of four islands: GuideBot, FriendBot, ActivityZone and Connect — chat, journal, stretch and share.",
      },
      { property: "og:title", content: "Ananda" },
      {
        property: "og:description",
        content:
          "Four islands for calmer days: GuideBot, FriendBot, ActivityZone and Connect.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VillageHome,
});

function VillageHome() {
  const frameRef = useRef<HTMLDivElement>(null);

  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);
  const [isExploring, setIsExploring] = useState(false);
  const [activeIsland, setActiveIsland] = useState<string | null>(null);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();

      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;

      setTilt({
        x: px,
        y: py,
      });
    };

    const onLeave = () => {
      setTilt({ x: 0, y: 0 });
    };

    const onScroll = () => {
      setScrollY(window.scrollY);
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });

    onScroll();

    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <main className="relative min-h-screen bg-village-ink">
      <StarTrail />

      {/* =========================================================
          HERO
          ========================================================= */}
      <section
        ref={frameRef}
        className="
          relative
          isolate
          grid
          min-h-[115vh]
          w-full
          place-items-center
          overflow-hidden
        "
      >
        {/* =======================================================
            VILLAGE ARTWORK

            Kept almost exactly the same as your original.
            ======================================================= */}
        <div
          className="
            absolute
            transition-transform
            duration-[800ms]
            ease-out
            will-change-transform
          "
          style={{
            width: "max(100vw, 150vh)",
            height: "max(66.67vw, 100vh)",
            transform: `
              scale(
                ${
                  1.05 +
                  (isExploring ? 0.03 : 0) +
                  Math.min(scrollY * 0.00015, 0.08)
                }
              )
              translate3d(
                ${tilt.x * -20}px,
                ${
                  tilt.y * -14 +
                  (isExploring ? -15 : 0) +
                  scrollY * 0.08
                }px,
                0
              )
            `,
          }}
        >
          <img
            src={villageAsset}
            alt="Illustrated village of floating islands with cottages, a great tree, waterfalls and a lantern-lit pagoda at sunset"
            className="absolute inset-0 size-full object-cover"
          />

          {/* Existing subtle image shading */}
          <div
            className="
              absolute
              inset-0
              bg-gradient-to-b
              from-village-ink/45
              via-transparent
              to-village-ink/45
            "
            aria-hidden
          />

          <Fireflies />

          {/* =====================================================
              HOTSPOTS
              ===================================================== */}
          <div className="absolute inset-0 z-30">
            <Hotspot
              to="/guidebot"
              label="GuideBot"
              caption="A steady companion for the heavier days."
              icon={Bot}
              tone="mint"
              x={23}
              y={34}
            />

            <Hotspot
              to="/connect"
              label="Connect"
              caption="The Lantern Pagoda. Where villagers gather and share."
              icon={Users}
              tone="amber"
              x={72}
              y={24}
            />

            <Hotspot
              to="/friendbot"
              label="FriendBot"
              caption="A warm friend who just listens"
              icon={HeartHandshake}
              tone="rose"
              x={26}
              y={66}
              delay={800}
            />

            <Hotspot
              to="/activity-zone"
              label="ActivityZone"
              caption="Read, journal, doodle, stretch, breathe"
              icon={Sparkle}
              tone="lilac"
              x={73}
              y={65}
              delay={1200}
            />
          </div>
        </div>

        {/* =======================================================
            HEADER
            ======================================================= */}
        <header
          className="
            village-rise
            absolute
            inset-x-0
            top-0
            z-50
            pointer-events-none
            flex
            flex-col
            items-center
            px-4
            pt-7
            text-center
            sm:pt-10
          "
        >
          <span
            className="
              mb-3
              inline-flex
              items-center
              gap-2
              rounded-full
              bg-village-cream/85
              px-4
              py-1.5
              text-xs
              font-semibold
              tracking-wide
              text-village-ink
              uppercase
            "
          >
            <Sparkle className="size-3.5" />
            A gentle place to land
          </span>

          <h1
            className="
              village-shimmer
              font-display
              text-4xl
              font-extrabold
              tracking-tight
              text-village-cream
              drop-shadow-[0_3px_14px_oklch(0.2_0.05_265/0.85)]
              sm:text-6xl
              lg:text-7xl
            "
          >
            Ananda
          </h1>

          <p
            className="
              mt-3
              max-w-xl
              text-sm
              text-village-cream/90
              drop-shadow
              sm:text-base
            "
          >
            Wander the islands. Tap a home to open its world.
          </p>
        </header>

        {/* =======================================================
            SCROLL TO EXPLORE
            ======================================================= */}
        <div
          className="absolute inset-x-0 bottom-10 z-50"
          style={{
            opacity: Math.max(1 - scrollY / 300, 0),
            transition: "opacity 0.4s ease-out",
          }}
        >
          <ScrollToExplore
            activeIsland={activeIsland}
            onExplore={() => {
              setIsExploring(true);

              setTimeout(() => {
                setIsExploring(false);
              }, 1000);
            }}
          />
        </div>

        {/* =======================================================
            🌙 CLEAN VILLAGE → NIGHT TRANSITION

            IMPORTANT:
            There is intentionally NO blur here.

            The village stays crisp and beautiful until the
            bottom, where it simply fades into the same dark
            background as the next section.
            ======================================================= */}
        <div
          className="
            pointer-events-none
            absolute
            inset-x-0
            bottom-0
            z-40
            h-[330px]
            bg-gradient-to-b
            from-transparent
            via-village-ink/35
            to-village-ink
          "
          aria-hidden
        />

        {/* A very subtle second layer to make the actual boundary
            completely disappear without creating fog. */}
        <div
          className="
            pointer-events-none
            absolute
            inset-x-0
            bottom-0
            z-40
            h-[120px]
            bg-gradient-to-b
            from-transparent
            to-village-ink
          "
          aria-hidden
        />
      </section>

      {/* =========================================================
          STORY + FEATURE SECTIONS
          ========================================================= */}
      <FeatureSections
        activeIsland={activeIsland}
        onActiveIslandChange={setActiveIsland}
      />
    </main>
  );
}