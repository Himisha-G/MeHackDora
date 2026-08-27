import { useAuth } from "@/contexts/AuthContext";
import { User, Sparkles } from "lucide-react";

export function ProfilePill() {
  const { user, openProfileModal } = useAuth();

  if (!user) return null;

  const firstName = user.name ? user.name.split(" ")[0] : "Villager";
  const initial = (user.name || user.email || "A").charAt(0).toUpperCase();

  return (
    <div className="fixed top-4 right-4 z-40">
      <button
        type="button"
        onClick={openProfileModal}
        className="group flex items-center gap-2.5 rounded-full border border-white/20 bg-[#0f1426]/80 px-3 py-1.5 shadow-xl backdrop-blur-md transition hover:border-amber-400/50 hover:bg-[#0f1426]/95 hover:scale-[1.02] active:scale-[0.98]"
        title="View Profile & Settings"
      >
        <div className="relative">
          {user.avatar || user.picture ? (
            <img
              src={user.avatar || user.picture}
              alt={user.name}
              className="size-7 rounded-full border border-amber-400/50 object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="flex size-7 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-xs font-bold text-black shadow">
              {initial}
            </div>
          )}
          <span className="absolute -bottom-0.5 -right-0.5 size-2 rounded-full bg-emerald-400 ring-2 ring-[#0f1426]" />
        </div>

        <span className="text-xs font-semibold text-white/90 group-hover:text-amber-300 transition">
          {firstName}
        </span>

        <span className="flex size-4 items-center justify-center rounded-full bg-white/10 text-white/50 group-hover:bg-amber-400/20 group-hover:text-amber-300 transition">
          <Sparkles className="size-2.5" />
        </span>
      </button>
    </div>
  );
}
