import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, Flame, Sparkles, PenLine, Compass } from "lucide-react";
import Sidebar from "./Sidebar";
import SearchBar from "./SearchBar";
import NoteComposer from "./NoteComposer";
import NoteGrid from "./NoteGrid";
import WallOfConfessions from "../confessions/WallOfConfessions";
import { notesApi } from "../api/notesApi";
import "./styles/App.css";
import libraryBg from "../../assets/library-bg.png";

type LibrarySection = "hub" | "journaling" | "confessions";
type NoteView = "notes" | "archive" | "trash";

export default function NotesApp() {
  const navigate = useNavigate();
  const [section, setSection] = useState<LibrarySection>("hub");

  // Journaling state
  const [noteView, setNoteView] = useState<NoteView>("notes");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [search, setSearch] = useState("");
  const [notes, setNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchNotes = useCallback(async () => {
    if (section !== "journaling") return;

    setLoading(true);
    setError("");

    try {
      const data = await notesApi.list({
        search,
        archived: noteView === "archive",
        trashed: noteView === "trash",
      });

      setNotes(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [section, noteView, search]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  async function handleCreate(note: any) {
    try {
      const created = await notesApi.create(note);
      setNotes((prev) => [created, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create note");
    }
  }

  async function handleUpdate(id: string, updates: any) {
    // Optimistic update
    setNotes((prev) =>
      prev.map((note) =>
        note._id === id ? { ...note, ...updates } : note
      )
    );

    try {
      const updated = await notesApi.update(id, updates);

      setNotes((prev) => {
        const stillBelongs =
          (noteView === "notes" &&
            !updated.isArchived &&
            !updated.isTrashed) ||
          (noteView === "archive" &&
            updated.isArchived &&
            !updated.isTrashed) ||
          (noteView === "trash" && updated.isTrashed);

        if (!stillBelongs) {
          return prev.filter((note) => note._id !== id);
        }

        return prev.map((note) =>
          note._id === id ? updated : note
        );
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update note"
      );
      fetchNotes();
    }
  }

  async function handleDelete(id: string) {
    try {
      await notesApi.remove(id);
      setNotes((prev) => prev.filter((note) => note._id !== id));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete note"
      );
    }
  }

  async function handlePermanentDelete(id: string) {
    if (!window.confirm("Delete this note forever? This cannot be undone.")) {
      return;
    }

    try {
      await notesApi.remove(id, { hard: true });
      setNotes((prev) => prev.filter((note) => note._id !== id));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to permanently delete note"
      );
    }
  }

  const pinned = notes.filter((note) => note.isPinned);
  const others = notes.filter((note) => !note.isPinned);

  return (
    <div
      className="app"
      style={
        {
          "--library-bg": `url(${libraryBg})`,
        } as React.CSSProperties
      }
    >
      <div className="app-overlay" aria-hidden="true" />

      {/* Top Navbar */}
      <header className="library-top-navbar">
        <div className="nav-left-group">
          <button
            type="button"
            className="btn-back-activity"
            onClick={() => navigate({ to: "/activity-zone" })}
            title="Back to Activity Zone"
          >
            <ArrowLeft className="size-4" />
            <span>Activity Zone</span>
          </button>

          <div className="library-brand">
            <span className="library-brand-icon">📚</span>
            <div>
              <div className="library-brand-title">The Ananda Library</div>
              <span className="library-brand-subtitle">Sanctuary of thoughts & stories</span>
            </div>
          </div>
        </div>

        {/* Section Navigation Switcher */}
        <nav className="library-nav-tabs" aria-label="Library Navigation">
          <button
            type="button"
            className={`nav-tab-btn ${section === "hub" ? "active" : ""}`}
            onClick={() => setSection("hub")}
          >
            <Compass className="size-4" />
            <span>Entrance</span>
          </button>

          <button
            type="button"
            className={`nav-tab-btn ${section === "journaling" ? "active" : ""}`}
            onClick={() => setSection("journaling")}
          >
            <PenLine className="size-4" />
            <span>Journaling</span>
          </button>

          <button
            type="button"
            className={`nav-tab-btn ${section === "confessions" ? "active" : ""}`}
            onClick={() => setSection("confessions")}
          >
            <Flame className="size-4" />
            <span>Walls of Confession</span>
          </button>
        </nav>
      </header>

      {/* SECTION 1: LIBRARY ENTRANCE HUB (Options: Journaling & Walls of Confession) */}
      {section === "hub" && (
        <main className="library-hub-container">
          <div className="library-hub-hero">
            <div className="hub-emblem">🏛️</div>
            <h1 className="hub-title">Welcome to the Library</h1>
            <p className="hub-subtitle">
              A peaceful corner in the village where thoughts find ink and heavy hearts find quiet solace.
              Where would you like to wander today?
            </p>
          </div>

          <div className="library-hub-options">
            {/* OPTION 1: JOURNALING */}
            <div
              className="hub-option-card"
              onClick={() => setSection("journaling")}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && setSection("journaling")}
            >
              <div className="hub-option-glow" />
              <div className="hub-card-icon-wrapper">
                <span>📖</span>
              </div>
              <span className="hub-card-badge">Personal & Quiet</span>
              <h2 className="hub-card-title">1. Journaling</h2>
              <p className="hub-card-desc">
                Your private haven to write notes, pen late-night thoughts, capture gratitude,
                and keep your personal reflections safe and organized.
              </p>
              <button
                type="button"
                className="btn-enter-hub-option"
                onClick={(e) => {
                  e.stopPropagation();
                  setSection("journaling");
                }}
              >
                <span>Open Journaling</span>
                <span>→</span>
              </button>
            </div>

            {/* OPTION 2: WALLS OF CONFESSION */}
            <div
              className="hub-option-card"
              onClick={() => setSection("confessions")}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && setSection("confessions")}
            >
              <div className="hub-option-glow" />
              <div className="hub-card-icon-wrapper">
                <span>🕯️</span>
              </div>
              <span className="hub-card-badge">100% Anonymous</span>
              <h2 className="hub-card-title">2. Walls of Confession</h2>
              <p className="hub-card-desc">
                Hang an anonymous whisper on the library wall. Share feelings about the <strong>GWY Fellowship</strong> or life in <strong>60 words or less</strong>, and resonate with others.
              </p>
              <button
                type="button"
                className="btn-enter-hub-option"
                onClick={(e) => {
                  e.stopPropagation();
                  setSection("confessions");
                }}
              >
                <span>Enter Wall of Confession</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </main>
      )}

      {/* SECTION 2: JOURNALING (Notes, Pinboard, Search, Trash, Archive) */}
      {section === "journaling" && (
        <div className="journaling-body-layout">
          <Sidebar
            activeView={noteView}
            onSelectView={setNoteView}
            isOpen={sidebarOpen}
          />

          <main className="main-column">
            <SearchBar
              value={search}
              onChange={setSearch}
              onToggleSidebar={() => setSidebarOpen((open) => !open)}
            />

            {noteView === "notes" && (
              <NoteComposer onCreate={handleCreate} />
            )}

            {noteView === "notes" && pinned.length > 0 ? (
              <>
                <h4 className="section-label">Pinned</h4>

                <NoteGrid
                  notes={pinned}
                  onUpdate={handleUpdate}
                  onDelete={handleDelete}
                  onPermanentDelete={handlePermanentDelete}
                  view={noteView}
                  loading={loading}
                  error={error}
                />

                <h4 className="section-label">Others</h4>

                <NoteGrid
                  notes={others}
                  onUpdate={handleUpdate}
                  onDelete={handleDelete}
                  onPermanentDelete={handlePermanentDelete}
                  view={noteView}
                  loading={false}
                  error=""
                />
              </>
            ) : (
              <NoteGrid
                notes={notes}
                onUpdate={handleUpdate}
                onDelete={handleDelete}
                onPermanentDelete={handlePermanentDelete}
                view={noteView}
                loading={loading}
                error={error}
              />
            )}
          </main>
        </div>
      )}

      {/* SECTION 3: WALLS OF CONFESSION */}
      {section === "confessions" && <WallOfConfessions />}
    </div>
  );
}