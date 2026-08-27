// The sidebar is the extension point for the whole app: each entry here
// corresponds to a "view" that App.jsx renders. To add a new feature
// (Todos, Reminders, Habit tracker, etc.) you'd add an item here and a
// matching case in App.jsx's view switch — Notes itself doesn't change.

const NAV_ITEMS = [
  { id: "notes", label: "Notes", icon: "💡" },
  { id: "archive", label: "Archive", icon: "🗄️" },
  { id: "trash", label: "Trash", icon: "🗑️" },
  // { id: "todos", label: "Todos", icon: "✅" },      // example future module
  // { id: "reminders", label: "Reminders", icon: "⏰" }, // example future module
];

interface SidebarProps {
  activeView: string;
  onSelectView: (id: any) => void;
  isOpen: boolean;
}

export default function Sidebar({ activeView, onSelectView, isOpen }: SidebarProps) {
  return (
    <aside className={`sidebar ${isOpen ? "open" : "closed"}`}>
      <nav>
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            className={`sidebar-item ${activeView === item.id ? "active" : ""}`}
            onClick={() => onSelectView(item.id)}
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span className="sidebar-label">{item.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}
