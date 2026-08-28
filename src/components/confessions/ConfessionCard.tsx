import { useState, useMemo } from "react";
import { formatDistanceToNow } from "date-fns";
import type { Confession } from "../api/confessionsApi";

interface ConfessionCardProps {
  confession: Confession;
  onReact: (id: string, type: "candle" | "hug" | "support") => void;
  index: number;
}

const CATEGORY_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  "GWY Fellowship": {
    bg: "rgba(59, 130, 246, 0.12)",
    text: "#1e3a8a",
    border: "rgba(59, 130, 246, 0.3)",
  },
  General: {
    bg: "rgba(107, 114, 128, 0.12)",
    text: "#374151",
    border: "rgba(107, 114, 128, 0.25)",
  },
  "Late Night Thoughts": {
    bg: "rgba(139, 92, 246, 0.12)",
    text: "#4c1d95",
    border: "rgba(139, 92, 246, 0.3)",
  },
  "Gratitude & Kindness": {
    bg: "rgba(234, 88, 12, 0.12)",
    text: "#7c2d12",
    border: "rgba(234, 88, 12, 0.3)",
  },
  "Heavy Heart": {
    bg: "rgba(225, 29, 72, 0.12)",
    text: "#881337",
    border: "rgba(225, 29, 72, 0.3)",
  },
};

export default function ConfessionCard({
  confession,
  onReact,
  index,
}: ConfessionCardProps) {
  const [reactedType, setReactedType] = useState<string | null>(null);

  // Derive subtle tilt angle (-1.8deg to +1.8deg) deterministically from ID
  const tiltDeg = useMemo(() => {
    let hash = 0;
    const str = confession._id || String(index);
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const angles = [-1.8, -1.2, -0.6, 0.5, 1.2, 1.8];
    const picked = angles[Math.abs(hash) % angles.length];
    return picked;
  }, [confession._id, index]);

  const wordCount = useMemo(() => {
    return confession.text.trim().split(/\s+/).filter(Boolean).length;
  }, [confession.text]);

  const formattedTime = useMemo(() => {
    try {
      return formatDistanceToNow(new Date(confession.createdAt), {
        addSuffix: true,
      });
    } catch {
      return "recently";
    }
  }, [confession.createdAt]);

  const defaultStyle = {
    bg: "rgba(107, 114, 128, 0.12)",
    text: "#374151",
    border: "rgba(107, 114, 128, 0.25)",
  };
  const categoryStyle =
    (CATEGORY_COLORS[confession.category] as
      | { bg: string; text: string; border: string }
      | undefined) || defaultStyle;

  const handleReaction = (type: "candle" | "hug" | "support") => {
    setReactedType(type);
    onReact(confession._id, type);
    // Reset pulse after animation
    setTimeout(() => setReactedType(null), 1000);
  };

  return (
    <div
      className="confession-hanging-wrapper"
      style={{
        transform: `rotate(${tiltDeg}deg)`,
      }}
    >
      {/* Pin / Clip header */}
      <div className="confession-pin-head">
        {confession.pinnedStyle === "clip" ? (
          <div className="confession-clip" title="Clipped to wall" />
        ) : confession.pinnedStyle === "tape" ? (
          <div className="confession-tape" title="Taped to wall" />
        ) : (
          <div className="confession-pin" title="Pinned to wall">
            <div className="pin-head" />
            <div className="pin-shadow" />
          </div>
        )}
      </div>

      {/* Confession Parchment Card */}
      <div
        className="confession-card"
        style={{
          backgroundColor: confession.color || "#f5e6c8",
        }}
      >
        {/* Top bar with category & word count */}
        <div className="confession-top-bar">
          <span
            className="confession-category-badge"
            style={{
              backgroundColor: categoryStyle.bg,
              color: categoryStyle.text,
              borderColor: categoryStyle.border,
            }}
          >
            {confession.category === "GWY Fellowship" && "🎓 "}
            {confession.category === "General" && "🌿 "}
            {confession.category === "Late Night Thoughts" && "🌙 "}
            {confession.category === "Gratitude & Kindness" && "💛 "}
            {confession.category === "Heavy Heart" && "🌧️ "}
            {confession.category}
          </span>

          <span className="confession-word-count" title="Word count">
            {wordCount} / 60 words
          </span>
        </div>

        {/* Confession Text */}
        <p className="confession-body-text">{confession.text}</p>

        {/* Footer with timestamp and reactions */}
        <div className="confession-card-footer">
          <span className="confession-time">{formattedTime}</span>

          <div className="confession-reactions">
            {/* Candle */}
            <button
              type="button"
              className={`confession-react-btn ${reactedType === "candle" ? "pop-anim" : ""}`}
              title="Light a candle in solidarity"
              onClick={() => handleReaction("candle")}
            >
              <span className="reaction-emoji">🕯️</span>
              <span className="reaction-count">
                {confession.reactions?.candle || 0}
              </span>
            </button>

            {/* Hug */}
            <button
              type="button"
              className={`confession-react-btn ${reactedType === "hug" ? "pop-anim" : ""}`}
              title="Send a warm hug"
              onClick={() => handleReaction("hug")}
            >
              <span className="reaction-emoji">🤍</span>
              <span className="reaction-count">
                {confession.reactions?.hug || 0}
              </span>
            </button>

            {/* Support / You're not alone */}
            <button
              type="button"
              className={`confession-react-btn ${reactedType === "support" ? "pop-anim" : ""}`}
              title="You are not alone"
              onClick={() => handleReaction("support")}
            >
              <span className="reaction-emoji">🌿</span>
              <span className="reaction-count">
                {confession.reactions?.support || 0}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
