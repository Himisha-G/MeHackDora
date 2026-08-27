import NoteCard from "./NoteCard.jsx";

interface NoteGridProps {
  notes: any[];
  onUpdate: (id: string, updates: any) => void;
  onDelete: (id: string) => void;
  onPermanentDelete: (id: string) => void;
  view: string;
  loading: boolean;
  error: string | null;
}

export default function NoteGrid({
  notes,
  onUpdate,
  onDelete,
  onPermanentDelete,
  view,
  loading,
  error,
}: NoteGridProps) {
  if (loading) return <div className="state-msg">Loading notes...</div>;
  if (error) return <div className="state-msg error">{error}</div>;
  if (notes.length === 0) {
    const emptyMsg =
      view === "trash" ? "No notes in trash" : view === "archive" ? "No archived notes" : "Notes you add appear here";
    return <div className="state-msg">{emptyMsg}</div>;
  }

  return (
    <div className="note-grid">
      {notes.map((note) => (
        <NoteCard
          key={note._id}
          note={note}
          onUpdate={onUpdate}
          onDelete={onDelete}
          onPermanentDelete={onPermanentDelete}
          view={view}
        />
      ))}
    </div>
  );
}
