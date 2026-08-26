import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import guidebotBg from "@/assets/guidebot-bg.png";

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

type MoodData = {
  id: string;
  label: string;
  emoji: string;
  steps: string[];
};

const moodsData: MoodData[] = [
  {
    id: "overwhelmed",
    label: "Overwhelmed",
    emoji: "🌊",
    steps: [
      "Pause and take a deep breath.",
      "Focus on one single task.",
      "Write down your thoughts.",
      "Step away for 5 minutes.",
    ],
  },
  {
    id: "heavy",
    label: "Heavy",
    emoji: "🌧️",
    steps: [
      "Be gentle with yourself.",
      "Wrap yourself in a warm blanket.",
      "Listen to calming music.",
      "Remember this feeling will pass.",
    ],
  },
  {
    id: "anxious",
    label: "Anxious",
    emoji: "🌪️",
    steps: [
      "Notice 5 things you can see.",
      "Feel your feet on the ground.",
      "Try the box breathing tool below.",
      "Remind yourself you are safe here.",
    ],
  },
  {
    id: "tired",
    label: "Tired",
    emoji: "🔋",
    steps: [
      "Close your eyes for a moment.",
      "Hydrate with a glass of water.",
      "Stretch your neck and shoulders.",
      "Permit yourself to rest.",
    ],
  },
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
  if (typeof content === "string") return content;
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

function BoxBreathing() {
  const [phase, setPhase] = useState<"Inhale" | "Hold" | "Exhale" | "HoldOut">(
    "Inhale",
  );
  const [isActive, setIsActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(4);

  useEffect(() => {
    if (!isActive) {
      setPhase("Inhale");
      setTimeLeft(4);
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setPhase((p) =>
            p === "Inhale"
              ? "Hold"
              : p === "Hold"
                ? "Exhale"
                : p === "Exhale"
                  ? "HoldOut"
                  : "Inhale",
          );
          return 4;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isActive]);

  const scale = phase === "Inhale" || phase === "Hold" ? 1 : 0.4;
  const transitionDuration =
    phase === "Inhale" || phase === "Exhale" ? "4000ms" : "0ms";

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5 text-center backdrop-blur-md">
      <h3 className="mb-4 text-sm font-semibold tracking-wide text-white/90">
        Box Breathing
      </h3>
      <div className="relative mx-auto mb-4 flex size-32 items-center justify-center rounded-full border-2 border-white/10">
        <div
          className="absolute inset-0 rounded-full bg-emerald-500/20 ease-linear"
          style={{
            transform: `scale(${scale})`,
            transitionProperty: "transform",
            transitionDuration,
          }}
        />
        <div className="relative z-10 flex flex-col items-center">
          <div className="font-display text-lg font-bold tracking-widest text-emerald-300 uppercase">
            {isActive ? (phase === "HoldOut" ? "Hold" : phase) : "Ready"}
          </div>
          <div className="text-xs text-white/50 mt-1">
            {isActive ? `${timeLeft}s` : "4-4-4-4"}
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setIsActive(!isActive)}
        className={`rounded-full px-5 py-2 text-xs font-semibold tracking-wider uppercase transition-colors ${
          isActive
            ? "bg-white/10 text-white hover:bg-white/20"
            : "bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30 border border-emerald-500/20"
        }`}
      >
        {isActive ? "Stop" : "Start"}
      </button>
    </div>
  );
}

function PressAndHold() {
  const [holding, setHolding] = useState(false);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (holding) {
      interval = setInterval(
        () => setScale((s) => Math.min(s + 0.05, 1.5)),
        50,
      );
    } else {
      interval = setInterval(() => setScale((s) => Math.max(s - 0.1, 1)), 50);
    }
    return () => clearInterval(interval);
  }, [holding]);

  return (
    <div className="flex flex-col items-center p-5 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md">
      <h3 className="mb-2 text-sm font-semibold tracking-wide text-white/90">
        Release Tension
      </h3>
      <p className="mb-6 text-xs text-white/50 text-center">
        Press and hold to gather tension. Release to let it go.
      </p>
      <button
        onPointerDown={() => setHolding(true)}
        onPointerUp={() => setHolding(false)}
        onPointerLeave={() => setHolding(false)}
        className="flex size-24 items-center justify-center rounded-full border border-rose-500/40 bg-rose-500/20 transition-transform ease-linear"
        style={{
          transform: `scale(${scale})`,
          boxShadow: holding
            ? `0 0 ${scale * 20}px rgba(244,63,94,0.5)`
            : "none",
        }}
      >
        <span className="text-sm font-semibold text-rose-200 uppercase tracking-wider">
          {holding ? "Release..." : "Hold"}
        </span>
      </button>
    </div>
  );
}

function MindfulRhythm() {
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setPulse(true);
      setTimeout(() => setPulse(false), 500);
    }, 2000); // 30 bpm
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center p-5 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md">
      <h3 className="mb-2 text-sm font-semibold tracking-wide text-white/90">
        Mindful Rhythm
      </h3>
      <p className="mb-6 text-xs text-white/50 text-center">
        Tap along with the gentle pulse to clear a racing mind.
      </p>
      <div
        className={`size-20 rounded-full border border-blue-500/40 bg-blue-500/20 transition-all duration-700 ease-out ${
          pulse
            ? "scale-125 bg-blue-500/40 shadow-[0_0_20px_rgba(59,130,246,0.6)]"
            : "scale-100"
        }`}
      />
    </div>
  );
}

function VoiceRelease() {
  const [recording, setRecording] = useState(false);

  return (
    <div className="flex flex-col items-center p-5 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md">
      <h3 className="mb-2 text-sm font-semibold tracking-wide text-white/90">
        Voice Release
      </h3>
      <p className="mb-6 text-xs text-white/50 text-center">
        Let out a sigh, a hum, or speak your frustration to release physical
        tightness.
      </p>
      <button
        onClick={() => setRecording(!recording)}
        className={`mb-6 rounded-full px-5 py-2 text-xs font-semibold tracking-wider uppercase transition-colors border ${
          recording
            ? "bg-white/10 text-white border-white/20"
            : "bg-purple-500/20 text-purple-200 border-purple-500/20 hover:bg-purple-500/30"
        }`}
      >
        {recording ? "Stop Listening" : "Start Listening"}
      </button>
      <div className="flex h-12 items-center justify-center gap-1.5 w-full">
        {recording ? (
          [1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div
              key={i}
              className="w-1.5 rounded-full bg-purple-400 animate-pulse"
              style={{
                height: `${Math.random() * 80 + 20}%`,
                animationDelay: `${i * 0.15}s`,
                animationDuration: "0.5s",
              }}
            />
          ))
        ) : (
          <div className="h-1.5 w-full max-w-[100px] rounded-full bg-white/10" />
        )}
      </div>
      <p className="mt-4 h-4 text-xs font-medium text-purple-300">
        {recording ? "I'm listening. Let it out..." : ""}
      </p>
    </div>
  );
}

function QuickGrounding() {
  const steps = [
    { num: 5, text: "Things you can see" },
    { num: 4, text: "Things you can feel" },
    { num: 3, text: "Things you can hear" },
    { num: 2, text: "Things you can smell" },
    { num: 1, text: "Thing you can taste" },
  ];

  return (
    <div className="flex flex-col p-5 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md">
      <h3 className="mb-4 text-sm font-semibold tracking-wide text-white/90 text-center">
        5-4-3-2-1 Grounding
      </h3>
      <div className="space-y-2">
        {steps.map((s) => (
          <div
            key={s.num}
            className="flex items-center gap-3 rounded-lg border border-white/5 bg-white/5 p-2.5"
          >
            <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white/80">
              {s.num}
            </div>
            <p className="text-xs font-medium text-white/80">{s.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function MindfulnessTabs() {
  const [activeTab, setActiveTab] = useState(0);

  const tabs = [
    { label: "Breathe", component: <BoxBreathing /> },
    { label: "Release", component: <PressAndHold /> },
    { label: "Rhythm", component: <MindfulRhythm /> },
    { label: "Voice", component: <VoiceRelease /> },
    { label: "5-4-3-2-1", component: <QuickGrounding /> },
  ];

  return (
    <div className="mt-6 flex flex-col gap-3">
      {/* Scrollable Tab Bar */}
      <div className="flex overflow-x-auto scrollbar-none gap-2 pb-1 -mx-2 px-2">
        {tabs.map((t, i) => (
          <button
            key={i}
            onClick={() => setActiveTab(i)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider transition-colors border ${
              activeTab === i
                ? "bg-amber-500/20 border-amber-500/30 text-amber-200"
                : "bg-white/5 border-white/10 text-white/50 hover:bg-white/10 hover:text-white/80"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {/* Active Tab Content */}
      <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
        {tabs[activeTab].component}
      </div>
    </div>
  );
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
  const [selectedMood, setSelectedMood] = useState<MoodData | null>(null);
  const [loading, setLoading] = useState(false);
  const [isToolkitOpen, setIsToolkitOpen] = useState(false);

  const LANGUAGES = [
    { id: "en", label: "English" },
    { id: "hi", label: "हिंदी (Hindi)" },
    { id: "gu", label: "ગુજરાતી (Gujarati)" },
    { id: "mrw", label: "मारवाड़ी (Marwadi)" },
    { id: "mr", label: "मराठी (Marathi)" },
    { id: "ta", label: "தமிழ் (Tamil)" },
    { id: "te", label: "తెలుగు (Telugu)" },
    { id: "es", label: "Español (Spanish)" },
    { id: "ja", label: "日本語 (Japanese)" },
    { id: "fr", label: "Français (French)" },
    { id: "de", label: "Deutsch (German)" },
  ];
  const [selectedLanguage, setSelectedLanguage] = useState(LANGUAGES[0]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage() {
    const text = input.trim();
    if (!text || loading) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      text,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const userUuid = getUserId();
      const moodContext = selectedMood
        ? `The user's current mood is "${selectedMood.label}".`
        : "The user has not selected a mood.";

      const prompt = `${moodContext}\n\nUser says:\n${text}\n\nRespond as GuideBot: warm, supportive, thoughtful and practical. Help the user understand what they are experiencing and gently guide them toward a helpful next step. Do not be judgmental. Do not overwhelm them with advice.\nCRITICAL: You MUST respond completely in the following language: ${selectedLanguage.label}.`;

      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_uuid: userUuid,
          zone_name: "home",
          prompt,
        }),
      });

      if (!response.ok) throw new Error(`Server returned ${response.status}`);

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
      {/* Background overlay (Original crisp state, no heavy blur) */}
      <div className="absolute inset-0 bg-black/15" />

      {/* Top Header Area */}
      <div className="absolute left-6 right-6 top-6 z-20 flex justify-between items-center">
        <Link
          to="/"
          className="group flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-5 py-2.5 text-xs font-semibold tracking-wide text-white uppercase backdrop-blur-md transition-all hover:bg-black/50 hover:border-white/20"
        >
          <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1 text-amber-200" />
          Back to Village
        </Link>

        {/* Language Selector */}
        <div className="relative">
          <select
            value={selectedLanguage.id}
            onChange={(e) =>
              setSelectedLanguage(
                LANGUAGES.find((l) => l.id === e.target.value) || LANGUAGES[0],
              )
            }
            className="appearance-none rounded-full border border-white/10 bg-black/30 pl-4 pr-10 py-2.5 text-xs font-semibold tracking-wide text-white backdrop-blur-md outline-none transition-all hover:bg-black/50 hover:border-white/20 cursor-pointer"
          >
            {LANGUAGES.map((lang) => (
              <option
                key={lang.id}
                value={lang.id}
                className="bg-[#120c08] text-white"
              >
                {lang.label}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-white/50 text-[10px]">
            ▼
          </div>
        </div>
      </div>

      {/* Floating Toolkit Toggle Button */}
      {!isToolkitOpen && (
        <button
          onClick={() => setIsToolkitOpen(true)}
          className="absolute left-6 top-1/2 z-20 -translate-y-1/2 flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-5 py-3 text-sm font-semibold tracking-wide text-amber-200 backdrop-blur-md transition-all hover:bg-amber-500/20 hover:scale-105 shadow-lg"
        >
          <span>✨</span> Mindful Tools
        </button>
      )}

      {/* Collapsible Toolkit Panel (Left side) */}
      <section
        className={`absolute left-[4vw] top-[15vh] bottom-[5vh] z-30 w-[min(380px,80vw)] min-w-[320px] flex-col overflow-hidden rounded-[30px] border border-white/15 bg-[#17110d]/90 shadow-[0_25px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-all duration-500 flex ${
          isToolkitOpen
            ? "translate-x-0 opacity-100"
            : "-translate-x-[150%] opacity-0 pointer-events-none"
        }`}
      >
        <header className="flex items-center justify-between border-b border-white/10 px-6 py-5 shrink-0">
          <div>
            <h2 className="text-lg font-semibold tracking-wide text-white">
              Coping Toolkit
            </h2>
            <p className="mt-1 text-xs text-white/50">
              Select how you feel to get targeted guidance.
            </p>
          </div>
          <button
            onClick={() => setIsToolkitOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-white/70 hover:bg-white/10 hover:text-white transition-colors"
          >
            ✕
          </button>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6 scrollbar-thin scrollbar-thumb-white/10">
          {/* Dynamic Mood Selector */}
          <div>
            <div className="flex flex-wrap gap-2">
              {moodsData.map((m) => {
                const selected = selectedMood?.id === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => setSelectedMood(m)}
                    className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                      selected
                        ? "border-amber-400/40 bg-amber-500/20 text-amber-100"
                        : "border-white/10 bg-white/5 text-white/60 hover:bg-white/10"
                    }`}
                  >
                    <span>{m.emoji}</span> {m.label}
                  </button>
                );
              })}
            </div>

            {selectedMood && (
              <div className="mt-4 rounded-2xl bg-black/40 p-5 border border-white/5">
                <h4 className="mb-3 text-xs font-semibold tracking-wide text-amber-300 uppercase">
                  Grounding Steps
                </h4>
                <ul className="space-y-3">
                  {selectedMood.steps.map((step, i) => (
                    <li key={i} className="flex gap-3 text-sm text-white/80">
                      <span className="text-amber-500/60 font-bold">•</span>{" "}
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Interactive Tools */}
          <div className="pt-2">
            <MindfulnessTabs />
          </div>
        </div>
      </section>

      {/* GuideBot Chat Panel (Right side) */}
      <section className="absolute right-[4vw] top-[15vh] bottom-[5vh] flex w-[min(470px,80vw)] min-w-[360px] flex-col overflow-hidden rounded-[30px] border border-white/15 bg-[#17110d]/80 shadow-[0_25px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl">
        {/* HEADER */}
        <header className="flex shrink-0 items-center gap-4 border-b border-white/10 px-6 py-5">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-full border border-amber-200/20 bg-amber-100/10 text-2xl shadow-inner">
            ✦
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-semibold tracking-wide text-white">
              GuideBot
            </h1>
            <div className="mt-0.5 flex items-center gap-2">
              <span className="size-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
              <p className="text-xs text-white/55">
                A gentle guide whenever you need one
              </p>
            </div>
          </div>
        </header>

        {/* CHAT */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-6 scrollbar-thin scrollbar-thumb-white/10">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[84%] rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm ${
                  message.role === "user"
                    ? "rounded-br-md bg-amber-500/80 text-white"
                    : "rounded-bl-md border border-white/10 bg-white/[0.08] text-white/85"
                }`}
              >
                {message.role === "bot" && (
                  <div className="mb-1 text-[11px] font-medium text-amber-300/80 uppercase tracking-widest">
                    GuideBot
                  </div>
                )}
                <p className="whitespace-pre-wrap">{message.text}</p>
              </div>
            </div>
          ))}

          {/* Thinking */}
          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.08] px-4 py-3">
                <div className="flex gap-1.5">
                  <span className="size-1.5 animate-bounce rounded-full bg-white/50 [animation-delay:-0.3s]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-white/50 [animation-delay:-0.15s]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-white/50" />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* INPUT */}
        <div className="shrink-0 border-t border-white/10 p-5">
          {selectedMood && (
            <div className="mb-3 flex items-center justify-between rounded-lg bg-amber-500/10 px-3 py-2 border border-amber-500/20">
              <span className="text-xs text-amber-200">
                Current mood:{" "}
                <strong>
                  {selectedMood.emoji} {selectedMood.label}
                </strong>
              </span>
              <button
                onClick={() => setSelectedMood(null)}
                className="text-[10px] text-amber-200/60 hover:text-amber-200 uppercase"
              >
                Clear
              </button>
            </div>
          )}
          <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-black/30 p-2 transition focus-within:border-amber-300/30 focus-within:bg-black/40">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              placeholder="Tell me what's on your mind..."
              disabled={loading}
              className="max-h-28 min-h-[48px] flex-1 resize-none bg-transparent px-3 py-3 text-sm leading-6 text-white outline-none placeholder:text-white/30 scrollbar-thin"
            />
            <button
              type="button"
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-xl text-black shadow-lg transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-30"
              aria-label="Send message"
            >
              ➤
            </button>
          </div>
          <div className="mt-3 flex items-center justify-center gap-2">
            <span className="text-xs text-white/30">✦</span>
            <p className="text-[11px] text-white/35">
              A safe little space to figure things out.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
