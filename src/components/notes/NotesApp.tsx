import { useEffect, useState, useCallback } from "react";
import Sidebar from "./Sidebar";
import SearchBar from "./SearchBar";
import NoteComposer from "./NoteComposer";
import NoteGrid from "./NoteGrid";
import { notesApi } from "../api/notesApi";
import "./styles/App.css";
import libraryBg from "../../assets/library-bg.png";

type View = "notes" | "archive" | "trash";

export default function App() {
  const [view, setView] = useState<View>("notes");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [search, setSearch] = useState("");
  const [notes, setNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await notesApi.list({
        search,
        archived: view === "archive",
        trashed: view === "trash",
      });

      setNotes(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";

      setError(
        `Could not reach the backend (${message}). Make sure the API server is running and MONGODB_URI is set.`
      );
    } finally {
      setLoading(false);
    }
  }, [view, search]);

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
          (view === "notes" &&
            !updated.isArchived &&
            !updated.isTrashed) ||
          (view === "archive" &&
            updated.isArchived &&
            !updated.isTrashed) ||
          (view === "trash" && updated.isTrashed);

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

      // Resync with backend if update failed
      fetchNotes();
    }
  }

  async function handleDelete(id: string) {
    try {
      // Soft delete → moves note to Trash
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
      <Sidebar
        activeView={view}
        onSelectView={setView}
        isOpen={sidebarOpen}
      />

      <div className="main-column">
        <SearchBar
          value={search}
          onChange={setSearch}
          onToggleSidebar={() => setSidebarOpen((open) => !open)}
        />

        {view === "notes" && (
          <NoteComposer onCreate={handleCreate} />
        )}

        {view === "notes" && pinned.length > 0 ? (
          <>
            <h4 className="section-label">Pinned</h4>

            <NoteGrid
              notes={pinned}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
              onPermanentDelete={handlePermanentDelete}
              view={view}
              loading={loading}
              error={error}
            />

            <h4 className="section-label">Others</h4>

            <NoteGrid
              notes={others}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
              onPermanentDelete={handlePermanentDelete}
              view={view}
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
            view={view}
            loading={loading}
            error={error}
          />
        )}
      </div>
    </div>
  );
}