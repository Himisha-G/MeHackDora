import { useState, useRef, useEffect } from "react";

const COLORS = ["#f3e6c4", "#e8d9ae", "#d9c398", "#c9b28c", "#b7c9a8", "#d9b8c4", "#b9c8d1", "#cbb6d6", "#e0c68c"];

interface NoteComposerProps {
  onCreate: (data: { title: string; body: string; color: string }) => void;
}

export default function NoteComposer({ onCreate }: NoteComposerProps) {
  const [expanded, setExpanded] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [color, setColor] = useState("#f3e6c4");
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        submitIfNeeded();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, body, color]);

  function submitIfNeeded() {
    if (title.trim() || body.trim()) {
      onCreate({ title: title.trim(), body: body.trim(), color });
    }
    setTitle("");
    setBody("");
    setColor("#f3e6c4");
    setExpanded(false);
  }

  return (
    <div className="composer" ref={wrapperRef} style={{ backgroundColor: color }}>
      {!expanded ? (
        <input
          className="composer-collapsed"
          placeholder="Write your thoughts..."
          onFocus={() => setExpanded(true)}
          readOnly
        />
      ) : (
        <>
          <input
            className="composer-title"
            placeholder="A Quiet Moment"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
          />
          <div className="composer-flourish">❦</div>
          <textarea
            className="composer-body"
            placeholder="Take a moment. Breathe. Write your thoughts. Let your soul be light."
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={3}
          />
          <div className="composer-footer">
            <div className="color-swatches">
              {COLORS.map((c) => (
                <button
                  key={c}
                  className={`swatch ${c === color ? "selected" : ""}`}
                  style={{ backgroundColor: c }}
                  onClick={() => setColor(c)}
                  title={c}
                />
              ))}
            </div>
            <button className="btn-close" onClick={submitIfNeeded}>
              Close
            </button>
          </div>
        </>
      )}
    </div>
  );
}
