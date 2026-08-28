import { useState, useEffect, useCallback } from "react";
import { Plus, Search, RotateCw, Flame, Sparkles, Filter } from "lucide-react";
import { confessionsApi, type Confession, type CreateConfessionInput } from "../api/confessionsApi";
import ConfessionCard from "./ConfessionCard";
import ConfessionComposer from "./ConfessionComposer";

const FILTER_CATEGORIES = [
  "All",
  "GWY Fellowship",
  "General",
  "Late Night Thoughts",
  "Gratitude & Kindness",
  "Heavy Heart",
];

export default function WallOfConfessions() {
  const [confessions, setConfessions] = useState<Confession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState<"newest" | "reactions">("newest");
  const [searchQuery, setSearchQuery] = useState("");
  const [isComposerOpen, setIsComposerOpen] = useState(false);

  const fetchConfessions = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await confessionsApi.list({
        category: selectedCategory,
        search: searchQuery,
        sortBy,
      });
      setConfessions(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load confessions";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, searchQuery, sortBy]);

  useEffect(() => {
    fetchConfessions();
  }, [fetchConfessions]);

  const handleCreateConfession = async (data: CreateConfessionInput) => {
    try {
      const created = await confessionsApi.create(data);
      // Prepend to current list
      setConfessions((prev) => [created, ...prev]);
    } catch (err) {
      throw err;
    }
  };

  const handleReact = async (id: string, type: "candle" | "hug" | "support") => {
    // Optimistic update
    setConfessions((prev) =>
      prev.map((c) => {
        if (c._id !== id) return c;
        const currentCount = c.reactions?.[type] || 0;
        return {
          ...c,
          reactions: {
            ...c.reactions,
            [type]: currentCount + 1,
          },
        };
      })
    );

    try {
      await confessionsApi.react(id, type);
    } catch (err) {
      console.error("Failed to react:", err);
      // Re-sync on failure
      fetchConfessions();
    }
  };

  return (
    <div className="wall-of-confessions-root">
      {/* Wall Header Banner */}
      <div className="wall-header-section">
        <div className="wall-header-intro">
          <div className="wall-tag-badge">
            <Sparkles className="size-3.5" />
            <span>Anonymous Space</span>
          </div>
          <h2 className="wall-title">Walls of Confession</h2>
          <p className="wall-description">
            A safe, judgment-free wall in the library to hang whatever is in your heart.
            Share thoughts on <strong>GWY Fellowship</strong>, secret feelings, or life reflections in <strong>60 words or less</strong>.
          </p>
        </div>

        {/* Primary Action Button */}
        <button
          type="button"
          className="btn-open-composer"
          onClick={() => setIsComposerOpen(true)}
        >
          <Plus className="size-5" />
          <span>Hang a Confession</span>
        </button>
      </div>

      {/* Control Bar: Search, Category Filters, Sort, Refresh */}
      <div className="wall-controls-bar">
        {/* Search Input */}
        <div className="wall-search-box">
          <Search className="size-4 text-[#8a6a3f]" />
          <input
            type="text"
            placeholder="Search whispers on the wall..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => setSearchQuery("")}
            >
              ✕
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="wall-category-filters">
          {FILTER_CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat}
              className={`wall-filter-pill ${selectedCategory === cat ? "active" : ""}`}
              onClick={() => setSelectedCategory(cat)}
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

        {/* Right side: Sort & Refresh */}
        <div className="wall-actions-right">
          <div className="wall-sort-group">
            <button
              type="button"
              className={`wall-sort-btn ${sortBy === "newest" ? "active" : ""}`}
              onClick={() => setSortBy("newest")}
              title="Sort by latest"
            >
              <Sparkles className="size-3.5" />
              <span>Latest</span>
            </button>
            <button
              type="button"
              className={`wall-sort-btn ${sortBy === "reactions" ? "active" : ""}`}
              onClick={() => setSortBy("reactions")}
              title="Sort by most resonated"
            >
              <Flame className="size-3.5" />
              <span>Resonated</span>
            </button>
          </div>

          <button
            type="button"
            className="wall-refresh-btn"
            onClick={fetchConfessions}
            title="Refresh wall"
          >
            <RotateCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Wall Pinboard Grid */}
      <div className="wall-board-container">
        {loading && confessions.length === 0 ? (
          <div className="wall-loading-grid">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="wall-skeleton-card" />
            ))}
          </div>
        ) : error ? (
          <div className="wall-error-state">
            <p>Could not connect to the Wall of Confession right now.</p>
            <span className="error-detail">{error}</span>
            <button
              type="button"
              className="btn-retry-wall"
              onClick={fetchConfessions}
            >
              Try Again
            </button>
          </div>
        ) : confessions.length === 0 ? (
          <div className="wall-empty-state">
            <div className="empty-wall-icon">🕯️</div>
            <h3 className="empty-wall-title">The wall is quiet right now</h3>
            <p className="empty-wall-text">
              {searchQuery || selectedCategory !== "All"
                ? "No confessions match your filter. Try exploring all confessions or write one yourself."
                : "Be the first to hang a whisper on the wall. It will remain completely anonymous."}
            </p>
            <button
              type="button"
              className="btn-hang-first"
              onClick={() => setIsComposerOpen(true)}
            >
              <Plus className="size-4" />
              <span>Hang the first confession</span>
            </button>
          </div>
        ) : (
          <div className="wall-masonry-grid">
            {confessions.map((confession, idx) => (
              <ConfessionCard
                key={confession._id || idx}
                confession={confession}
                onReact={handleReact}
                index={idx}
              />
            ))}
          </div>
        )}
      </div>

      {/* Confession Composer Modal */}
      <ConfessionComposer
        isOpen={isComposerOpen}
        onClose={() => setIsComposerOpen(false)}
        onSubmit={handleCreateConfession}
      />
    </div>
  );
}
