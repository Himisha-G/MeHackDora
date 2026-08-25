import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import {
  Send,
  Mic,
  X,
  Globe,
  Wind,
  Lightbulb,
  BriefcaseMedical,
  RotateCcw,
  Sparkles,
  Home,
  Bot,
  HeartHandshake,
  Settings,
  Smile,
  ChevronDown,
  ChevronRight,
  Book,
  Play,
  Square,
  Check,
} from "lucide-react";
import treehouseAsset from "@/assets/treehouse.jpg";

const GUIDE_API = import.meta.env.VITE_GUIDE_API_URL ?? "http://127.0.0.1:8000";


export const Route = createFileRoute("/guidebot")({
  head: () => ({
    meta: [
      { title: "GuideBot — Ananda" },
      {
        name: "description",
        content:
          "Talk to GuideBot for grounding steps, coping ideas and gentle guidance whenever you need it.",
      },
      { property: "og:title", content: "GuideBot — Ananda" },
      {
        property: "og:description",
        content: "Grounding steps and gentle guidance, one message at a time.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GuideBotWorld,
});

type ChatMessage = {
  id: string;
  role: "you" | "them";
  author?: string;
  text: string;
  timestamp: string;
  isBreathingCard?: boolean;
};

// Initial welcome messages based on language
const WELCOME_MESSAGES: Record<string, string> = {
  English:
    "Hello, I am GuideBot. This is your safe space in the Lantern Cottage. How are you feeling today?",
  Hinglish:
    "Hello, main hoon GuideBot. Lantern Cottage me aapka swagat hai. Aaj aap kaisa feel kar rahe hain?",
  Hindi:
    "नमस्ते, मैं गाइडबॉट हूँ। लालटेन कॉटेज (Lantern Cottage) में स्वागत है। आज आप कैसा महसूस कर रहे हैं?",
  Marathi:
    "नमस्कार, मी गाईडबॉट आहे. लँटर्न कॉटेजमध्ये आपले स्वागत आहे. आज तुम्हाला कसे वाटत आहे?",
  Marwari: "खम्मा घणी, म्हे गाइडबॉट हूँ। थे आज कियां महसूस कर रिया हो?",
};

// Mock audio transcription text based on language
const VOICE_SIMULATION_TEXT: Record<string, string> = {
  English: "I'm feeling a bit overwhelmed and stressed today.",
  Hinglish:
    "Aaj bohot stress feel ho raha hai aur samajh nahi aa raha kya karu.",
  Hindi: "आज मुझे बहुत तनाव महसूस हो रहा है और कुछ समझ नहीं आ रहा।",
  Marathi: "आज मला खूप तणाव जाणवत आहे आणि काय करावे ते सुचत नाहीये.",
  Marwari: "आज मने घणो तनाव लाग रियो है।",
};

const AFFIRMATIONS = [
  "I am allowed to take things one step at a time. 🌸",
  "My feelings are valid, and I am doing the best I can. ✨",
  "I choose to be kind to myself today. 💖",
  "Deep breaths are my anchor in the storm. 🌿",
  "I am strong, capable, and worthy of peace. 🌸",
  "I can let go of what I cannot control. 🌈",
];

const GaugeSVG = ({ completedTasks }: { completedTasks: number }) => {
  const maxDash = 110;
  const offset = maxDash - (completedTasks / 5) * maxDash;

  return (
    <svg viewBox="0 0 100 65" className="w-16 h-12 relative z-10">
      {/* Background Arc */}
      <path
        d="M 15 60 A 35 35 0 0 1 85 60"
        fill="none"
        stroke="#E2E8F0"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* Foreground Arc */}
      <path
        d="M 15 60 A 35 35 0 0 1 85 60"
        fill="none"
        stroke="#8B5CF6"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray={maxDash}
        strokeDashoffset={offset}
        className="transition-all duration-700 ease-out"
      />
    </svg>
  );
};

const getMoodEmoji = (mood: string) => {
  switch (mood) {
    case "Calm":
      return "😌";
    case "Happy":
      return "😄";
    case "Anxious":
      return "😰";
    case "Sad":
      return "😢";
    case "Tired":
      return "🥱";
    default:
      return "😌";
  }
};

const getMoodAccent = (mood: string) => {
  switch (mood) {
    case "Happy": return { bg: "bg-orange-50", border: "border-orange-200", text: "text-orange-700", ring: "focus-within:ring-orange-400/30 focus-within:border-orange-300" };
    case "Sad": return { bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-700", ring: "focus-within:ring-blue-400/30 focus-within:border-blue-300" };
    case "Anxious": return { bg: "bg-teal-50", border: "border-teal-200", text: "text-teal-700", ring: "focus-within:ring-teal-400/30 focus-within:border-teal-300" };
    case "Tired": return { bg: "bg-indigo-50", border: "border-indigo-200", text: "text-indigo-700", ring: "focus-within:ring-indigo-400/30 focus-within:border-indigo-300" };
    case "Calm":
    default: return { bg: "bg-purple-50", border: "border-purple-200", text: "text-purple-700", ring: "focus-within:ring-purple-400/30 focus-within:border-purple-300" };
  }
};

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "welcome",
    role: "them",
    author: "GuideBot",
    text: "Hello, I am GuideBot. This is your safe space in the Lantern Cottage. How are you feeling today?",
    timestamp: "4:24 PM",
  },
  {
    id: "msg-1",
    role: "you",
    text: "I feel overwhelmed today...",
    timestamp: "4:25 PM",
  },
  {
    id: "msg-2",
    role: "them",
    author: "GuideBot",
    text: "It's okay to feel that way sometimes. Let's take a deep breath together! 🌿",
    timestamp: "4:26 PM",
  },
  {
    id: "msg-breath-card",
    role: "them",
    author: "GuideBot",
    isBreathingCard: true,
    text: "Take a Deep Breath",
    timestamp: "4:26 PM",
  },
  {
    id: "msg-3",
    role: "you",
    text: "Yes, I'll try 😊",
    timestamp: "4:27 PM",
  },
  {
    id: "msg-4",
    role: "them",
    author: "GuideBot",
    text: "Proud of you! Small steps matter. 🌈 What would you like to do next?",
    timestamp: "4:27 PM",
  },
];

function GuideBotWorld() {
  const [selectedLanguage, setSelectedLanguage] = useState(
    () => localStorage.getItem("guidebot_language") || "English"
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    localStorage.setItem("guidebot_language", selectedLanguage);
  }, [selectedLanguage]);
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string>("");
  const [userUuid, setUserUuid] = useState<string>("");
  const [dailyQuote, setDailyQuote] = useState<string>("");
  const [isToolkitOpen, setIsToolkitOpen] = useState(false);
  const [isCrisisOpen, setIsCrisisOpen] = useState(false);


  // Interactive intentions checklist
  const [intentions, setIntentions] = useState({
    breathe: true,
    drinkWater: false,
    takeBreak: false,
    beKind: false,
  });

  // Interactive mood tracker
  const [selectedMood, setSelectedMood] = useState("Calm");

  // Breathing Coach Animation State
  const [breathPhase, setBreathPhase] = useState<"idle" | "inhale" | "hold" | "exhale">("idle");
  const [secondsLeft, setSecondsLeft] = useState(4);

  // Focus Timer Quick Tool State
  const [focusTimerState, setFocusTimerState] = useState<"idle" | "running" | "done">("idle");
  const [focusTimeLeft, setFocusTimeLeft] = useState(60);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Total completed tasks logic
  const intentionsCount = Object.values(intentions).filter(Boolean).length;
  const moodChecked = selectedMood !== "";
  const completedTasks = intentionsCount + (moodChecked ? 1 : 0);

  // Focus Timer interval hook
  useEffect(() => {
    if (focusTimerState !== "running") return;
    const interval = setInterval(() => {
      setFocusTimeLeft((prev) => {
        if (prev <= 1) {
          setFocusTimerState("done");
          alert("Focus timer completed! Awesome job keeping centered. 🌟");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [focusTimerState]);

  // Breathing Coach Interval Hook
  useEffect(() => {
    if (breathPhase === "idle") return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (breathPhase === "inhale") {
            setBreathPhase("hold");
            return 4;
          } else if (breathPhase === "hold") {
            setBreathPhase("exhale");
            return 6;
          } else {
            setBreathPhase("inhale");
            return 4;
          }
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [breathPhase]);

  // Initialize user UUID, load chat history, daily quote, intentions, and mood from backend
  useEffect(() => {
    // 1. Resolve or create ananda_user_uuid (persisted across sessions)
    let uid = localStorage.getItem("ananda_user_uuid");
    if (!uid) {
      uid = crypto.randomUUID();
      localStorage.setItem("ananda_user_uuid", uid);
    }
    setUserUuid(uid);

    // Keep backward-compat session id
    let id = localStorage.getItem("guidebot_session_id");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("guidebot_session_id", id);
    }
    setSessionId(id);

    // 2. Load chat history from backend
    fetch(`${GUIDE_API}/chat/history/${uid}`)
      .then((r) => r.json())
      .then((data: { messages?: { role: string; content: string; created_at: string }[] }) => {
        const history = data.messages ?? [];
        if (history.length > 0) {
          const restored: ChatMessage[] = history.map((m) => ({
            id: crypto.randomUUID(),
            role: m.role === "user" ? "you" : "them",
            author: m.role === "user" ? undefined : "GuideBot",
            text: m.content,
            timestamp: new Date(m.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          }));
          setMessages(restored);
        } else {
          setMessages(INITIAL_MESSAGES);
        }
      })
      .catch(() => setMessages(INITIAL_MESSAGES));

    // 3. Fetch daily quote
    fetch(`${GUIDE_API}/daily_quote`)
      .then((r) => r.json())
      .then((data: { quote?: string }) => {
        if (data.quote) setDailyQuote(data.quote);
      })
      .catch(() => {});

    // 4. Fetch today's intentions from backend
    fetch(`${GUIDE_API}/intentions/today/${uid}`)
      .then((r) => r.json())
      .then((data: { intentions?: { task_name: string; completed: boolean }[] }) => {
        const list = data.intentions ?? [];
        const map: Partial<typeof intentions> = {};
        for (const item of list) {
          if (item.task_name === "Breathe") map.breathe = item.completed;
          if (item.task_name === "Drink Water") map.drinkWater = item.completed;
          if (item.task_name === "Take a Break") map.takeBreak = item.completed;
          if (item.task_name === "Be Kind to Myself") map.beKind = item.completed;
        }
        if (Object.keys(map).length > 0) {
          setIntentions((prev) => ({ ...prev, ...map }));
        }
      })
      .catch(() => {});

    // 5. Fetch today's mood from backend
    fetch(`${GUIDE_API}/mood/today/${uid}`)
      .then((r) => r.json())
      .then((data: { mood?: string }) => {
        if (data.mood) setSelectedMood(data.mood);
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  // Sync welcome messages language ONLY if welcome is the only message
  useEffect(() => {
    if (messages.length === 1 && messages[0]?.id === "welcome") {
      const welcomeText =
        WELCOME_MESSAGES[selectedLanguage] || WELCOME_MESSAGES["English"] || "";
      setMessages([
        {
          id: "welcome",
          role: "them",
          author: "GuideBot",
          text: welcomeText,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    }
  }, [selectedLanguage, messages]);

  // HTML5 Canvas Starfield Particle Engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    class Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      baseVx: number;
      baseVy: number;
      size: number;
      color: string;
      alpha: number;

      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = 1.2 + Math.random() * 2.2;
        this.alpha = 0.3 + Math.random() * 0.55;
        this.vx = (Math.random() - 0.5) * 0.35;
        this.vy = (Math.random() - 0.5) * 0.35;
        this.baseVx = this.vx;
        this.baseVy = this.vy;

        const hue =
          Math.random() > 0.5
            ? 170 + Math.floor(Math.random() * 25)
            : 280 + Math.floor(Math.random() * 50);
        this.color = `hsla(${hue}, 85%, 65%, `;
      }

      update(mx: number, my: number, reduced: boolean) {
        if (!reduced) {
          this.x += this.vx;
          this.y += this.vy;

          const dx = this.x - mx;
          const dy = this.y - my;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const maxRepelDist = 120;

          if (dist < maxRepelDist && dist > 1) {
            const force = (maxRepelDist - dist) / maxRepelDist;
            const repelStrength = 2.2;

            this.x += (dx / dist) * force * repelStrength;
            this.y += (dy / dist) * force * repelStrength;

            this.vx = this.baseVx + (dx / dist) * force * 0.5;
            this.vy = this.baseVy + (dy / dist) * force * 0.5;
          } else {
            this.vx += (this.baseVx - this.vx) * 0.05;
            this.vy += (this.baseVy - this.vy) * 0.05;
          }

          if (this.x < 0) this.x = width;
          if (this.x > width) this.x = 0;
          if (this.y < 0) this.y = height;
          if (this.y > height) this.y = 0;
        }
      }

      draw(c: CanvasRenderingContext2D) {
        c.beginPath();
        c.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        c.fillStyle = `${this.color}${this.alpha})`;
        c.shadowBlur = 5;
        c.shadowColor = "white";
        c.fill();
        c.shadowBlur = 0;
      }
    }

    const particles: Particle[] = Array.from(
      { length: 80 },
      () => new Particle(),
    );

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let currentMx = -1000;
    let currentMy = -1000;

    const onMouseMoveCanvas = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      currentMx = e.clientX - rect.left;
      currentMy = e.clientY - rect.top;
    };
    window.addEventListener("mousemove", onMouseMoveCanvas);

    const loop = () => {
      ctx.clearRect(0, 0, width, height);
      particles.forEach((p) => {
        p.update(currentMx, currentMy, prefersReducedMotion);
        p.draw(ctx);
      });
      animationFrameId = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", onMouseMoveCanvas);
    };
  }, []);

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || draft).trim();
    if (!text || isLoading) return;

    const timestamp = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const newUserMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "you",
      text,
      timestamp,
    };

    const updatedMessages = [...messages, newUserMessage];
    setMessages(updatedMessages);

    if (!textToSend) setDraft("");
    setIsLoading(true);

    try {
      const promptToSend = selectedLanguage === "English"
        ? text
        : `Please respond in ${selectedLanguage}. Keep the response warm, supportive, natural and conversational.\n\nUser message:\n${text}`;

      const response = await fetch(`${GUIDE_API}/chat/invoke`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_uuid: userUuid,
          prompt: promptToSend,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(
          (errData as { detail?: { error_message?: string } })?.detail?.error_message ??
            `Server error ${response.status}`
        );
      }

      const data = (await response.json()) as { message?: string };
      const botResponseText = data.message ?? "I couldn't process the response.";

      const newBotMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "them",
        author: "GuideBot",
        text: botResponseText,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setMessages([...updatedMessages, newBotMessage]);
    } catch (error) {
      console.error("GuideBot API error:", error);
      const errorBotMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "them",
        author: "GuideBot",
        text: "Sorry, I had trouble connecting. Please try again in a moment. 💜",
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setMessages([...updatedMessages, errorBotMessage]);
    } finally {
      setIsLoading(false);
    }
  };


  const handleMicClick = () => {
    if (isListening || isLoading) return;
    setIsListening(true);

    setTimeout(() => {
      setIsListening(false);
      const voiceText =
        VOICE_SIMULATION_TEXT[selectedLanguage] ||
        VOICE_SIMULATION_TEXT["English"] ||
        "";
      setDraft(voiceText);
    }, 2000);
  };

  const handleReset = async () => {
    const confirmReset = window.confirm(
      "Are you sure you want to reset the conversation?",
    );
    if (!confirmReset) return;

    // Generate a brand new UUID so history is fresh
    const newUuid = crypto.randomUUID();
    localStorage.setItem("ananda_user_uuid", newUuid);
    setUserUuid(newUuid);

    const newSessionId = crypto.randomUUID();
    setSessionId(newSessionId);
    localStorage.setItem("guidebot_session_id", newSessionId);
    localStorage.removeItem("guidebot_messages");

    setMessages(INITIAL_MESSAGES);
    setIntentions({
      breathe: true,
      drinkWater: false,
      takeBreak: false,
      beKind: false,
    });
    setSelectedMood("Calm");
    setBreathPhase("idle");
    setFocusTimerState("idle");
  };

  const toggleIntention = (key: keyof typeof intentions) => {
    const TASK_MAP: Record<keyof typeof intentions, string> = {
      breathe: "Breathe",
      drinkWater: "Drink Water",
      takeBreak: "Take a Break",
      beKind: "Be Kind to Myself",
    };
    const newVal = !intentions[key];
    setIntentions((prev) => ({ ...prev, [key]: newVal }));

    // Sync to backend (fire-and-forget)
    if (userUuid) {
      fetch(`${GUIDE_API}/intentions/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_uuid: userUuid,
          task_name: TASK_MAP[key],
          completed: newVal,
        }),
      }).catch(() => {});
    }
  };

  const handleMoodChange = (mood: string) => {
    setSelectedMood(mood);
    // Sync mood to backend (fire-and-forget)
    if (userUuid) {
      fetch(`${GUIDE_API}/mood/checkin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_uuid: userUuid, mood }),
      }).catch(() => {});
    }
  };



  const handleHelpAction = (type: string) => {
    if (type === "talk") {
      handleSend("Let's talk! Tell me how your day was or what is on your mind. 💬");
    } else if (type === "mood") {
      handleSend("I'd like to check-in on my mood. 😌");
    } else if (type === "affirmation") {
      // Prefer backend daily quote, fall back to local list
      const randAff = dailyQuote || AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)]!;
      const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "them",
          author: "GuideBot",
          text: `🌸 Daily Affirmation:\n"${randAff}"`,
          timestamp: timeStr,
        },
      ]);
    } else if (type === "resources") {
      setIsToolkitOpen(true);
    } else if (type === "crisis") {
      setIsCrisisOpen(true);
    }
  };

  return (
    <main className="min-h-screen w-full relative overflow-hidden bg-[#241B15] flex items-center justify-center font-body text-stone-850">
      {/* 3:2 Stage Container that fits the viewport, exactly matching connect.tsx & friendbot.tsx */}
      <div
        className="relative transition-transform duration-500 ease-out will-change-transform bg-cover bg-center select-none"
        style={{
          width: "max(100vw, 150vh)",
          height: "max(66.67vw, 100vh)",
          backgroundImage: `url(${treehouseAsset})`,
        }}
      >
        {/* Interactive canvas background */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 size-full pointer-events-none z-0"
        />

        {/* 1. TOP LEFT BUTTON: Back to Village */}
        <Link
          to="/"
          className="absolute flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95 transition-all text-[#D5C2A5] hover:text-white font-bold text-[8px] md:text-[10px] z-20"
          style={{ left: "1.7%", top: "2.3%", width: "10.8%", height: "4.5%" }}
        >
          ← Back to Village
        </Link>

        {/* 2. TOP CENTER HEADER */}
        <div
          className="absolute flex items-center justify-center font-display font-black text-[#F4E3C5] text-[8.5px] md:text-[10.5px] tracking-wider uppercase z-20"
          style={{ left: "39.5%", top: "1.8%", width: "21%", height: "5%" }}
        >
          ✦ GuideBot's Studio ✦
        </div>

        {/* 3. SPEECH BUBBLE OVERLAY */}
        <div
          className="absolute flex items-center justify-center text-[#3B2A1E] font-display font-bold text-[8px] md:text-[9.5px] leading-snug px-3 text-center z-10"
          style={{ left: "16.5%", top: "29.2%", width: "15.4%", height: "10%" }}
        >
          <p>Hi there! 👋 How are you feeling today?</p>
        </div>

        {/* 5. CHALKBOARD OVERLAY: Today's Intentions */}
        <div
          className="absolute flex flex-col pt-8 pl-6 pr-2 font-display text-[8.5px] md:text-[10px] text-amber-50/90 gap-1 md:gap-1.5 z-10"
          style={{ left: "34.1%", top: "23.4%", width: "11.1%", height: "22%" }}
        >
          <p className="font-black text-center text-amber-200/80 tracking-wide uppercase text-[7px] md:text-[8px] mb-0.5 md:mb-1">
            Today's Intentions
          </p>

          <div className="flex items-center gap-1 cursor-pointer select-none">
            <div className="relative flex items-center justify-center size-3 shrink-0">
              <input
                type="checkbox"
                checked={intentions.breathe}
                onChange={() => toggleIntention("breathe")}
                className="opacity-0 absolute inset-0 cursor-pointer z-10"
              />
              {intentions.breathe && (
                <span className="text-amber-300 font-black text-[9px] md:text-xs">
                  ✓
                </span>
              )}
            </div>
            <span>Breathe</span>
          </div>

          <div className="flex items-center gap-1 cursor-pointer select-none">
            <div className="relative flex items-center justify-center size-3 shrink-0">
              <input
                type="checkbox"
                checked={intentions.drinkWater}
                onChange={() => toggleIntention("drinkWater")}
                className="opacity-0 absolute inset-0 cursor-pointer z-10"
              />
              {intentions.drinkWater && (
                <span className="text-amber-300 font-black text-[9px] md:text-xs">
                  ✓
                </span>
              )}
            </div>
            <span>Drink Water</span>
          </div>

          <div className="flex items-center gap-1 cursor-pointer select-none">
            <div className="relative flex items-center justify-center size-3 shrink-0">
              <input
                type="checkbox"
                checked={intentions.takeBreak}
                onChange={() => toggleIntention("takeBreak")}
                className="opacity-0 absolute inset-0 cursor-pointer z-10"
              />
              {intentions.takeBreak && (
                <span className="text-amber-300 font-black text-[9px] md:text-xs">
                  ✓
                </span>
              )}
            </div>
            <span>Take Break</span>
          </div>

          <div className="flex items-center gap-1 cursor-pointer select-none">
            <div className="relative flex items-center justify-center size-3 shrink-0">
              <input
                type="checkbox"
                checked={intentions.beKind}
                onChange={() => toggleIntention("beKind")}
                className="opacity-0 absolute inset-0 cursor-pointer z-10"
              />
              {intentions.beKind && (
                <span className="text-amber-300 font-black text-[9px] md:text-xs">
                  ✓
                </span>
              )}
            </div>
            <span className="truncate">Be Kind to Myself</span>
          </div>
        </div>

        {/* 6. NEON BOARD OVERLAY: Quick Tools */}
        <div
          className="absolute flex flex-col pt-7 pl-6 pr-2 font-display text-[7.5px] md:text-[9px] text-[#4ECDC4] gap-1.5 md:gap-2.5 z-10"
          style={{ left: "45.4%", top: "24.5%", width: "8.6%", height: "21%" }}
        >
          <button
            onClick={() => {
              setSelectedMood("Anxious");
              alert("Mood Tracker focused! Log your mood in the sidebar dropdown. 😌");
            }}
            className="text-left font-bold hover:text-cyan-100 hover:scale-105 active:scale-95 transition-all cursor-pointer text-[#4ECDC4] bg-transparent border-none pl-3.5"
          >
            Mood Check
          </button>
          <button
            onClick={() => {
              setBreathPhase("inhale");
              setSecondsLeft(4);
              alert("Starting Breathing Coach in the chat box! 🌬️");
            }}
            className="text-left font-bold hover:text-cyan-100 hover:scale-105 active:scale-95 transition-all cursor-pointer text-[#4ECDC4] bg-transparent border-none pl-3.5"
          >
            Breathing
          </button>
          <button
            onClick={() => {
              const prompts = [
                "Write about a gentle moment in your day today. 🌿",
                "What are three small things you are grateful for right now? ✨",
              ];
              const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)]!;
              handleSend(`Journal Prompt: "${randomPrompt}"`);
            }}
            className="text-left font-bold hover:text-cyan-100 hover:scale-105 active:scale-95 transition-all cursor-pointer text-[#4ECDC4] bg-transparent border-none pl-3.5"
          >
            Journaling
          </button>
          <button
            onClick={() => {
              if (focusTimerState === "running") {
                setFocusTimerState("idle");
              } else {
                setFocusTimerState("running");
                setFocusTimeLeft(60);
              }
            }}
            className="text-left font-bold hover:text-cyan-100 hover:scale-105 active:scale-95 transition-all cursor-pointer text-[#4ECDC4] bg-transparent border-none pl-3.5 flex items-center justify-between"
          >
            <span>Focus Timer</span>
            {focusTimerState === "running" && (
              <span className="text-[7px] md:text-[8px] bg-cyan-400/20 px-1 rounded text-cyan-300 mr-2 animate-pulse font-mono">
                {focusTimeLeft}s
              </span>
            )}
          </button>
        </div>

        {/* 7. BOTTOM NAVIGATION BAR OVERLAY */}
        <div
          className="absolute flex items-center justify-between text-[#FAF6EE] bg-[#27170E] border border-[#5C3A21]/60 rounded-full px-4 shadow-2xl z-20"
          style={{
            left: "11.5%",
            top: "90.2%",
            width: "77%",
            height: "7%",
          }}
        >
          <Link
            to="/"
            className="flex-1 flex flex-col items-center justify-center text-stone-400 hover:text-white transition-colors cursor-pointer"
          >
            <Home className="size-3.5 md:size-4" />
            <span className="text-[8px] font-bold mt-0.5">Home</span>
          </Link>

          <Link
            to="/activity-zone"
            className="flex-1 flex flex-col items-center justify-center text-stone-400 hover:text-white transition-colors cursor-pointer"
          >
            <Sparkles className="size-3.5 md:size-4" />
            <span className="text-[8px] font-bold mt-0.5">ActivityZone</span>
          </Link>

          <Link
            to="/guidebot"
            className="flex-1 flex flex-col items-center justify-center text-[#F4E3C5] bg-[#5C3A21]/60 border border-[#D4AF37]/30 rounded-full py-1 px-3 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-center gap-1.5">
              <Bot className="size-3.5 md:size-4" />
              <span className="text-[8px] font-black">GuideBot</span>
            </div>
          </Link>

          <Link
            to="/friendbot"
            className="flex-1 flex flex-col items-center justify-center text-stone-400 hover:text-[#FAF6EE] transition-colors cursor-pointer"
          >
            <HeartHandshake className="size-3.5 md:size-4" />
            <span className="text-[8px] font-bold mt-0.5">FriendBot</span>
          </Link>

          <Link
            to="/activity-zone"
            className="flex-1 flex flex-col items-center justify-center text-stone-400 hover:text-[#FAF6EE] transition-colors cursor-pointer"
          >
            <Book className="size-3.5 md:size-4" />
            <span className="text-[8px] font-bold mt-0.5">Journal</span>
          </Link>

          <button
            onClick={handleReset}
            className="flex-1 flex flex-col items-center justify-center text-stone-400 hover:text-[#FAF6EE] transition-colors cursor-pointer bg-transparent border-none"
          >
            <Settings className="size-3.5 md:size-4" />
            <span className="text-[8px] font-bold mt-0.5">Settings</span>
          </button>
        </div>

        {/* 8. MAIN INTERACTIVE PANEL (Apple-style sleek glassmorphism over the tablet area) */}
        <div
          className="absolute flex bg-white/60 backdrop-blur-2xl border border-white/50 shadow-2xl rounded-[1.2rem] md:rounded-[1.6rem] overflow-hidden z-10"
          style={{
            left: "54.8%",
            top: "9.8%",
            width: "43.5%",
            height: "78.5%",
          }}
        >
          {/* Column A: Chat Interface (70% width) */}
          <div className="w-[70%] h-full flex flex-col justify-between p-3.5 pr-2.5 border-r border-stone-200/40 bg-white/40">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-stone-200/30">
              <div className="flex items-center gap-2.5">
                <div className={`w-8 h-8 rounded-full ${getMoodAccent(selectedMood).bg} border ${getMoodAccent(selectedMood).border} flex items-center justify-center text-base shadow-inner shrink-0 select-none transition-colors duration-700`}>
                  🤖
                </div>
                <div>
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <h2 className="text-xs font-bold text-stone-800 leading-tight">GuideBot</h2>
                    <span className="w-3.5 h-3.5 bg-emerald-100 rounded-full flex items-center justify-center shrink-0 text-[8px] text-emerald-600 font-bold shadow-sm">✓</span>
                  </div>
                  <p className="text-[9px] text-stone-500 font-medium flex items-center gap-1">
                    Your gentle guide <span className="text-[10px]">💜</span> <span className="text-stone-300">•</span> <span className="relative flex h-1.5 w-1.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span></span> Online
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <div className="relative flex items-center bg-white/70 hover:bg-white/90 backdrop-blur-sm rounded-full px-2 py-1 transition-all border border-stone-200/60 shadow-sm">
                  <Globe className="size-3 text-stone-500 mr-1.5" />
                  <select
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                    className="bg-transparent text-[9.5px] font-bold text-stone-700 hover:text-stone-900 outline-none cursor-pointer appearance-none pr-3"
                  >
                    <option value="English">English</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Hinglish">Hinglish</option>
                    <option value="Marathi">Marathi</option>
                    <option value="Marwari">Marwari</option>
                  </select>
                  <ChevronDown className="size-2.5 text-stone-400 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
                <Link
                  to="/"
                  className="p-1.5 rounded-full hover:bg-stone-200/60 text-stone-400 hover:text-stone-700 transition-colors"
                >
                  <X className="size-3.5" />
                </Link>
              </div>
            </div>

            {/* Messages Feed */}
            <div className="flex-1 overflow-y-auto py-3 px-1 flex flex-col gap-3">
              {messages.map((m) => {
                if (m.isBreathingCard) {
                  return (
                    <div key={m.id} className="flex justify-start">
                      <div className="bg-white border border-stone-200 shadow-sm rounded-2xl p-3 flex gap-3 w-full max-w-[90%] self-start items-center justify-between">
                        <div className="flex-1 flex flex-col gap-1.5">
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-bold text-stone-900 text-xs">Take a Deep Breath</h4>
                            <span className="bg-purple-50 text-purple-700 text-[8px] font-bold px-2 py-0.5 rounded-full shrink-0">
                              2 min
                            </span>
                          </div>
                          <p className="text-[10px] text-stone-500 font-medium">Inhale 4s • Hold 4s • Exhale 6s</p>

                          {breathPhase === "idle" ? (
                            <button
                              onClick={() => {
                                setBreathPhase("inhale");
                                setSecondsLeft(4);
                              }}
                              className="mt-1 w-fit bg-purple-600 hover:bg-purple-700 text-white text-[10px] font-bold py-1 px-3 rounded-full flex items-center gap-1 transition-colors cursor-pointer shadow-sm"
                            >
                              <Play className="size-2.5 fill-current" /> Start Now
                            </button>
                          ) : (
                            <div className="mt-1 flex items-center gap-2">
                              <button
                                onClick={() => setBreathPhase("idle")}
                                className="w-fit bg-stone-100 hover:bg-stone-200 text-stone-700 text-[10px] font-bold py-1 px-2.5 rounded-full flex items-center gap-0.5 transition-colors cursor-pointer"
                              >
                                <Square className="size-2.5 fill-current text-stone-600" /> Stop
                              </button>
                              <span className="text-[10px] text-purple-600 font-bold animate-pulse">
                                {breathPhase.toUpperCase()}: {secondsLeft}s
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="shrink-0 text-purple-500 bg-purple-50 p-2 rounded-full">
                          <Wind className="size-6" />
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={m.id}
                    className={`flex ${m.role === "you" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={
                        m.role === "you"
                          ? "bg-[#E8DEF8] text-[#21005D] font-semibold rounded-2xl rounded-tr-none px-3 py-2 text-xs max-w-[85%] shadow-sm self-end"
                          : "bg-white text-stone-800 border border-stone-200/50 rounded-2xl rounded-tl-none px-3 py-2 text-xs max-w-[88%] shadow-sm self-start"
                      }
                    >
                      <p className="whitespace-pre-line leading-relaxed">{m.text}</p>
                      <p
                        className={`text-[8px] text-right mt-1 font-semibold ${
                          m.role === "you" ? "text-purple-700/60" : "text-stone-400"
                        }`}
                      >
                        {m.timestamp}
                      </p>
                    </div>
                  </div>
                );
              })}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-tl-sm border border-stone-200 px-3 py-2 shadow-sm flex items-center gap-1.5 w-14 justify-center bg-white">
                    <span className="size-1 bg-stone-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="size-1 bg-stone-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="size-1 bg-stone-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <div className="pt-3 border-t border-stone-200/30">
              <form
                className={`flex items-center bg-white/90 backdrop-blur-sm border border-stone-200 rounded-full px-2.5 py-1.5 shadow-sm transition-all duration-700 focus-within:ring-2 ${getMoodAccent(selectedMood).ring}`}
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Type thoughts..."
                  disabled={isListening || isLoading}
                  className="flex-1 bg-transparent border-none text-xs focus:outline-none text-stone-850 placeholder-stone-400 px-1"
                />
                <button
                  type="button"
                  onClick={handleMicClick}
                  disabled={isListening || isLoading}
                  className={`p-1.5 rounded-full transition-all shrink-0 flex items-center justify-center cursor-pointer ${
                    isListening ? "text-pink-600 bg-pink-50 animate-pulse" : "text-stone-400 hover:text-stone-650"
                  }`}
                >
                  <Mic className="size-3.5" />
                </button>
                <button
                  type="submit"
                  disabled={!draft.trim() || isListening || isLoading}
                  className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white p-1.5 rounded-full transition-all shrink-0 flex items-center justify-center cursor-pointer ml-0.5"
                >
                  <Send className="size-3 fill-current" />
                </button>
              </form>
            </div>
          </div>

          {/* Column B: Action Sidebar (30% width) */}
          <div className="w-[30%] h-full flex flex-col justify-between p-3.5 pl-2.5 bg-white/80">
            <div className="mb-2">
              <h3 className="text-center font-display text-[9px] md:text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-2.5">
                How can I help?
              </h3>

              <div className="flex flex-col gap-2">
                <button
                  onClick={() => handleHelpAction("talk")}
                  className="w-full bg-[#F3E8FF] hover:bg-[#E9D5FF] text-[#581C87] border border-[#F3E8FF]/50 text-[10px] font-bold py-1.5 px-3 rounded-full flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span>💬 Talk</span>
                  <ChevronRight className="size-2.5 text-[#581C87]/70" />
                </button>

                <button
                  onClick={() => handleHelpAction("mood")}
                  className="w-full bg-[#CCFBF1] hover:bg-[#99F6E4] text-[#115E59] border border-[#CCFBF1]/50 text-[10px] font-bold py-1.5 px-3 rounded-full flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span>😌 Mood</span>
                  <ChevronRight className="size-2.5 text-[#115E59]/70" />
                </button>

                <button
                  onClick={() => handleHelpAction("affirmation")}
                  className="w-full bg-[#FCE7F3] hover:bg-[#FBCFE8] text-[#9D174D] border border-[#FCE7F3]/50 text-[10px] font-bold py-1.5 px-3 rounded-full flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span>⭐ Affirmation</span>
                  <ChevronRight className="size-2.5 text-[#9D174D]/70" />
                </button>

                <button
                  onClick={() => handleHelpAction("resources")}
                  className="w-full bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#92400E] border border-[#FEF3C7]/50 text-[10px] font-bold py-1.5 px-3 rounded-full flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span>📖 Resources</span>
                  <ChevronRight className="size-2.5 text-[#92400E]/70" />
                </button>

                <button
                  onClick={() => handleHelpAction("crisis")}
                  className="w-full bg-[#FEE2E2] hover:bg-[#FCA5A5] text-[#991B1B] border border-[#FEE2E2]/50 text-[10px] font-bold py-1.5 px-3 rounded-full flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span>💖 Support</span>
                  <ChevronRight className="size-2.5 text-[#991B1B]/70" />
                </button>
              </div>
            </div>

            {/* Today's Check-in Gauge Block */}
            <div className="pt-2 border-t border-stone-200/20 flex flex-col items-center justify-center">
              <h4 className="text-[9px] md:text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">
                Check-in
              </h4>
              
              <div className="relative flex flex-col items-center justify-center">
                <GaugeSVG completedTasks={completedTasks} />
                <div className="absolute top-4 text-xl select-none">
                  {getMoodEmoji(selectedMood)}
                </div>

                <div className="relative mt-1">
                  <select
                    value={selectedMood}
                    onChange={(e) => handleMoodChange(e.target.value)}
                    className="bg-white/80 border border-stone-250 text-stone-850 text-[9px] font-bold px-2 py-1 rounded-full outline-none cursor-pointer flex items-center gap-0.5 shadow-sm appearance-none pr-5"
                  >
                    <option value="Calm">Calm</option>
                    <option value="Happy">Happy</option>
                    <option value="Anxious">Anxious</option>
                    <option value="Sad">Sad</option>
                    <option value="Tired">Tired</option>
                  </select>
                  <ChevronDown className="size-2 text-stone-600 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <p className="text-[8px] md:text-[9px] text-stone-500 font-bold mt-1 text-center">
                Completed {completedTasks}/5 tasks
              </p>
              
              <div className="w-16 bg-stone-200 h-1 rounded-full overflow-hidden mt-1">
                <div
                  className="bg-[#8B5CF6] h-full rounded-full transition-all duration-500"
                  style={{ width: `${(completedTasks / 5) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Coping Toolkit Modal Overlay (Resources) */}
      {isToolkitOpen && (
        <div className="absolute inset-0 z-55 bg-[#0C0603]/30 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white border border-stone-200 rounded-3xl p-5 max-w-sm w-full relative shadow-xl text-stone-800">
            <button
              onClick={() => setIsToolkitOpen(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-750 transition-colors cursor-pointer"
            >
              <X className="size-4" />
            </button>
            <h3 className="text-base font-bold text-stone-900 mb-3 flex items-center gap-2">
              🛠️ Coping Toolkit
            </h3>
            <div className="flex flex-col gap-3 max-h-[50vh] overflow-y-auto pr-1">
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-100">
                <h4 className="text-xs font-semibold text-teal-800">🌬️ Box Breathing</h4>
                <p className="text-[11px] text-stone-600 mt-0.5 leading-relaxed">
                  Inhale for 4 seconds, hold for 4, exhale for 4, hold for 4.
                  Repeat 4 times.
                </p>
              </div>
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-100">
                <h4 className="text-xs font-semibold text-teal-800">🧘 5-4-3-2-1 Grounding</h4>
                <p className="text-[11px] text-stone-600 mt-0.5 leading-relaxed">
                  Acknowledge: 5 things you see, 4 you can touch, 3 hear, 2 smell, 1 taste.
                </p>
              </div>
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-100">
                <h4 className="text-xs font-semibold text-teal-800">💖 Self-Compassion Pause</h4>
                <p className="text-[11px] text-stone-600 mt-0.5 leading-relaxed">
                  Place hand on chest and say: "This is a hard moment. May I be gentle."
                </p>
              </div>
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-100">
                <h4 className="text-xs font-semibold text-teal-800">✍️ Journaling</h4>
                <p className="text-[11px] text-stone-600 mt-0.5 leading-relaxed">
                  Write down your thoughts without judgment to release mental clutter.
                </p>
              </div>
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-100">
                <h4 className="text-xs font-semibold text-teal-800">⏳ Focus Timer</h4>
                <p className="text-[11px] text-stone-600 mt-0.5 leading-relaxed">
                  Work in short bursts to regain a sense of control and center.
                </p>
              </div>
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-100">
                <h4 className="text-xs font-semibold text-teal-800">🛡️ Coping Strategies</h4>
                <p className="text-[11px] text-stone-600 mt-0.5 leading-relaxed">
                  Take a short walk, drink cold water, or listen to calming music.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Crisis Support Modal Overlay */}
      {isCrisisOpen && (
        <div className="absolute inset-0 z-55 bg-[#0C0603]/30 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white border border-stone-200 rounded-3xl p-5 max-w-sm w-full relative shadow-xl text-stone-850">
            <button
              onClick={() => setIsCrisisOpen(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-750 transition-colors cursor-pointer"
            >
              <X className="size-4" />
            </button>
            <h3 className="text-base font-bold text-red-650 mb-3 flex items-center gap-2">
              💖 Crisis Support Resources
            </h3>
            <p className="text-xs text-stone-600 mb-3 leading-relaxed">
              Immediate actions you can take right now:
            </p>
            <div className="flex flex-col gap-2 max-h-[45vh] overflow-y-auto pr-1">
              <div className="flex gap-2">
                <button onClick={() => { setIsCrisisOpen(false); handleHelpAction('talk'); }} className="flex-1 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-lg p-2 text-[10px] font-bold transition-colors cursor-pointer">
                  💬 Talk to GuideBot
                </button>
                <button onClick={() => { setIsCrisisOpen(false); setBreathPhase('inhale'); setSecondsLeft(4); }} className="flex-1 bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 rounded-lg p-2 text-[10px] font-bold transition-colors cursor-pointer">
                  🌬️ Breathing Exercise
                </button>
              </div>
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-100 mt-1">
                <h4 className="text-xs font-semibold text-stone-700">🫂 Reach out to a trusted person</h4>
                <p className="text-[10px] text-stone-500 mt-0.5">Sometimes just sitting with a friend or family member helps.</p>
              </div>
              
              <h4 className="text-[10px] font-bold text-red-650 mt-2 uppercase tracking-wide">Helplines (Confidential, 24/7)</h4>
              
              <div className="p-3 bg-red-50/50 rounded-xl border border-red-100">
                <h4 className="text-xs font-semibold text-red-700">National Suicide & Crisis Lifeline</h4>
                <p className="text-[11px] text-stone-600 mt-0.5">Call or Text: <span className="font-bold text-stone-900 text-sm bg-red-50 px-1.5 py-0.5 rounded border border-red-200">988</span></p>
              </div>
              <div className="p-3 bg-red-50/50 rounded-xl border border-red-100">
                <h4 className="text-xs font-semibold text-red-700">iCall (India)</h4>
                <p className="text-[11px] text-stone-600 mt-0.5">Call: <span className="font-bold text-stone-900 text-sm bg-white px-1.5 py-0.5 rounded border border-stone-200">9152987821</span></p>
              </div>
              <div className="p-3 bg-red-50/50 rounded-xl border border-red-100">
                <h4 className="text-xs font-semibold text-red-700">Snehi (India)</h4>
                <p className="text-[11px] text-stone-600 mt-0.5">Call: <span className="font-bold text-stone-900 text-sm bg-white px-1.5 py-0.5 rounded border border-stone-200">011-65978181</span></p>
              </div>
              <div className="p-3 bg-red-50/50 rounded-xl border border-red-100">
                <h4 className="text-xs font-semibold text-red-700">AASRA (India)</h4>
                <p className="text-[11px] text-stone-600 mt-0.5">Call: <span className="font-bold text-stone-900 text-sm bg-white px-1.5 py-0.5 rounded border border-stone-200">9820466726</span></p>
              </div>
            </div>
          </div>
        </div>
      )}

    </main>
  );
}
