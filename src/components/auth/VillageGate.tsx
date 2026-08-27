import { useAuth } from "@/contexts/AuthContext";
import { GoogleLoginButton } from "./GoogleLoginButton";
import { Sparkles, Users } from "lucide-react";
import loginBg from "@/assets/login.png";

export function VillageGate() {
  const { totalUsers } = useAuth();

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-[#071326] p-3 sm:p-6 overflow-hidden">
      {/* Background ambient lighting */}
      <div className="pointer-events-none fixed -top-32 -left-32 size-96 rounded-full bg-cyan-500/10 blur-3xl" />
      <div className="pointer-events-none fixed -bottom-32 -right-32 size-96 rounded-full bg-blue-600/15 blur-3xl" />

      {/* Main Island Frame Container */}
      <div className="relative w-full max-w-5xl aspect-[4/3] max-h-[92vh] rounded-2xl sm:rounded-3xl overflow-hidden shadow-[0_25px_70px_-15px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,255,255,0.15)] animate-in fade-in zoom-in-95 duration-500">
        
        {/* Background Artwork login.png */}
        <img
          src={loginBg}
          alt="Ananda Island"
          className="absolute inset-0 size-full object-cover select-none pointer-events-none"
        />

        {/* Left-hand side content strictly contained in the white frosted area */}
        <div className="absolute left-[3.5%] sm:left-[4%] top-[5%] bottom-[5%] w-[28%] min-w-[190px] max-w-[245px] z-10 flex flex-col justify-between text-slate-800 pointer-events-auto">
          
          {/* Top Badge */}
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/80 border border-teal-600/20 px-2.5 py-1 shadow-sm backdrop-blur-md">
              <span className="flex size-1.5 rounded-full bg-teal-500 animate-pulse" />
              <span className="font-display text-[10px] sm:text-[11px] font-bold tracking-wider text-teal-900 uppercase">
                Ananda Sanctuary
              </span>
              <Sparkles className="size-2.5 text-amber-500" />
            </div>
          </div>

          {/* Center Welcome & Google Sign In */}
          <div className="my-auto py-2 space-y-2 sm:space-y-3">
            <div>
              <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-teal-700">
                Your Calm Escape
              </span>
              <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
                Welcome<span className="text-teal-600 font-serif italic">!</span>
              </h1>
            </div>

            <p className="text-[11px] sm:text-xs text-slate-600 font-medium leading-snug">
              Step across the crystal waters into your personal haven for peace of mind.
            </p>

            {/* Google Sign In Button */}
            <div className="pt-2 w-full">
              <GoogleLoginButton text="continue_with" theme="outline" width={200} className="w-full" />
            </div>
          </div>

          {/* Bottom Live Users Counter */}
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-white/70 border border-slate-200/80 px-2.5 py-1.5 text-[10px] sm:text-[11px] text-slate-700 shadow-sm backdrop-blur-md">
              <Users className="size-3 text-teal-700 shrink-0" />
              <span>
                {totalUsers > 0 ? (
                  <>
                    <strong className="text-slate-900 font-semibold">{totalUsers}</strong> villagers joined
                  </>
                ) : (
                  "A calm sanctuary"
                )}
              </span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
