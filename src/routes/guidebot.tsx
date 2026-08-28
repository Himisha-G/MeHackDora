import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import guidebotBg from "@/assets/guidebot-bg.png";
import { AIAccessModal } from "@/components/AIAccessModal";
import { useAIAccess } from "@/hooks/useAIAccess";

export const Route = createFileRoute("/guidebot")({
  head: () => ({
    meta: [
      { title: "GuideBot — Ananda" },
      {
        name: "description",
        content:
          "GuideBot is here to help you understand what you're feeling and find your next step.",
      },
      { property: "og:title", content: "GuideBot — Ananda" },
      {
        property: "og:description",
        content: "A gentle guide whenever you need one.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GuideBotPage,
});

const API_URL = "https://mannbackend.onrender.com/chat";

type Mood = {
  id: string;
  label: string;
  emoji: string;
};

const moods: Mood[] = [
  { id: "happy", label: "Happy", emoji: "😊" },
  { id: "sad", label: "Sad", emoji: "😔" },
  { id: "anxious", label: "Anxious", emoji: "😟" },
  { id: "irritable", label: "Irritable", emoji: "😠" },
  { id: "calm", label: "Calm", emoji: "😌" },
  { id: "neutral", label: "Neutral", emoji: "😐" },
];

type Message = {
  id: string;
  role: "user" | "bot";
  text: string;
};

function getUserId() {
  const existing = localStorage.getItem("ananda_user_uuid");

  if (existing) return existing;

  const newId = crypto.randomUUID();
  localStorage.setItem("ananda_user_uuid", newId);

  return newId;
}

function extractText(content: unknown): string {
  if (typeof content === "string") {
    return content;
  }

  if (Array.isArray(content)) {
    return content
      .map((item) => {
        if (typeof item === "string") return item;

        if (typeof item === "object" && item !== null && "text" in item) {
          return String((item as { text: unknown }).text);
        }

        return "";
      })
      .filter(Boolean)
      .join("");
  }

  return String(content ?? "");
}

function GuideBotPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "bot",
      text: "Hi, I'm GuideBot. 🌿 I'm here to help you make sense of what's on your mind. You don't have to figure everything out at once.",
    },
  ]);

  const [input, setInput] = useState("");
  const [selectedMood, setSelectedMood] = useState<Mood | null>(null);
  const [showMoods, setShowMoods] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isFirstMessage, setIsFirstMessage] = useState(true);
  const [userUuid, setUserUuid] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // ---------------------------------------------------------
  // ACCESS CONTROL — free tier first, then judge code / own key
  // ---------------------------------------------------------
  const {
    mode,
    hasOverride,
    accessToken,
    ownApiKey,
    refreshAccess,

    freeRemaining,
    freeLimit,
    freeExhausted,
    fetchFreeUsage,
    setFreeRemaining,
  } = useAIAccess();

  const [showAccessModal, setShowAccessModal] = useState(false);

  useEffect(() => {
    const uuid = getUserId();
    setUserUuid(uuid);
    // Check remaining free messages right away so the counter is
    // accurate before the person even sends their first message.
    fetchFreeUsage(uuid);
  }, [fetchFreeUsage]);

  // If someone already used up their free messages in an earlier visit
  // and has no judge code / own key stored, greet them with the modal
  // instead of letting them send a message that'll just bounce with 402.
  useEffect(() => {
    if (freeExhausted && !hasOverride) {
      setShowAccessModal(true);
    }
  }, [freeExhausted, hasOverride]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  async function sendMessage() {
    const text = input.trim();

    if (!text || loading) return;

    if (!userUuid) {
      console.error("User UUID has not been initialized yet.");
      return;
    }

    // Only block proactively once we KNOW the free tier is exhausted
    // and there's no judge code / own key in play. Otherwise let the
    // request go through — the backend is the source of truth.
    if (freeExhausted && !hasOverride) {
      setShowAccessModal(true);
      return;
    }

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      text,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const moodContext = selectedMood
        ? `The user's current mood is "${selectedMood.label}".`
        : "The user has not selected a mood.";

      const prompt = `${moodContext}

User says:
${text}

Respond as GuideBot: warm, supportive, thoughtful and practical. Help the user understand what they are experiencing and gently guide them toward a helpful next step. Do not be judgmental. Do not overwhelm them with advice.`;

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_uuid: userUuid,
          zone_name: "home",
          prompt,
          ...(mode === "session" && accessToken
            ? { access_token: accessToken }
            : {}),
          ...(mode === "own-key" && ownApiKey
            ? { user_api_key: ownApiKey }
            : {}),
        }),
      });

      if (!response.ok) {
        // 402 = free tier exhausted. 400/401/429/502 = a judge token
        // or own-key request was rejected/expired/rate-limited server-side.
        if ([400, 401, 402, 429, 502].includes(response.status)) {
          if (response.status === 402) {
            setFreeRemaining(0);
          }

          setShowAccessModal(true);
        }

        throw new Error(`Server returned ${response.status}`);
      }

      const data = await response.json();

      const history = Array.isArray(data.messages) ? data.messages : [];

      const lastAIMessage = [...history]
        .reverse()
        .find(
          (message: any) =>
            message.type === "ai" || message.type === "assistant",
        );

      const botText = lastAIMessage
        ? extractText(lastAIMessage.content)
        : "I'm here with you. Tell me a little more about what's going on.";

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "bot",
          text: botText,
        },
      ]);

      setIsFirstMessage(false);

      // Keep the "X free messages left" note in sync after every
      // successful free-tier send. This also self-heals the counter
      // if the initial /free-usage fetch on mount silently failed or
      // hadn't resolved yet (e.g. Render cold start) — the backend's
      // /chat free-tier route returns both fields on every response.
      if (typeof data.free_remaining === "number") {
        setFreeRemaining(data.free_remaining);
      }

      if (typeof data.free_limit === "number") {

      }
    } catch (error) {
      console.error("GuideBot error:", error);

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "bot",
          text: "I'm having a little trouble connecting right now. Give me another moment and try again. 🌿",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  }

  return (
    <main
      className="relative min-h-screen w-full overflow-hidden bg-[#120c08]"
      style={{
        backgroundImage: `url(${guidebotBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Background overlay */}
      <div className="absolute inset-0 bg-black/25 sm:bg-black/15" />

      {/* Top back navigation */}
      <div className="absolute left-4 top-4 z-30 sm:left-8 sm:top-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/40 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md transition-all hover:bg-black/60 active:scale-95 sm:text-sm"
        >
          <ArrowLeft className="size-4" />
          <span>Back to village</span>
        </Link>
      </div>

      {/* GuideBot panel */}
      <div className="relative z-20 flex min-h-screen items-center justify-center p-3 pt-16 sm:p-0">
        <section
          className="
            flex
            h-[85dvh]
            w-[94vw]
            max-w-md
            flex-col
            overflow-hidden
            rounded-[26px]
            border
            border-white/15
            bg-[#17110d]/85
            shadow-[0_25px_80px_rgba(0,0,0,0.55)]
            backdrop-blur-xl
            sm:absolute
            sm:right-[4vw]
            sm:top-1/2
            sm:h-[82vh]
            sm:w-[min(470px,38vw)]
            sm:min-w-[360px]
            sm:-translate-y-1/2
            sm:rounded-[30px]
            sm:bg-[#17110d]/65
          "
        >
        {/* HEADER */}
        <header
          className="
            flex
            items-center
            gap-4
            border-b
            border-white/10
            px-6
            py-5
          "
        >
          <div
            className="
              flex
              h-12
              w-12
              shrink-0
              items-center
              justify-center
              rounded-full
              border
              border-amber-200/20
              bg-amber-100/10
              text-2xl
              shadow-inner
            "
          >
            ✦
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-semibold tracking-wide text-white">
              GuideBot
            </h1>

            <div className="mt-0.5 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]" />

              <p className="text-xs text-white/55">
                A gentle guide whenever you need one
              </p>
            </div>
          </div>

          {/* Free-message counter — only shown while on the free tier */}
          {!hasOverride && freeRemaining !== null && freeLimit !== null && (
            <div
              className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-[11px] font-semibold ${
                freeRemaining <= 3
                  ? "border-red-300/25 bg-red-300/10 text-red-200/90"
                  : "border-white/10 bg-white/[0.06] text-white/55"
              }`}
            >
              {freeRemaining}/{freeLimit} free left
            </div>
          )}
        </header>

        {/* CHAT */}
        <div
          className="
            flex-1
            space-y-5
            overflow-y-auto
            px-5
            py-6
            scrollbar-thin
            scrollbar-thumb-white/10
          "
        >
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`
                  max-w-[84%]
                  rounded-2xl
                  px-4
                  py-3
                  text-sm
                  leading-6
                  shadow-sm
                  ${
                    message.role === "user"
                      ? "rounded-br-md bg-amber-500/80 text-white"
                      : "rounded-bl-md border border-white/10 bg-white/[0.08] text-white/85"
                  }
                `}
              >
                {message.role === "bot" && (
                  <div className="mb-1 text-[11px] font-medium text-amber-300/80">
                    GuideBot
                  </div>
                )}

                <p className="whitespace-pre-wrap">{message.text}</p>
              </div>
            </div>
          ))}

          {/* Thinking / Render wake-up message */}
          {loading && (
            <div className="flex justify-start">
              <div
                className="
                  max-w-[88%]
                  rounded-2xl
                  rounded-bl-md
                  border
                  border-amber-200/10
                  bg-white/[0.08]
                  px-4
                  py-3
                  shadow-sm
                "
              >
                <div className="mb-2 text-[11px] font-medium text-amber-300/80">
                  GuideBot
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/50 [animation-delay:-0.3s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/50 [animation-delay:-0.15s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/50" />
                  </div>

                  {isFirstMessage && (
                    <span className="ml-1 text-xs leading-relaxed text-white/50">
                      Your first message may take up to 50 seconds.
                      <br />
                      Please wait — it gets much faster after that. 🌿
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* MOOD SECTION */}
        <div className="border-t border-white/10 px-5 pt-4">
          {/* Mood button */}
          <button
            type="button"
            onClick={() => setShowMoods((prev) => !prev)}
            className="
              flex
              w-full
              items-center
              justify-between
              rounded-2xl
              border
              border-white/10
              bg-white/[0.055]
              px-4
              py-3.5
              text-left
              transition
              hover:border-amber-200/20
              hover:bg-white/[0.08]
            "
          >
            <div className="flex items-center gap-3">
              <div
                className="
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-full
                  bg-black/20
                  text-xl
                "
              >
                {selectedMood?.emoji ?? "🌿"}
              </div>

              <div>
                <p
                  className="
                    text-[10px]
                    font-medium
                    uppercase
                    tracking-[0.2em]
                    text-amber-300/75
                  "
                >
                  How are you feeling today?
                </p>

                <p className="mt-1 text-sm text-white/80">
                  {selectedMood ? selectedMood.label : "Pick a mood"}
                </p>
              </div>
            </div>

            <span className="text-sm text-white/40">
              {showMoods ? "⌃" : "⌄"}
            </span>
          </button>

          {/* Mood choices */}
          {showMoods && (
            <div
              className="
                mt-3
                grid
                grid-cols-3
                gap-2
                rounded-2xl
                border
                border-white/10
                bg-black/35
                p-2
              "
            >
              {moods.map((mood) => {
                const selected = selectedMood?.id === mood.id;

                return (
                  <button
                    key={mood.id}
                    type="button"
                    onClick={() => {
                      setSelectedMood(mood);
                      setShowMoods(false);
                    }}
                    className={`
                      group
                      flex
                      flex-col
                      items-center
                      justify-center
                      gap-1.5
                      rounded-xl
                      border
                      px-2
                      py-3
                      transition
                      ${
                        selected
                          ? "border-amber-300/50 bg-amber-400/15"
                          : "border-white/5 bg-white/[0.035] hover:border-white/10 hover:bg-white/[0.08]"
                      }
                    `}
                  >
                    <span
                      className="
                        text-2xl
                        transition
                        group-hover:scale-110
                      "
                    >
                      {mood.emoji}
                    </span>

                    <span
                      className={`
                        text-[11px]
                        font-medium
                        ${selected ? "text-amber-200" : "text-white/70"}
                      `}
                    >
                      {mood.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* INPUT */}
        <div className="p-5">
          <div
            className="
              flex
              items-end
              gap-2
              rounded-2xl
              border
              border-white/10
              bg-black/30
              p-2
              transition
              focus-within:border-amber-300/30
              focus-within:bg-black/40
            "
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              placeholder="Tell me what's on your mind..."
              disabled={loading}
              className="
                max-h-28
                min-h-[48px]
                flex-1
                resize-none
                bg-transparent
                px-3
                py-3
                text-sm
                leading-6
                text-white
                outline-none
                placeholder:text-white/30
              "
            />

            <button
              type="button"
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              className="
                flex
                h-11
                w-11
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-amber-500
                text-xl
                text-black
                shadow-lg
                transition
                hover:bg-amber-400
                disabled:cursor-not-allowed
                disabled:opacity-30
              "
              aria-label="Send message"
            >
              ➤
            </button>
          </div>

          <div className="mt-3 flex items-center justify-center gap-2">
            <span className="text-xs text-white/30">✦</span>

            <p className="text-[11px] text-white/35">
              {hasOverride
                ? "A safe little space to figure things out."
                : freeRemaining !== null && freeLimit !== null
                ? `${freeRemaining} of ${freeLimit} free messages left · a safe little space to figure things out.`
                : "A safe little space to figure things out."}
            </p>
          </div>
        </div>
      </section>
      </div>

      {showAccessModal && (
        <AIAccessModal
          freeLimit={freeLimit}
          onGranted={() => {
            refreshAccess();
            setShowAccessModal(false);
          }}
        />
      )}
    </main>
  );
}