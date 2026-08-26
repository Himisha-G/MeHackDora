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
      {
        property: "og:title",
        content: "ActivityZone — Ananda",
      },
      {
        property: "og:description",
        content:
          "Library of your thoughts and coloring with a stranger.",
      },
      {
        property: "og:type",
        content: "website",
      },
      {
        name: "twitter:card",
        content: "summary_large_image",
      },
    ],
  }),
  component: ActivityZoneWorld,
});

type Activity = {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  href: "/notes" | "/coloring";
};

const ACTIVITIES: Activity[] = [
  {
    title: "Library",
    subtitle: "of your thoughts",
    icon: BookOpen,
    href: "/notes",
  },
  {
    title: "Coloring",
    subtitle: "color with a stranger",
    icon: Brush,
    href: "/coloring",
  },
];

function ActivityZoneWorld() {
  const navigate = useNavigate();

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#073f47]">
      {/* =========================================================
          FULL-SCREEN BACKGROUND
      ========================================================= */}
      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url(${activityZoneBg})`,
        }}
        aria-hidden="true"
      />

      {/* Very subtle atmospheric overlay */}
      <div
        className="fixed inset-0 bg-black/10"
        aria-hidden="true"
      />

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
              border border-white/40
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
            ACTIVITY SIGN CONTAINER
        ======================================================= */}
        <div className="relative min-h-screen w-full">
          {/* =====================================================
              LIBRARY
          ===================================================== */}
          <ActivitySign
            activity={ACTIVITIES[0]}
            position="left"
            onClick={() => navigate({ to: ACTIVITIES[0].href })}
          />

          {/* =====================================================
              COLORING
          ===================================================== */}
          <ActivitySign
            activity={ACTIVITIES[1]}
            position="right"
            onClick={() => navigate({ to: ACTIVITIES[1].href })}
          />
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
          SIGN / LABEL
          Same general visual language as the home-page signs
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

          bg-slate-800/85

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
        {/* tiny glow behind sign */}
        <div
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
          LITTLE CONNECTOR
          Makes it feel like the sign is hanging above the icon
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
          CIRCULAR ICON
          Similar to the home-page clickable circles
      ========================================================= */}
      <div
        className="
          relative
          grid
          size-[68px]
          place-items-center

          rounded-full

          border-[4px]
          border-white/80

          bg-sky-200

          shadow-[0_8px_28px_rgba(0,0,0,0.32)]

          transition-all
          duration-300

          group-hover:scale-110
          group-hover:rotate-3
          group-hover:shadow-[0_12px_35px_rgba(0,0,0,0.4)]

          sm:size-[76px]
        "
      >
        {/* inner glass effect */}
        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            inset-[3px]
            rounded-full
            border
            border-white/30
            bg-white/10
          "
        />

        <Icon
          className="
            relative
            z-10
            size-7
            text-village-ink
            transition-transform
            duration-300
            group-hover:scale-110
            sm:size-8
          "
          strokeWidth={2}
        />

        {/* hover shine */}
        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            left-2
            top-2
            size-4
            rounded-full
            bg-white/45
            blur-[2px]
            opacity-60
            transition-opacity
            duration-300
            group-hover:opacity-100
          "
        />
      </div>

      {/* =========================================================
          SUBTITLE
          Small text beneath the icon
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