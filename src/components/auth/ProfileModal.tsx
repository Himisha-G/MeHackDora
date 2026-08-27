import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import {
  X,
  User as UserIcon,
  LogOut,
  Sparkles,
  Check,
  Loader2,
  Users,
  ShieldCheck,
} from "lucide-react";

export function ProfileModal() {
  const {
    user,
    totalUsers,
    isProfileModalOpen,
    closeProfileModal,
    updateProfileName,
    logout,
  } = useAuth();

  const [name, setName] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user?.name) {
      setName(user.name);
    }
  }, [user?.name]);

  if (!isProfileModalOpen || !user) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Please enter a valid name");
      return;
    }

    setIsSaving(true);
    try {
      await updateProfileName(name.trim());
      toast.success("Village name updated!");
      closeProfileModal();
    } catch (err: any) {
      toast.error(err.message || "Failed to update name");
    } finally {
      setIsSaving(false);
    }
  };

  const initial = (user.name || user.email || "A").charAt(0).toUpperCase();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-[#0f1426]/95 p-6 sm:p-8 text-white shadow-2xl backdrop-blur-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Glow decoration */}
        <div className="pointer-events-none absolute -right-20 -top-20 size-48 rounded-full bg-amber-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -left-20 -bottom-20 size-48 rounded-full bg-emerald-500/15 blur-3xl" />

        {/* Close button */}
        <button
          type="button"
          onClick={closeProfileModal}
          className="absolute right-5 top-5 rounded-full p-2 text-white/50 transition hover:bg-white/10 hover:text-white"
          aria-label="Close modal"
        >
          <X className="size-5" />
        </button>

        {/* Profile Header */}
        <div className="flex flex-col items-center text-center">
          <div className="relative">
            {user.avatar || user.picture ? (
              <img
                src={user.avatar || user.picture}
                alt={user.name}
                className="size-20 rounded-full border-2 border-amber-400/60 object-cover shadow-lg shadow-amber-500/20"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="flex size-20 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-2xl font-bold text-black shadow-lg">
                {initial}
              </div>
            )}
            <div className="absolute -bottom-1 -right-1 flex size-6 items-center justify-center rounded-full bg-emerald-500 text-white shadow">
              <ShieldCheck className="size-3.5" />
            </div>
          </div>

          <h2 className="mt-3 font-display text-xl font-bold text-white">
            {user.name}
          </h2>
          <p className="text-xs text-white/60 font-mono mt-0.5">
            {user.email}
          </p>

          {/* Unique Villagers Count Badge */}
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-medium text-amber-300">
            <Users className="size-3.5" />
            <span>
              {totalUsers > 0 ? `${totalUsers} Villagers in Ananda` : "Connected to Ananda Village"}
            </span>
          </div>
        </div>

        {/* Edit Name Form */}
        <form onSubmit={handleSave} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1.5 uppercase tracking-wider">
              Your Village Name
            </label>
            <div className="relative">
              <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/40" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="How should other villagers call you?"
                className="w-full rounded-xl border border-white/15 bg-white/5 py-2.5 pl-10 pr-4 text-sm text-white outline-none placeholder:text-white/30 focus:border-amber-400/60 focus:bg-white/10 transition"
              />
            </div>
            <p className="mt-1 text-[11px] text-white/40">
              This name will be visible across GuideBot, FriendBot, and ActivityZone.
            </p>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              disabled={isSaving || !name.trim() || name === user.name}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-amber-500 py-2.5 text-sm font-semibold text-black transition hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed shadow-md shadow-amber-500/20"
            >
              {isSaving ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Check className="size-4" />
                  <span>Save Name</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Sign Out */}
        <div className="mt-6 border-t border-white/10 pt-4 flex justify-between items-center">
          <span className="text-xs text-white/40">Logged in via Google</span>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-500/10 hover:text-red-200 transition"
          >
            <LogOut className="size-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}
