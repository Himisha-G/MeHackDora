import { useAuth } from "@/contexts/AuthContext";
import { GoogleLoginButton } from "./GoogleLoginButton";
import { Sparkles, Users, Compass, Wind } from "lucide-react";
import loginBg from "@/assets/login.png";

export function VillageGate() {
  const { totalUsers } = useAuth();

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-[#050b18] p-3 sm:p-6 md:p-8 overflow-y-auto selection:bg-teal-500/20">
      {/* Serene Ambient Background Glows */}
      <div className="pointer-events-none fixed -top-40 -left-40 size-[500px] rounded-full bg-teal-500/10 blur-[120px]" />
      <div className="pointer-events-none fixed -bottom-40 -right-40 size-[500px] rounded-full bg-blue-600/15 blur-[140px]" />

      {/* Main Responsive Card */}
      <div className="relative w-full max-w-5xl min-h-[580px] md:min-h-0 md:aspect-[4/3] md:max-h-[92vh] rounded-3xl overflow-hidden shadow-[0_25px_70px_-15px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,255,255,0.15)] flex flex-col justify-center md:flex-row animate-in fade-in zoom-in-95 duration-700 my-auto">
        
        {/* Background Artwork login.png */}
        <img
          src={loginBg}
          alt="Ananda Island"
          className="absolute inset-0 size-full object-cover select-none pointer-events-none"
        />

        {/* Mobile Dark/Blur Gradient for Readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050b18]/80 via-transparent to-[#050b18]/40 md:hidden pointer-events-none" />

        {/* Left-Hand Interface */}
        <div className="relative z-10 w-full md:w-[42%] lg:w-[38%] h-full flex flex-col justify-between p-5 sm:p-7 md:p-10">
          
          {/* Glass Card Container on Mobile for Perfect Legibility */}
          <div className="flex flex-col justify-between h-full bg-white/95 md:bg-transparent backdrop-blur-xl md:backdrop-blur-none rounded-3xl p-6 sm:p-8 md:p-0 shadow-2xl md:shadow-none border border-white/60 md:border-none">
            
            {/* Top Luxury Pill Badge */}
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 md:bg-white/70 border border-teal-600/20 px-3.5 py-1.5 shadow-sm backdrop-blur-md">
                <span className="flex size-2 rounded-full bg-teal-500 animate-pulse" />
                <span className="font-display text-[11px] font-bold tracking-wider text-teal-900 uppercase">
                  Ananda Sanctuary
                </span>
                <Sparkles className="size-3 text-amber-500" />
              </div>

              <div className="flex size-8 items-center justify-center rounded-full bg-white/60 border border-slate-200/60 text-teal-800/70 shadow-sm backdrop-blur-sm">
                <Compass className="size-4 animate-spin [animation-duration:20s]" />
              </div>
            </div>

            {/* Centerpiece: Welcome & Google Sign In */}
            <div className="my-auto py-5 sm:py-6 space-y-3.5 sm:space-y-4">
              <div>
                <span className="inline-block text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-teal-700 mb-1">
                  Your Calm Escape
                </span>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-[3rem] font-extrabold tracking-tight text-slate-900 leading-[1.05] drop-shadow-sm">
                  Welcome<span className="text-teal-600 font-serif italic">!</span>
                </h1>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed max-w-[280px]">
                Step across the crystal waters into your personal haven of quiet reflection, companionship, and mindful calm.
              </p>

              {/* Decorative Divider with Gentle Wind Icon */}
              <div className="flex items-center gap-2 py-0.5">
                <div className="h-[1px] w-10 bg-gradient-to-r from-teal-500/40 to-transparent" />
                <Wind className="size-3 text-teal-600/60" />
                <div className="h-[1px] flex-1 bg-gradient-to-r from-teal-500/20 via-transparent to-transparent" />
              </div>

              {/* Google Button with Micro-Glow */}
              <div className="pt-1.5 sm:pt-2">
                <div className="relative group inline-block w-full max-w-[280px]">
                  <div className="absolute -inset-0.5 rounded-full bg-gradient-to-r from-teal-500 to-amber-400 opacity-30 blur-sm group-hover:opacity-75 transition duration-300" />
                  <div className="relative bg-white rounded-full p-0.5 shadow-md">
                    <GoogleLoginButton text="continue_with" theme="outline" className="w-full" />
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Villagers Live Counter */}
            <div className="pt-2">
              <div className="inline-flex items-center gap-2.5 rounded-2xl bg-slate-50 md:bg-white/60 border border-slate-200/80 px-3.5 py-2 text-xs text-slate-700 shadow-sm backdrop-blur-md">
                <div className="flex size-6 items-center justify-center rounded-full bg-teal-500/15 text-teal-700">
                  <Users className="size-3.5" />
                </div>
                <div className="flex flex-col text-[11px] leading-tight">
                  <span className="font-semibold text-slate-900">
                    {totalUsers > 0 ? `${totalUsers} Villagers` : "Growing Sanctuary"}
                  </span>
                  <span className="text-[10px] text-slate-500">finding peace today</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
