import { useState, useMemo } from "react";
import type { CreateConfessionInput, ConfessionCategory } from "../api/confessionsApi";

interface ConfessionComposerProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateConfessionInput) => Promise<void>;
}

const CATEGORIES: ConfessionCategory[] = [
  "GWY Fellowship",
  "General",
  "Late Night Thoughts",
  "Gratitude & Kindness",
  "Heavy Heart",
];

const COLORS = [
  { name: "Warm Parchment", value: "#f5e6c8" },
  { name: "Antique Gold", value: "#fae3b4" },
  { name: "Rose Mist", value: "#f3d8dc" },
  { name: "Sage Leaf", value: "#d8e6d2" },
  { name: "Sky Dream", value: "#d8e9f5" },
  { name: "Lavender", value: "#e6ddf5" },
];

const STYLES: { id: "pin" | "clip" | "tape"; label: string; icon: string }[] = [
  { id: "pin", label: "Brass Pin", icon: "📍" },
  { id: "clip", label: "Vintage Clip", icon: "📎" },
  { id: "tape", label: "Washi Tape", icon: "🏷️" },
];

export default function ConfessionComposer({
  isOpen,
  onClose,
  onSubmit,
}: ConfessionComposerProps) {
  const [text, setText] = useState("");
  const [category, setCategory] = useState<ConfessionCategory>("GWY Fellowship");
  const [color, setColor] = useState("#f5e6c8");
  const [pinnedStyle, setPinnedStyle] = useState<"pin" | "clip" | "tape">("pin");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const words = useMemo(() => {
    return text.trim().split(/\s+/).filter(Boolean).length;
  }, [text]);

  const isOverLimit = words > 60;
  const isTooShort = words === 0;

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (isTooShort) {
      setErrorMsg("Please write your confession before hanging it on the wall.");
      return;
    }

    if (isOverLimit) {
      setErrorMsg(
        `Your confession is ${words} words. Please shorten it to 60 words or less.`
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        text: text.trim(),
        category,
        color,
        pinnedStyle,
      });
      setText("");
      setErrorMsg("");
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to post confession"
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="confession-modal-backdrop" onClick={onClose}>
      <div
        className="confession-modal-container"
        onClick={(e) => e.stopPropagation()}
        style={{ backgroundColor: color }}
      >
        {/* Decorative Top Accent */}
        <div className="composer-pin-accent">
          {pinnedStyle === "clip" ? "📎" : pinnedStyle === "tape" ? "🏷️" : "📍"}
        </div>

        <div className="confession-modal-header">
          <div>
            <h3 className="confession-modal-title">Hang on Wall of Confession</h3>
            <p className="confession-modal-subtitle">
              Speak your mind anonymously. About GWY Fellowship or anything in life.
            </p>
          </div>
          <button
            type="button"
            className="confession-modal-close-btn"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="confession-modal-form">
          {/* Category Picker */}
          <div className="composer-field-group">
            <label className="composer-label">Topic / Space:</label>
            <div className="composer-categories">
              {CATEGORIES.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  className={`composer-cat-pill ${category === cat ? "active" : ""}`}
                  onClick={() => setCategory(cat)}
                >
                  {cat === "GWY Fellowship" && "🎓 "}
                  {cat === "General" && "🌿 "}
                  {cat === "Late Night Thoughts" && "🌙 "}
                  {cat === "Gratitude & Kindness" && "💛 "}
                  {cat === "Heavy Heart" && "🌧️ "}
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Text Area with Live Word Counter */}
          <div className="composer-field-group">
            <div className="composer-textarea-header">
              <label className="composer-label">Your Confession:</label>
              <span
                className={`composer-word-indicator ${
                  isOverLimit ? "over" : words >= 50 ? "near" : ""
                }`}
              >
                {words} / 60 words
              </span>
            </div>

            <textarea
              className="composer-textarea"
              placeholder="Write what's weighing on your mind, something you couldn't say out loud, thoughts on GWY Fellowship, or honest reflections... (max 60 words)"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={4}
              autoFocus
            />
          </div>

          {/* Customization Options: Color & Pinned Style */}
          <div className="composer-customizations">
            <div className="composer-color-picker">
              <span className="composer-sublabel">Parchment:</span>
              <div className="composer-swatches">
                {COLORS.map((c) => (
                  <button
                    type="button"
                    key={c.value}
                    title={c.name}
                    className={`composer-swatch ${color === c.value ? "selected" : ""}`}
                    style={{ backgroundColor: c.value }}
                    onClick={() => setColor(c.value)}
                  />
                ))}
              </div>
            </div>

            <div className="composer-style-picker">
              <span className="composer-sublabel">Fasten with:</span>
              <div className="composer-styles">
                {STYLES.map((s) => (
                  <button
                    type="button"
                    key={s.id}
                    className={`composer-style-btn ${pinnedStyle === s.id ? "selected" : ""}`}
                    onClick={() => setPinnedStyle(s.id)}
                  >
                    <span>{s.icon}</span> {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Anonymity Guarantee Notice */}
          <div className="composer-anonymity-badge">
            <span className="badge-icon">🔒</span>
            <span className="badge-text">
              <strong>100% Anonymous.</strong> No name, email, or account identity is ever stored or connected to your confession.
            </span>
          </div>

          {/* Error Message */}
          {errorMsg && <div className="composer-error-banner">{errorMsg}</div>}

          {/* Form Actions */}
          <div className="confession-modal-footer">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-hang-confession"
              disabled={isSubmitting || isTooShort || isOverLimit}
            >
              {isSubmitting ? "Hanging on Wall..." : "Hang on Wall 🕯️"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
