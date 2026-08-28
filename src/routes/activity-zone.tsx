import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, Brush } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import activityZoneBg from "@/assets/activityzone-bg.png";

export const Route = createFileRoute("/activity-zone")({
  head: () => ({
    meta: [
      { title: "ActivityZone — Ananda" },
      {
        name: "description",
        content:
          "A quiet corner of Ananda for reading, coloring and gentle creative activities.",
      },
      { property: "og:title", content: "ActivityZone — Ananda" },
      {
        property: "og:description",
        content: "Library of your thoughts and coloring with a stranger.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),

  component: ActivityZoneWorld,
});

/* ===============================================================
   ACTIVITY TYPE
   =============================================================== */

type Activity = {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  href: "/notes" | "/coloring";
};

/* ===============================================================
   ACTIVITIES
   ---------------------------------------------------------------
   Named constants instead of an indexed array — avoids the
   `Activity | undefined` type you'd get from ACTIVITIES[0] /
   ACTIVITIES[1] under strict indexed-access settings, since we
   only ever have exactly these two signs.
   =============================================================== */

const LIBRARY_ACTIVITY: Activity = {
  title: "Library",
  subtitle: "of your thoughts",
  icon: BookOpen,
  href: "/notes",
};

const COLORING_ACTIVITY: Activity = {
  title: "Coloring",
  subtitle: "color with a stranger",
  icon: Brush,
  href: "/coloring",
};

/* ===============================================================
   ACTIVITY ZONE
   =============================================================== */

function ActivityZoneWorld() {
  const navigate = useNavigate();

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#073f47]">
      {/* =========================================================
          FULL SCREEN BACKGROUND
      ========================================================= */}

      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url(${activityZoneBg})`,
        }}
        aria-hidden="true"
      />

      {/* Very subtle dark overlay for readability */}
      <div className="fixed inset-0 bg-black/10" aria-hidden="true" />

      {/* =========================================================
          CONTENT
      ========================================================= */}

      <div className="relative z-10 min-h-screen w-full">
        {/* =======================================================
            BACK TO VILLAGE
        ======================================================= */}

        <div className="absolute left-6 top-6 z-30 sm:left-10 sm:top-8">
          <button
            type="button"
            onClick={() => navigate({ to: "/" })}
            className="
              group
              inline-flex
              items-center
              gap-2
              rounded-full
              border
              border-white/40
              bg-white/85
              px-5
              py-2.5
              font-display
              text-sm
              font-semibold
              text-slate-900
              shadow-[0_5px_20px_rgba(0,0,0,0.18)]
              backdrop-blur-md
              transition-all
              duration-300
              hover:-translate-y-0.5
              hover:bg-white
              hover:shadow-[0_8px_25px_rgba(0,0,0,0.25)]
            "
          >
            <ArrowLeft
              className="
                size-4
                transition-transform
                duration-300
                group-hover:-translate-x-1
              "
            />

            <span>Back to the village</span>
          </button>
        </div>

        {/* =======================================================
            DESKTOP ACTIVITY SIGNS (Hidden on small mobile screens)
        ======================================================= */}

        <div className="hidden sm:block relative min-h-screen w-full">
          {/* LIBRARY */}
          <ActivitySign
            activity={LIBRARY_ACTIVITY}
            position="left"
            onClick={() => navigate({ to: LIBRARY_ACTIVITY.href })}
          />

          {/* COLORING */}
          <ActivitySign
            activity={COLORING_ACTIVITY}
            position="right"
            onClick={() => navigate({ to: COLORING_ACTIVITY.href })}
          />
        </div>

        {/* =======================================================
            MOBILE ACTIVITY CARDS (Visible on mobile < sm)
        ======================================================= */}
        <div className="flex sm:hidden min-h-screen flex-col justify-end px-5 pb-16 pt-24">
          <div className="mb-6 text-center">
            <h1 className="font-display text-3xl font-extrabold text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
              Activity Zone
            </h1>
            <p className="mt-1.5 text-xs text-white/80 drop-shadow">
              Choose your quiet creative space
            </p>
          </div>

          <div className="flex flex-col gap-4">
            {/* Card 1: Library */}
            <button
              type="button"
              onClick={() => navigate({ to: LIBRARY_ACTIVITY.href })}
              className="flex items-center gap-4 rounded-3xl border border-white/30 bg-slate-900/85 p-4 text-left shadow-2xl backdrop-blur-lg transition-transform active:scale-95"
            >
              <div className="grid size-14 shrink-0 place-items-center rounded-2xl border-2 border-sky-100 bg-sky-200 shadow-md">
                <BookOpen className="size-7 text-slate-800" strokeWidth={2.2} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="font-display text-lg font-bold text-white">Library</span>
                  <span className="text-amber-300 text-xs">✦</span>
                </div>
                <p className="text-xs text-white/70">
                  Journaling & Wall of Confession
                </p>
              </div>
              <span className="text-white/60 text-lg font-bold">→</span>
            </button>

            {/* Card 2: Coloring */}
            <button
              type="button"
              onClick={() => navigate({ to: COLORING_ACTIVITY.href })}
              className="flex items-center gap-4 rounded-3xl border border-white/30 bg-slate-900/85 p-4 text-left shadow-2xl backdrop-blur-lg transition-transform active:scale-95"
            >
              <div className="grid size-14 shrink-0 place-items-center rounded-2xl border-2 border-sky-100 bg-sky-200 shadow-md">
                <Brush className="size-7 text-slate-800" strokeWidth={2.2} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="font-display text-lg font-bold text-white">Coloring</span>
                  <span className="text-amber-300 text-xs">✦</span>
                </div>
                <p className="text-xs text-white/70">
                  Color together with a stranger
                </p>
              </div>
              <span className="text-white/60 text-lg font-bold">→</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

/* ===============================================================
   ACTIVITY SIGN
   =============================================================== */

function ActivitySign({
  activity,
  position,
  onClick,
}: {
  activity: Activity;
  position: "left" | "right";
  onClick: () => void;
}) {
  const Icon = activity.icon;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${activity.title} — ${activity.subtitle}`}
      className={`
        group
        absolute
        z-20
        flex
        flex-col
        items-center
        transition-all
        duration-500

        ${
          position === "left"
            ? `
              left-[16%]
              top-[38%]

              sm:left-[18%]
              sm:top-[36%]

              lg:left-[21%]
              lg:top-[37%]
            `
            : `
              right-[16%]
              top-[38%]

              sm:right-[18%]
              sm:top-[36%]

              lg:right-[21%]
              lg:top-[37%]
            `
        }
      `}
    >
      {/* =========================================================
          DARK HOME-PAGE STYLE SIGN
      ========================================================= */}

      <div
        className="
          relative
          flex
          items-center
          justify-center
          gap-1
          rounded-full
          border
          border-white/30
          bg-slate-800/90
          px-6
          py-2.5
          shadow-[0_7px_25px_rgba(0,0,0,0.28)]
          backdrop-blur-md
          transition-all
          duration-300
          group-hover:-translate-y-1
          group-hover:scale-105
          group-hover:bg-slate-800
          group-hover:shadow-[0_12px_32px_rgba(0,0,0,0.35)]
        "
      >
        {/* Soft glow */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            inset-0
            rounded-full
            bg-white/10
            opacity-0
            blur-md
            transition-opacity
            duration-300
            group-hover:opacity-100
          "
        />

        {/* TITLE */}

        <span
          className="
            relative
            font-display
            text-base
            font-bold
            tracking-wide
            text-white
            drop-shadow-[0_2px_4px_rgba(0,0,0,0.25)]
            sm:text-lg
          "
        >
          {activity.title}
        </span>

        {/* STAR */}

        <span
          aria-hidden="true"
          className="
            relative
            ml-1
            text-sm
            text-white/90
            transition-transform
            duration-300
            group-hover:rotate-12
          "
        >
          ✦
        </span>
      </div>

      {/* =========================================================
          CONNECTOR
      ========================================================= */}

      <div
        aria-hidden="true"
        className="
          h-3
          w-px
          bg-white/60
          shadow-[0_0_5px_rgba(255,255,255,0.5)]
        "
      />

      {/* =========================================================
          LIGHT BLUE CIRCLE
      ========================================================= */}

      <div
        className="
          relative
          grid
          size-[68px]
          place-items-center
          rounded-full

          border-[4px]
          border-sky-100

          bg-sky-200

          shadow-[0_8px_28px_rgba(0,0,0,0.32)]

          transition-all
          duration-300

          group-hover:scale-110
          group-hover:rotate-3
          group-hover:border-sky-50
          group-hover:bg-sky-100
          group-hover:shadow-[0_12px_35px_rgba(0,0,0,0.4)]

          sm:size-[76px]
        "
      >
        {/* Inner glass effect */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            inset-[3px]
            rounded-full
            border
            border-white/40
            bg-white/10
          "
        />

        {/* ICON */}

        <Icon
          className="
            relative
            z-10
            size-7
            text-slate-800
            transition-transform
            duration-300
            group-hover:scale-110
            sm:size-8
          "
          strokeWidth={2}
        />

        {/* Small shine */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            left-2
            top-2
            size-4
            rounded-full
            bg-white/50
            blur-[2px]
            opacity-70
            transition-opacity
            duration-300
            group-hover:opacity-100
          "
        />
      </div>

      {/* =========================================================
          SUBTITLE
      ========================================================= */}

      <span
        className="
          mt-3
          max-w-[150px]
          text-center
          font-display
          text-xs
          font-medium
          italic
          leading-relaxed
          text-white/90
          drop-shadow-[0_2px_5px_rgba(0,0,0,0.7)]
          transition-all
          duration-300
          group-hover:text-white
        "
      >
        {activity.subtitle}
      </span>
    </button>
  );
}