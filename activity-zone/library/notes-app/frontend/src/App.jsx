import { useEffect, useState, useCallback } from "react";
import Sidebar from "./components/Sidebar.jsx";
import SearchBar from "./components/SearchBar.jsx";
import NoteComposer from "./components/NoteComposer.jsx";
import NoteGrid from "./components/NoteGrid.jsx";
import { notesApi } from "./api/notesApi.js";
import "./styles/App.css";

// App.jsx is the shell of the whole product. "view" decides which
// feature/section is on screen. Right now only Notes views exist
// (notes / archive / trash), but this switch is where you'd add a
// case for a new feature module, e.g. view === "todos" -> <TodosView />.
export default function App() {
  const [view, setView] = useState("notes"); // "notes" | "archive" | "trash"
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [search, setSearch] = useState("");
  const [notes, setNotes] = useState([]);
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
      setError(
        `Could not reach the backend (${err.message}). Make sure the API server is running and MONGODB_URI is set.`,
      );
    } finally {
      setLoading(false);
    }
  }, [view, search]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  async function handleCreate(note) {
    try {
      const created = await notesApi.create(note);
      setNotes((prev) => [created, ...prev]);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleUpdate(id, updates) {
    // optimistic update
    setNotes((prev) =>
      prev.map((n) => (n._id === id ? { ...n, ...updates } : n)),
    );
    try {
      const updated = await notesApi.update(id, updates);
      // if the update moved the note out of the current view (archived/trashed/etc.), drop it
      setNotes((prev) => {
        const stillBelongs =
          (view === "notes" && !updated.isArchived && !updated.isTrashed) ||
          (view === "archive" && updated.isArchived && !updated.isTrashed) ||
          (view === "trash" && updated.isTrashed);
        if (!stillBelongs) return prev.filter((n) => n._id !== id);
        return prev.map((n) => (n._id === id ? updated : n));
      });
    } catch (err) {
      setError(err.message);
      fetchNotes(); // resync on failure
    }
  }

  async function handleDelete(id) {
    try {
      await notesApi.remove(id); // soft delete -> trash
      setNotes((prev) => prev.filter((n) => n._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handlePermanentDelete(id) {
    if (!confirm("Delete this note forever? This cannot be undone.")) return;
    try {
      await notesApi.remove(id, { hard: true });
      setNotes((prev) => prev.filter((n) => n._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  const pinned = notes.filter((n) => n.isPinned);
  const others = notes.filter((n) => !n.isPinned);

  return (
    <div className="app">
      <Sidebar activeView={view} onSelectView={setView} isOpen={sidebarOpen} />
      <div className="main-column">
        <SearchBar
          value={search}
          onChange={setSearch}
          onToggleSidebar={() => setSidebarOpen((s) => !s)}
        />

        {view === "notes" && <NoteComposer onCreate={handleCreate} />}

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
