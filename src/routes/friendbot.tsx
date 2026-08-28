import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import friendBotBg from "@/assets/friendBot-bg.png";
import { AIAccessModal } from "@/components/AIAccessModal";
import { useAIAccess } from "@/hooks/useAIAccess";

export const Route = createFileRoute("/friendbot")({
  head: () => ({
    meta: [
      { title: "FriendBot — Ananda" },
      {
        name: "description",
        content: "FriendBot is a warm companion who listens without judgement.",
      },
      { property: "og:title", content: "FriendBot — Ananda" },
      {
        property: "og:description",
        content: "A warm companion who listens without judgement.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),

  component: FriendBotWorld,
});

type Message = {
  id: string;
  role: "user" | "bot";
  text: string;
};

const BACKEND_URL = "https://mannbackend.onrender.com/chat";

function getUserUUID() {
  const key = "ananda_user_uuid";

  let uuid = localStorage.getItem(key);

  if (!uuid) {
    uuid =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `user-${Date.now()}-${Math.random().toString(36).slice(2)}`;

    localStorage.setItem(key, uuid);
  }

  return uuid;
}

function extractText(content: unknown): string {
  if (typeof content === "string") {
    return content;
  }

  if (Array.isArray(content)) {
    return content
      .map((item) => {
        if (typeof item === "string") return item;

        if (
          item &&
          typeof item === "object" &&
          "text" in item &&
          typeof item.text === "string"
        ) {
          return item.text;
        }

        return "";
      })
      .join("");
  }

  return "";
}

function FriendBotWorld() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "bot",
      text: "Hey, you made it. How has your day been treating you?",
    },
  ]);

  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [userUUID, setUserUUID] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isFirstMessage, setIsFirstMessage] = useState(true);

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
    const uuid = getUserUUID();
    setUserUUID(uuid);
    // Check how many free messages remain right away, so the
    // "X free messages left" note is accurate from the first render
    // instead of only updating after the first successful send.
    fetchFreeUsage(uuid);
  }, [fetchFreeUsage]);

  // If someone already burned through their free messages in an
  // earlier visit and doesn't have a judge code / own key stored,
  // greet them with the modal on load rather than letting them send
  // a message that's just going to bounce with a 402.
  useEffect(() => {
    if (freeExhausted && !hasOverride) {
      setShowAccessModal(true);
    }
  }, [freeExhausted, hasOverride]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, isSending]);

  async function sendMessage() {
    const prompt = input.trim();

    if (!prompt || isSending) return;

    if (!userUUID) {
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
      id: `user-${Date.now()}`,
      role: "user",
      text: prompt,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsSending(true);

    try {
      const response = await fetch(BACKEND_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_uuid: userUUID,
          zone_name: "chill",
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
        // 402 = free tier exhausted (your backend's FREE_LIMIT_REACHED).
        // 400/401/429/502 = a judge token or own-key request was
        // rejected/expired/rate-limited server-side.
        if ([400, 401, 402, 429, 502].includes(response.status)) {
          if (response.status === 402) {
            setFreeRemaining(0);
          }

          setShowAccessModal(true);
        }

        throw new Error(`Backend returned ${response.status}`);
      }

      const data = await response.json();

      /*
       * Your backend returns:
       *
       * {
       *   thread_id: "...",
       *   messages: [
       *      { type: "human", content: "..." },
       *      { type: "ai", content: "..." }
       *   ],
       *   free_remaining?: number,   // only present on the free-tier route
       *   free_limit?: number
       * }
       */

      const backendMessages = Array.isArray(data.messages) ? data.messages : [];

      const latestAIMessage = [...backendMessages]
        .reverse()
        .find((message) => message?.type === "ai");

      const botText = latestAIMessage
        ? extractText(latestAIMessage.content)
        : "";

      if (!botText) {
        throw new Error("Backend returned no AI response.");
      }

      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        role: "bot",
        text: botText,
      };

      setMessages((prev) => [...prev, botMessage]);
      setIsFirstMessage(false);

      // Keep the "X free messages left" note in sync after every
      // successful free-tier send.
      if (typeof data.free_remaining === "number") {
        setFreeRemaining(data.free_remaining);
      }
    } catch (error) {
      console.error("FriendBot error:", error);

      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: "bot",
          text: "Hmm… I couldn't reach my little corner of the world right now. Try again in a moment. 🌙",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        width: "100%",
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#05070d",
        backgroundImage: `url(${friendBotBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        fontFamily:
          "'Nunito', 'Avenir Next', Avenir, Inter, system-ui, sans-serif",
      }}
    >
      {/* Dark atmospheric overlay.
          Keeps the right side readable while preserving the artwork. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(90deg, rgba(3,5,10,0.02) 0%, rgba(3,5,10,0.05) 38%, rgba(3,5,10,0.42) 58%, rgba(3,5,10,0.88) 78%, rgba(3,5,10,0.96) 100%)",
          pointerEvents: "none",
        }}
      />
      {/* Top back navigation */}
      <div
        style={{
          position: "absolute",
          left: "clamp(16px, 4vw, 32px)",
          top: "clamp(16px, 4vw, 32px)",
          zIndex: 30,
        }}
      >
        <Link
          to="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            borderRadius: "9999px",
            border: "1px solid rgba(255,255,255,0.25)",
            background: "rgba(0,0,0,0.45)",
            padding: "8px 16px",
            fontSize: "13px",
            fontWeight: 600,
            color: "#fff",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            textDecoration: "none",
            boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
            transition: "all 0.2s ease",
          }}
        >
          <ArrowLeft size={16} />
          <span>Back to village</span>
        </Link>
      </div>

      {/* Main content */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          minHeight: "100vh",
          width: "100%",
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          padding: "clamp(24px, 5vw, 72px)",
          boxSizing: "border-box",
        }}
      >
        {/* Right-side FriendBot area */}
        <section
          style={{
            width: "min(500px, 42vw)",
            minWidth: "360px",
            height: "min(760px, 82vh)",
            minHeight: "560px",

            display: "flex",
            flexDirection: "column",

            background:
              "linear-gradient(145deg, rgba(12,15,23,0.82), rgba(7,9,15,0.68))",

            backdropFilter: "blur(18px)",
            WebkitBackdropFilter: "blur(18px)",

            border: "1px solid rgba(255,255,255,0.13)",
            borderRadius: "30px",

            boxShadow:
              "0 30px 90px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.08)",

            overflow: "hidden",
            color: "#fff",
          }}
        >
          {/* Header */}
          <header
            style={{
              padding: "24px 26px 20px",
              display: "flex",
              alignItems: "center",
              gap: "14px",
              borderBottom: "1px solid rgba(255,255,255,0.09)",
              background: "rgba(0,0,0,0.14)",
            }}
          >
            {/* FriendBot avatar */}
            <div
              style={{
                width: "48px",
                height: "48px",
                flexShrink: 0,
                borderRadius: "50%",

                display: "flex",
                alignItems: "center",
                justifyContent: "center",

                background:
                  "radial-gradient(circle at 35% 30%, #36384b, #151722 70%)",

                border: "1px solid rgba(255,255,255,0.16)",
                boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
                fontSize: "21px",
              }}
            >
              ✦
            </div>

            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <h1
                  style={{
                    margin: 0,
                    fontSize: "20px",
                    fontWeight: 700,
                    letterSpacing: "-0.02em",
                  }}
                >
                  FriendBot
                </h1>

                <span
                  style={{
                    width: "7px",
                    height: "7px",
                    borderRadius: "50%",
                    background: "#64e7ad",
                    boxShadow: "0 0 10px rgba(100,231,173,0.7)",
                  }}
                />
              </div>

              <p
                style={{
                  margin: "3px 0 0",
                  fontSize: "13px",
                  color: "rgba(255,255,255,0.52)",
                }}
              >
                A little company whenever you need it
              </p>
            </div>

            {/* Free-message counter — only shown while on the free tier */}
            {!hasOverride && freeRemaining !== null && freeLimit !== null && (
              <div
                style={{
                  flexShrink: 0,
                  padding: "6px 12px",
                  borderRadius: "999px",
                  background:
                    freeRemaining <= 3
                      ? "rgba(255,120,120,0.12)"
                      : "rgba(255,255,255,0.06)",
                  border:
                    freeRemaining <= 3
                      ? "1px solid rgba(255,120,120,0.25)"
                      : "1px solid rgba(255,255,255,0.1)",
                  fontSize: "11px",
                  fontWeight: 600,
                  color:
                    freeRemaining <= 3
                      ? "rgba(255,180,180,0.9)"
                      : "rgba(255,255,255,0.55)",
                  whiteSpace: "nowrap",
                }}
              >
                {freeRemaining}/{freeLimit} free left
              </div>
            )}
          </header>

          {/* Messages */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "28px 24px",
              display: "flex",
              flexDirection: "column",
              gap: "18px",
              scrollbarWidth: "thin",
            }}
          >
            {messages.map((message) => {
              const isUser = message.role === "user";

              return (
                <div
                  key={message.id}
                  style={{
                    display: "flex",
                    justifyContent: isUser ? "flex-end" : "flex-start",
                    width: "100%",
                  }}
                >
                  <div
                    style={{
                      maxWidth: "78%",
                      padding: "13px 17px",
                      borderRadius: isUser
                        ? "20px 20px 5px 20px"
                        : "20px 20px 20px 5px",

                      background: isUser
                        ? "rgba(171,126,35,0.9)"
                        : "rgba(255,255,255,0.085)",

                      border: isUser
                        ? "1px solid rgba(255,196,70,0.28)"
                        : "1px solid rgba(255,255,255,0.09)",

                      color: isUser ? "#fffaf0" : "rgba(255,255,255,0.88)",

                      fontSize: "15px",
                      lineHeight: 1.6,

                      boxShadow: isUser
                        ? "0 8px 24px rgba(0,0,0,0.18)"
                        : "0 8px 24px rgba(0,0,0,0.12)",

                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word",
                    }}
                  >
                    {!isUser && (
                      <div
                        style={{
                          fontSize: "11px",
                          fontWeight: 700,
                          color: "#d7ad4c",
                          marginBottom: "5px",
                          letterSpacing: "0.02em",
                        }}
                      >
                        FriendBot
                      </div>
                    )}

                    {message.text}
                  </div>
                </div>
              );
            })}

            {/* Typing / warm-up indicator */}
            {isSending && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-start",
                }}
              >
                <div
                  style={{
                    maxWidth: "88%",
                    padding: "14px 17px",
                    borderRadius: "20px 20px 20px 5px",
                    background: "rgba(255,255,255,0.07)",
                    border: "1px solid rgba(255,255,255,0.09)",
                    color: "rgba(255,255,255,0.72)",
                    fontSize: "13px",
                    lineHeight: 1.55,
                    boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                  }}
                >
                  {isFirstMessage ? (
                    <>
                      <div
                        style={{
                          fontWeight: 600,
                          color: "rgba(255,255,255,0.85)",
                          marginBottom: "5px",
                        }}
                      >
                        FriendBot is waking up ✦
                      </div>

                      <div>
                        The first response can take up to 50 seconds.
                        <br />
                        Kindly wait — it gets much faster after that. 🌙
                      </div>
                    </>
                  ) : (
                    <>
                      <span>FriendBot is thinking </span>
                      <span>•••</span>
                    </>
                  )}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Composer */}
          <div
            style={{
              padding: "18px 20px 21px",
              borderTop: "1px solid rgba(255,255,255,0.09)",
              background: "rgba(0,0,0,0.18)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                gap: "10px",

                padding: "8px 8px 8px 16px",

                background: "rgba(255,255,255,0.065)",
                border: "1px solid rgba(255,255,255,0.13)",
                borderRadius: "20px",

                boxShadow:
                  "inset 0 1px 0 rgba(255,255,255,0.04), 0 8px 30px rgba(0,0,0,0.18)",
              }}
            >
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isSending}
                rows={1}
                placeholder="Say anything — I'm here..."
                style={{
                  flex: 1,
                  resize: "none",
                  border: "none",
                  outline: "none",
                  background: "transparent",

                  color: "#fff",
                  fontFamily: "inherit",
                  fontSize: "15px",
                  lineHeight: 1.5,

                  padding: "10px 0",

                  opacity: isSending ? 0.5 : 1,
                }}
              />

              <button
                onClick={sendMessage}
                disabled={!input.trim() || isSending}
                aria-label="Send message"
                style={{
                  width: "46px",
                  height: "46px",
                  flexShrink: 0,

                  border: "none",
                  borderRadius: "50%",

                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",

                  background:
                    !input.trim() || isSending
                      ? "rgba(171,126,35,0.35)"
                      : "linear-gradient(135deg, #d69d25, #a76f09)",

                  color: "#fff",

                  cursor: !input.trim() || isSending ? "default" : "pointer",

                  fontSize: "20px",

                  boxShadow:
                    !input.trim() || isSending
                      ? "none"
                      : "0 6px 20px rgba(180,120,20,0.3)",

                  transition: "all 0.2s ease",
                }}
              >
                ➤
              </button>
            </div>

            <div
              style={{
                textAlign: "center",
                marginTop: "10px",
                fontSize: "11px",
                color: "rgba(255,255,255,0.38)",
              }}
            >
              {hasOverride
                ? "✦ A safe little space to talk · Your identity stays anonymous"
                : freeRemaining !== null && freeLimit !== null
                ? `✦ ${freeRemaining} of ${freeLimit} free messages left · Your identity stays anonymous`
                : "✦ A safe little space to talk · Your identity stays anonymous"}
            </div>
          </div>
        </section>
      </div>

      {/* Responsive styling */}
      <style>{`
        textarea::placeholder {
          color: rgba(255,255,255,0.38);
        }

        textarea {
          scrollbar-width: none;
        }

        textarea::-webkit-scrollbar {
          display: none;
        }

        @media (max-width: 900px) {
          main > div:nth-child(2) {
            justify-content: center !important;
            padding: 24px !important;
          }

          main section {
            width: min(560px, 92vw) !important;
            min-width: 0 !important;
            height: min(760px, 88vh) !important;
          }
        }

        @media (max-width: 600px) {
          main {
            background-position: 30% center !important;
          }

          main section {
            width: 94vw !important;
            height: 88vh !important;
            border-radius: 24px !important;
          }
        }
      `}</style>

      {showAccessModal && (
        <AIAccessModal
          freeLimit={freeLimit}
          onGranted={() => {
            // The modal has a separate useAIAccess instance.
            // Refresh this page's hook so sendMessage immediately sees
            // the newly stored token/key.
            refreshAccess();
            setShowAccessModal(false);
          }}
        />
      )}
    </main>
  );
}