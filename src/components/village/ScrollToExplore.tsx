import { useState } from "react";
import { ChevronDown, Sparkle, Leaf } from "lucide-react";

interface ScrollToExploreProps {
  onExplore: () => void;
  activeIsland: string | null;
}

const ISLANDS = [
  {
    id: "/guidebot",
    color: "var(--color-village-mint)",
    bgClass: "bg-village-mint",
  },
  {
    id: "/friendbot",
    color: "var(--color-village-rose)",
    bgClass: "bg-village-rose",
  },
  {
    id: "/activity-zone",
    color: "var(--color-village-lilac)",
    bgClass: "bg-village-lilac",
  },
  {
    id: "/connect",
    color: "var(--color-village-gold)",
    bgClass: "bg-village-gold",
  }, // Note: connect uses gold in FeatureSections
];

export function ScrollToExplore({
  onExplore,
  activeIsland,
}: ScrollToExploreProps) {
  const [isPressed, setIsPressed] = useState(false);
  const [isRippling, setIsRippling] = useState(false);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setIsPressed(true);
    setIsRippling(true);

    // Trigger parent artwork response
    onExplore();

    // Release press state
    setTimeout(() => setIsPressed(false), 150);

    // Let the ripple expand, then scroll smoothly to the target
    setTimeout(() => {
      setIsRippling(false);
      document
        .querySelector("#features")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 450);
  };

  const activeIndex = activeIsland
    ? ISLANDS.findIndex((i) => i.id === activeIsland)
    : -1;

  return (
    <div
      className="village-rise absolute inset-x-0 bottom-6 z-20 mx-auto flex w-fit flex-col items-center gap-4"
      style={{ animationDelay: "1400ms" }}
    >
      <div className="relative group flex justify-center">
        {/* Magical Garden Hover Effect */}
        <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-1000 z-20">
          <Leaf
            className="absolute -top-5 -left-8 size-4 text-village-mint village-float opacity-70 -rotate-12"
            strokeWidth={1.5}
            style={{ animationDelay: "100ms", animationDuration: "4s" }}
          />
          <Leaf
            className="absolute -bottom-1 -right-8 size-3 text-village-mint village-float opacity-60 rotate-45"
            strokeWidth={1.5}
            style={{ animationDelay: "900ms", animationDuration: "5s" }}
          />
          <Sparkle
            className="absolute -top-1 -right-7 size-3 text-village-gold village-bob opacity-80"
            strokeWidth={2}
            style={{ animationDelay: "400ms", animationDuration: "3s" }}
          />
          <Sparkle
            className="absolute bottom-2 -left-7 size-2.5 text-village-rose village-bob opacity-70"
            strokeWidth={2}
            style={{ animationDelay: "1100ms", animationDuration: "3.5s" }}
          />
        </div>

        {/* Subtle idle expanding ring/glow behind the CTA */}
        <div className="absolute inset-0 -z-10 rounded-full bg-village-gold/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700 blur-sm" />
        <div className="absolute inset-0 -z-10 rounded-full border border-village-cream/10 opacity-50 scale-110 animate-pulse pointer-events-none" />

        {/* Exploration click ripple */}
        {isRippling && (
          <div className="absolute inset-0 z-0 animate-explore-ripple rounded-full bg-village-gold/30 pointer-events-none" />
        )}

        {/* The CTA Button */}
        <a
          href="#features"
          onClick={handleClick}
          aria-label="Scroll to explore features"
          className={`
            relative z-10 flex flex-col items-center gap-1.5 rounded-full 
            border border-village-cream/25 bg-village-ink/45 px-5 py-2.5 
            text-village-cream backdrop-blur-md transition-all duration-500
            group-hover:bg-village-ink/60 group-hover:border-village-cream/40
            group-hover:shadow-[0_0_24px_rgba(255,249,235,0.15)]
            focus:outline-none focus:ring-2 focus:ring-village-gold/50
            ${isPressed ? "scale-95" : "scale-100"}
          `}
        >
          <span className="font-display text-xs font-bold tracking-[0.18em] uppercase transition-colors group-hover:text-village-gold">
            Scroll to explore
          </span>
          <ChevronDown className="village-bob size-4 text-village-gold transition-transform duration-300 group-hover:translate-y-1" />
        </a>
      </div>

      {/* Four islands cue */}
      <div
        className="flex gap-4 transition-opacity duration-500 hover:opacity-100"
        aria-hidden="true"
      >
        {ISLANDS.map((island, index) => {
          const isReached = activeIndex >= index;
          return (
            <div
              key={island.id}
              className={`size-1.5 rounded-full transition-all duration-500 ${isReached ? island.bgClass : "bg-village-cream/20"}`}
              style={{
                boxShadow: isReached ? `0 0 6px ${island.color}` : "none",
                opacity: isReached ? 1 : 0.4,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
