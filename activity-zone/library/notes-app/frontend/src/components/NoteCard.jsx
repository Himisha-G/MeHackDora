import { useState } from "react";

const COLORS = [
  "#f3e6c4",
  "#e8d9ae",
  "#d9c398",
  "#c9b28c",
  "#b7c9a8",
  "#d9b8c4",
  "#b9c8d1",
  "#cbb6d6",
  "#e0c68c",
];

export default function NoteCard({
  note,
  onUpdate,
  onDelete,
  onPermanentDelete,
  view,
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(note.title);
  const [body, setBody] = useState(note.body);
  const [showColors, setShowColors] = useState(false);

  function saveEdits() {
    if (title !== note.title || body !== note.body) {
      onUpdate(note._id, { title, body });
    }
    setEditing(false);
  }

  return (
    <div className="note-card" style={{ backgroundColor: note.color }}>
      {editing ? (
        <>
          <input
            className="note-card-title-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
          />
          <textarea
            className="note-card-body-input"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={4}
          />
          <div className="note-card-actions">
            <button className="btn-close" onClick={saveEdits}>
              Close
            </button>
          </div>
        </>
      ) : (
        <div onClick={() => view !== "trash" && setEditing(true)}>
          {note.title && <h3 className="note-card-title">{note.title}</h3>}
          {note.body && <p className="note-card-body">{note.body}</p>}
        </div>
      )}

      <div className="note-card-toolbar">
        {view !== "trash" && (
          <button
            className="icon-btn"
            title={note.isPinned ? "Unpin" : "Pin"}
            onClick={() => onUpdate(note._id, { isPinned: !note.isPinned })}
          >
            {note.isPinned ? "📌" : "📍"}
          </button>
        )}

        {view !== "trash" && (
          <div className="color-picker-wrapper">
            <button
              className="icon-btn"
              title="Background"
              onClick={() => setShowColors((s) => !s)}
            >
              🎨
            </button>
            {showColors && (
              <div className="color-popover">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    className={`swatch ${c === note.color ? "selected" : ""}`}
                    style={{ backgroundColor: c }}
                    onClick={() => {
                      onUpdate(note._id, { color: c });
                      setShowColors(false);
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {view === "notes" && (
          <button
            className="icon-btn"
            title="Archive"
            onClick={() => onUpdate(note._id, { isArchived: true })}
          >
            🗄️
          </button>
        )}
        {view === "archive" && (
          <button
            className="icon-btn"
            title="Unarchive"
            onClick={() => onUpdate(note._id, { isArchived: false })}
          >
            📤
          </button>
        )}

        {view !== "trash" ? (
          <button
            className="icon-btn"
            title="Delete"
            onClick={() => onDelete(note._id)}
          >
            🗑️
          </button>
        ) : (
          <>
            <button
              className="icon-btn"
              title="Restore"
              onClick={() => onUpdate(note._id, { isTrashed: false })}
            >
              ♻️
            </button>
            <button
              className="icon-btn"
              title="Delete forever"
              onClick={() => onPermanentDelete(note._id)}
            >
              ❌
            </button>
          </>
        )}
      </div>
    </div>
  );
}
