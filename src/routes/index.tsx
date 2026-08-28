import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Bot, HeartHandshake, Sparkle, Users, Loader2 } from "lucide-react";
import villageAsset from "@/assets/village.png";
import { Hotspot } from "@/components/village/Hotspot";
import { Fireflies } from "@/components/village/Fireflies";
import { StarTrail } from "@/components/village/StarTrail";
import { FeatureSections } from "@/components/village/FeatureSections";
import { ScrollToExplore } from "@/components/village/ScrollToExplore";
import { useAuth } from "@/contexts/AuthContext";
import { VillageGate } from "@/components/auth/VillageGate";
import { ProfilePill } from "@/components/auth/ProfilePill";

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
  const { isAuthenticated, isLoading } = useAuth();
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
      setTilt({ x: px, y: py });
    };
    const onLeave = () => setTilt({ x: 0, y: 0 });
    const onScroll = () => setScrollY(window.scrollY);

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });

    // Initial check
    onScroll();

    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
    };
  }, [isAuthenticated]);

  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#0a0d18] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="size-8 animate-spin text-amber-400" />
          <span className="text-sm text-white/70 font-medium">Entering Ananda Sanctuary...</span>
        </div>
      </main>
    );
  }

  // Gate the village until authenticated with Google
  if (!isAuthenticated) {
    return <VillageGate />;
  }

  return (
    <main className="min-h-screen bg-village-ink relative">
      <StarTrail />

      <section
        ref={frameRef}
        className="relative isolate grid min-h-screen w-full place-items-center overflow-hidden"
      >
        {/* Stage keeps the artwork's 3:2 ratio so each hotspot stays on its island */}
        <div
          className="absolute transition-transform duration-[800ms] ease-out will-change-transform"
          style={{
            width: "max(100vw, 150vh)",
            height: "max(66.67vw, 100vh)",
            transform: `scale(${1.05 + (isExploring ? 0.03 : 0) + Math.min(scrollY * 0.00015, 0.08)}) translate3d(${tilt.x * -20}px, ${tilt.y * -14 + (isExploring ? -15 : 0) + scrollY * 0.08}px, 0)`,
          }}
        >
          <img
            src={villageAsset}
            alt="Illustrated village of floating islands with cottages, a great tree, waterfalls and a lantern-lit pagoda at sunset"
            className="absolute inset-0 size-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-village-ink/45 via-transparent to-village-ink/45"
            aria-hidden
          />
          <Fireflies />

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

        <header className="village-rise absolute inset-x-0 top-0 z-20 pointer-events-none flex flex-col items-center px-4 pt-7 text-center sm:pt-10">
          <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-village-cream/85 px-4 py-1.5 text-xs font-semibold tracking-wide text-village-ink uppercase">
            <Sparkle className="size-3.5" /> A gentle place to land
          </span>
          <h1 className="village-shimmer font-display text-4xl font-extrabold tracking-tight text-village-cream drop-shadow-[0_3px_14px_oklch(0.2_0.05_265/0.85)] sm:text-6xl lg:text-7xl">
            Ananda
          </h1>
          <p className="mt-3 max-w-xl text-sm text-village-cream/90 drop-shadow sm:text-base">
            Wander the islands. Tap a home to open its world.
          </p>
        </header>

        {/* Mobile Island Quick Navigator — Only visible on mobile screens (< md) */}
        <div className="absolute inset-x-4 bottom-14 z-30 flex flex-col gap-2.5 md:hidden">
          <p className="text-center text-[11px] font-bold uppercase tracking-widest text-village-cream/80 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
            ✦ Tap an island to enter ✦
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <Link
              to="/guidebot"
              className="flex items-center gap-2.5 rounded-2xl border border-village-mint/40 bg-village-ink/85 p-3 shadow-lg backdrop-blur-md transition-transform active:scale-95"
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-village-mint/20 text-village-mint">
                <Bot className="size-5" />
              </div>
              <div className="min-w-0 text-left">
                <div className="text-xs font-bold text-village-cream">GuideBot</div>
                <div className="truncate text-[10px] text-village-cream/60">Guidance</div>
              </div>
            </Link>

            <Link
              to="/connect"
              className="flex items-center gap-2.5 rounded-2xl border border-amber-400/40 bg-village-ink/85 p-3 shadow-lg backdrop-blur-md transition-transform active:scale-95"
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-amber-400">
                <Users className="size-5" />
              </div>
              <div className="min-w-0 text-left">
                <div className="text-xs font-bold text-village-cream">Connect</div>
                <div className="truncate text-[10px] text-village-cream/60">Lantern Pagoda</div>
              </div>
            </Link>

            <Link
              to="/friendbot"
              className="flex items-center gap-2.5 rounded-2xl border border-village-rose/40 bg-village-ink/85 p-3 shadow-lg backdrop-blur-md transition-transform active:scale-95"
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-village-rose/20 text-village-rose">
                <HeartHandshake className="size-5" />
              </div>
              <div className="min-w-0 text-left">
                <div className="text-xs font-bold text-village-cream">FriendBot</div>
                <div className="truncate text-[10px] text-village-cream/60">A listening ear</div>
              </div>
            </Link>

            <Link
              to="/activity-zone"
              className="flex items-center gap-2.5 rounded-2xl border border-village-lilac/40 bg-village-ink/85 p-3 shadow-lg backdrop-blur-md transition-transform active:scale-95"
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-village-lilac/20 text-village-lilac">
                <Sparkle className="size-5" />
              </div>
              <div className="min-w-0 text-left">
                <div className="text-xs font-bold text-village-cream">ActivityZone</div>
                <div className="truncate text-[10px] text-village-cream/60">Read & Color</div>
              </div>
            </Link>
          </div>
        </div>

        <div
          className="hidden md:block"
          style={{
            opacity: Math.max(1 - scrollY / 300, 0),
            transition: "opacity 0.2s ease-out",
          }}
        >
          <ScrollToExplore
            activeIsland={activeIsland}
            onExplore={() => {
              setIsExploring(true);
              setTimeout(() => setIsExploring(false), 1000);
            }}
          />
        </div>
      </section>

      <FeatureSections
        activeIsland={activeIsland}
        onActiveIslandChange={setActiveIsland}
      />
    </main>
  );
}
