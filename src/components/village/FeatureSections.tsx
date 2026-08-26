import {
  ArrowRight,
  BookOpen,
  HeartHandshake,
  MessageCircleHeart,
  Palette,
  Sparkles,
  Users,
} from "lucide-react";

type FeatureSectionsProps = {
  activeIsland: string | null;
  onActiveIslandChange: (island: string | null) => void;
};

const features = [
  {
    id: "guidebot",
    eyebrow: "WHEN YOU NEED TO BE UNDERSTOOD",
    title: "A place to put your feelings into words.",
    description:
      "GuideBot listens without judgment, validates what you're feeling, and helps you understand what might be weighing on you — then gently guides you toward what you can do next.",
    tagline: "Talk it out. Understand it. Take the next step.",
    icon: MessageCircleHeart,
    tone: "mint",
  },
  {
    id: "friendbot",
    eyebrow: "WHEN YOU DON'T NEED ADVICE",
    title: "Sometimes you just need a friend.",
    description:
      "When you're tired of being told to look on the bright side, you don't need another lecture. You need someone to yap with, laugh with, complain to, or simply sit beside you.",
    tagline: "No fixing. No lectures. Just a little company.",
    icon: HeartHandshake,
    tone: "rose",
  },
  {
    id: "activity",
    eyebrow: "WHEN YOU NEED A LITTLE DISTRACTION",
    title: "Make something. Write something. Feel something.",
    description:
      "Sometimes the easiest way to make space in your mind is to put something else onto the page.",
    tagline: "A little space for your thoughts and your creativity.",
    icon: Palette,
    tone: "lilac",
  },
  {
    id: "connect",
    eyebrow: "WHEN YOU CRAVE REAL CONNECTION",
    title: "Somewhere out there, someone gets it.",
    description:
      "Sometimes what we really need isn't an AI, an activity, or advice. It's another human being.",
    tagline:
      "No names. No profiles. No pretending. Just two humans talking.",
    icon: Users,
    tone: "amber",
  },
];

function toneClasses(tone: string) {
  switch (tone) {
    case "mint":
      return {
        icon: "bg-emerald-100/10 text-emerald-200 border-emerald-200/20",
        glow: "bg-emerald-300/10",
      };

    case "rose":
      return {
        icon: "bg-rose-100/10 text-rose-200 border-rose-200/20",
        glow: "bg-rose-300/10",
      };

    case "lilac":
      return {
        icon: "bg-violet-100/10 text-violet-200 border-violet-200/20",
        glow: "bg-violet-300/10",
      };

    case "amber":
      return {
        icon: "bg-amber-100/10 text-amber-200 border-amber-200/20",
        glow: "bg-amber-300/10",
      };

    default:
      return {
        icon: "bg-white/10 text-white border-white/20",
        glow: "bg-white/5",
      };
  }
}

export function FeatureSections({
  activeIsland,
  onActiveIslandChange,
}: FeatureSectionsProps) {
  return (
    <section className="relative overflow-hidden bg-village-ink text-village-cream">
      {/* =========================================================
          INTRODUCTION
          ========================================================= */}
      <section className="relative px-6 pb-24 pt-24 sm:px-10 sm:pb-32 sm:pt-32">
        {/* Small ambient glow */}
        <div
          className="
            pointer-events-none
            absolute
            left-1/2
            top-0
            h-[500px]
            w-[700px]
            -translate-x-1/2
            rounded-full
            bg-violet-300/[0.035]
            blur-3xl
          "
          aria-hidden
        />

        <div className="relative mx-auto max-w-4xl text-center">
          <div
            className="
              mb-6
              inline-flex
              items-center
              gap-2
              rounded-full
              border
              border-village-cream/15
              bg-village-cream/[0.06]
              px-4
              py-2
              text-[11px]
              font-semibold
              uppercase
              tracking-[0.18em]
              text-village-cream/75
            "
          >
            <Sparkles className="size-3.5" />
            Why Ananda exists
          </div>

          <h2
            className="
              font-display
              text-4xl
              font-extrabold
              leading-[1.08]
              tracking-tight
              text-village-cream
              sm:text-5xl
              lg:text-6xl
            "
          >
            Sometimes, you don't need
            <span className="block text-village-cream/65">
              to fix anything.
            </span>
          </h2>

          <div className="mx-auto mt-8 max-w-2xl space-y-5 text-base leading-8 text-village-cream/65 sm:text-lg">
            <p>
              We asked people what they do when they're sad, overwhelmed, or
              simply tired from life.
            </p>

            <p>
              Surprisingly, many told us they sleep — not because they're
              tired, but because sleep feels like an escape.
            </p>

            <p>
              Others told us they just wanted someone to talk to. Someone who
              wouldn't judge, lecture, or try to fix them. Someone who would
              simply understand.
            </p>

            <p className="font-medium text-village-cream/85">
              So we built Ananda.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================
          FOUR WAYS OF COMFORT
          ========================================================= */}
      <section className="relative px-6 pb-16 sm:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="mb-16 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-village-cream/40">
              Four little places
            </p>

            <h3
              className="
                mt-3
                font-display
                text-3xl
                font-bold
                tracking-tight
                text-village-cream
                sm:text-4xl
              "
            >
              Four different kinds of comfort.
            </h3>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {features.map((feature) => {
              const Icon = feature.icon;
              const tones = toneClasses(feature.tone);
              const isActive = activeIsland === feature.id;

              return (
                <article
                  key={feature.id}
                  onMouseEnter={() => onActiveIslandChange(feature.id)}
                  onMouseLeave={() => onActiveIslandChange(null)}
                  className={`
                    group
                    relative
                    overflow-hidden
                    rounded-[2rem]
                    border
                    border-village-cream/[0.08]
                    bg-village-cream/[0.035]
                    p-7
                    transition-all
                    duration-500
                    sm:p-9
                    ${
                      isActive
                        ? "-translate-y-1 bg-village-cream/[0.055] border-village-cream/[0.15]"
                        : ""
                    }
                  `}
                >
                  {/* Soft card glow */}
                  <div
                    className={`
                      pointer-events-none
                      absolute
                      -right-20
                      -top-20
                      h-56
                      w-56
                      rounded-full
                      opacity-0
                      blur-3xl
                      transition-opacity
                      duration-700
                      group-hover:opacity-100
                      ${tones.glow}
                    `}
                    aria-hidden
                  />

                  <div className="relative">
                    <div className="flex items-start justify-between gap-6">
                      <div
                        className={`
                          flex
                          size-14
                          shrink-0
                          items-center
                          justify-center
                          rounded-2xl
                          border
                          transition-transform
                          duration-500
                          group-hover:scale-105
                          ${tones.icon}
                        `}
                      >
                        <Icon className="size-6" />
                      </div>

                      <span
                        className="
                          pt-2
                          text-xs
                          font-medium
                          text-village-cream/25
                        "
                      >
                        {feature.id === "guidebot" && "01"}
                        {feature.id === "friendbot" && "02"}
                        {feature.id === "activity" && "03"}
                        {feature.id === "connect" && "04"}
                      </span>
                    </div>

                    <p
                      className="
                        mt-8
                        text-[11px]
                        font-semibold
                        uppercase
                        tracking-[0.16em]
                        text-village-cream/40
                      "
                    >
                      {feature.eyebrow}
                    </p>

                    <h4
                      className="
                        mt-3
                        max-w-lg
                        font-display
                        text-2xl
                        font-bold
                        leading-tight
                        text-village-cream
                        sm:text-3xl
                      "
                    >
                      {feature.title}
                    </h4>

                    <p
                      className="
                        mt-5
                        max-w-xl
                        text-sm
                        leading-7
                        text-village-cream/55
                        sm:text-base
                      "
                    >
                      {feature.description}
                    </p>

                    <div
                      className="
                        mt-7
                        flex
                        items-center
                        gap-2
                        text-sm
                        font-medium
                        text-village-cream/70
                      "
                    >
                      <span>{feature.tagline}</span>
                    </div>

                    <div
                      className="
                        mt-7
                        flex
                        items-center
                        gap-2
                        text-xs
                        font-semibold
                        uppercase
                        tracking-wider
                        text-village-cream/35
                        transition-all
                        duration-300
                        group-hover:gap-3
                        group-hover:text-village-cream/65
                      "
                    >
                      Explore this island
                      <ArrowRight className="size-3.5" />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================
          ACTIVITY ZONE — TWO EXPERIENCES
          ========================================================= */}
      <section className="relative px-6 py-28 sm:px-10 sm:py-36">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-village-cream/40">
              Inside ActivityZone
            </p>

            <h3
              className="
                mt-3
                font-display
                text-3xl
                font-bold
                text-village-cream
                sm:text-4xl
              "
            >
              Make something. Write something.
            </h3>

            <p className="mt-5 text-sm leading-7 text-village-cream/50 sm:text-base">
              Sometimes the easiest way to make a little space in your mind is
              to put something else onto the page.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Library */}
            <div
              className="
                rounded-[2rem]
                border
                border-village-cream/[0.08]
                bg-village-cream/[0.035]
                p-8
                sm:p-10
              "
            >
              <div
                className="
                  flex
                  size-12
                  items-center
                  justify-center
                  rounded-2xl
                  border
                  border-violet-200/15
                  bg-violet-100/10
                  text-violet-200
                "
              >
                <BookOpen className="size-5" />
              </div>

              <h4 className="mt-7 font-display text-2xl font-bold text-village-cream">
                Library of Thoughts
              </h4>

              <p className="mt-4 text-sm leading-7 text-village-cream/55">
                A private little corner for everything that's been on your
                mind. Journal about your day, leave yourself a note, or simply
                write without worrying about how it sounds.
              </p>

              <div className="mt-7 text-sm font-medium text-village-cream/60">
                A quiet place for your thoughts.
              </div>
            </div>

            {/* Draw with stranger */}
            <div
              className="
                rounded-[2rem]
                border
                border-village-cream/[0.08]
                bg-village-cream/[0.035]
                p-8
                sm:p-10
              "
            >
              <div
                className="
                  flex
                  size-12
                  items-center
                  justify-center
                  rounded-2xl
                  border
                  border-rose-200/15
                  bg-rose-100/10
                  text-rose-200
                "
              >
                <Palette className="size-5" />
              </div>

              <h4 className="mt-7 font-display text-2xl font-bold text-village-cream">
                Draw With a Stranger
              </h4>

              <p className="mt-4 text-sm leading-7 text-village-cream/55">
                Pick up a color and create something alongside someone you've
                never met. You don't need to share your name, your story, or
                anything about yourself. Just make something together.
              </p>

              <div className="mt-7 text-sm font-medium text-village-cream/60">
                Two strangers. One little drawing.
              </div>
            </div>
          </div>

          <p className="mt-10 text-center font-display text-lg font-semibold text-village-cream/55">
            A small reminder that you're not alone.
          </p>
        </div>
      </section>

      {/* =========================================================
          CONNECT — EMOTIONAL CLOSING
          ========================================================= */}
      <section className="relative px-6 pb-32 pt-20 sm:px-10 sm:pb-44">
        <div className="mx-auto max-w-4xl text-center">
          <div
            className="
              mx-auto
              flex
              size-16
              items-center
              justify-center
              rounded-3xl
              border
              border-amber-200/15
              bg-amber-100/10
              text-amber-200
            "
          >
            <Users className="size-7" />
          </div>

          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-village-cream/40">
            When you crave real connection
          </p>

          <h3
            className="
              mt-4
              font-display
              text-4xl
              font-extrabold
              leading-tight
              text-village-cream
              sm:text-5xl
              lg:text-6xl
            "
          >
            Somewhere out there,
            <span className="block text-village-cream/60">
              someone gets it.
            </span>
          </h3>

          <div className="mx-auto mt-8 max-w-2xl space-y-5 text-sm leading-7 text-village-cream/55 sm:text-base">
            <p>
              Sometimes what we really need isn't an AI, an activity, or
              advice. It's another human being.
            </p>

            <p>
              Connect lets you talk to a complete stranger without revealing
              who you are. Share what's on your mind, listen to someone else's
              story, and remember that behind every screen is another person
              trying to get through their own day.
            </p>
          </div>

          <div
            className="
              mx-auto
              mt-10
              inline-flex
              max-w-xl
              items-center
              gap-3
              rounded-full
              border
              border-village-cream/10
              bg-village-cream/[0.04]
              px-6
              py-3
              text-sm
              font-medium
              text-village-cream/70
            "
          >
            <Sparkles className="size-4 text-amber-200/70" />
            No names. No profiles. No pretending. Just two humans talking.
          </div>
        </div>
      </section>

      {/* =========================================================
          ENDING
          ========================================================= */}
      <section className="px-6 pb-24 text-center sm:px-10">
        <div className="mx-auto max-w-2xl">
          <p className="font-display text-2xl font-bold text-village-cream/80 sm:text-3xl">
            There's always a little place to land.
          </p>

          <p className="mt-4 text-sm text-village-cream/35">
            Welcome to Ananda.
          </p>
        </div>
      </section>
    </section>
  );
}