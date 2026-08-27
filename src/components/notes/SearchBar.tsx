interface SearchBarProps {
  value: string;
  onChange: (val: string) => void;
  onToggleSidebar: () => void;
}

export default function SearchBar({ value, onChange, onToggleSidebar }: SearchBarProps) {
  return (
    <div className="search-bar">
      <button className="icon-btn" onClick={onToggleSidebar} title="Menu">
        ☰
      </button>
      <input
        type="text"
        placeholder="Search your notes"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button className="icon-btn" onClick={() => onChange("")} title="Clear search">
          ✕
        </button>
      )}
    </div>
  );
}
