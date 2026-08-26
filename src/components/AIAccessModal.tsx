import { useState } from "react";
import { useAIAccess } from "@/hooks/useAIAccess";

type Props = {
  onGranted: () => void;
  freeLimit?: number | null;
};

export function AIAccessModal({ onGranted, freeLimit }: Props) {
  const {
    verifying,
    error,
    submitAccessCode,
    submitOwnKey,
  } = useAIAccess();

  const [view, setView] = useState<"choose" | "code" | "own-key">("choose");
  const [codeInput, setCodeInput] = useState("");
  const [keyInput, setKeyInput] = useState("");

  const handleCodeSubmit = async () => {
    const ok = await submitAccessCode(codeInput.trim());
    if (ok) onGranted();
  };

  const handleKeySubmit = async () => {
    const ok = await submitOwnKey(keyInput);
    if (ok) onGranted();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#17110d] p-6 text-white shadow-2xl">
        {view === "choose" && (
          <>
            <div className="mb-1 text-center text-2xl">✨</div>
            <h2 className="text-center text-lg font-semibold">
              You've used your free messages
            </h2>
            <p className="mt-2 text-center text-sm text-white/60">
              {freeLimit
                ? `That's all ${freeLimit} free messages for now. `
                : ""}
              Add your own free Gemini API key to keep chatting — it takes
              about 30 seconds.
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  setView("own-key");
                  setKeyInput("");
                }}
                className="rounded-2xl bg-amber-500 px-5 py-3 text-sm font-semibold text-black transition hover:bg-amber-400"
              >
                Use my own Gemini API key
              </button>

              <button
                type="button"
                onClick={() => {
                  setView("code");
                  setCodeInput("");
                }}
                className="rounded-2xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white/80 transition hover:bg-white/10"
              >
                I have an access code
              </button>
            </div>
          </>
        )}

        {view === "code" && (
          <>
            <button
              type="button"
              onClick={() => {
                setView("choose");
                setCodeInput("");
              }}
              className="mb-4 text-xs text-white/40 hover:text-white/70"
            >
              ← Back
            </button>

            <h2 className="text-lg font-semibold">Enter your access code</h2>

            <p className="mt-2 text-xs leading-relaxed text-white/50">
              If you're an Ananda judge or have been given an access code,
              enter it below.
            </p>

            <input
              type="password"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCodeSubmit();
              }}
              placeholder="Access code"
              autoComplete="off"
              className="mt-4 w-full rounded-xl border border-white/15 bg-black/30 px-4 py-3 text-sm outline-none placeholder:text-white/30 focus:border-amber-300/40"
            />

            {error && <p className="mt-2 text-xs text-red-300">{error}</p>}

            <button
              type="button"
              onClick={handleCodeSubmit}
              disabled={verifying || !codeInput.trim()}
              className="mt-4 w-full rounded-xl bg-amber-500 px-4 py-3 text-sm font-semibold text-black transition hover:bg-amber-400 disabled:opacity-40"
            >
              {verifying ? "Checking…" : "Enter Ananda"}
            </button>
          </>
        )}

        {view === "own-key" && (
          <>
            <button
              type="button"
              onClick={() => {
                setView("choose");
                setKeyInput("");
              }}
              className="mb-4 text-xs text-white/40 hover:text-white/70"
            >
              ← Back
            </button>

            <h2 className="text-lg font-semibold">
              🔑 Use your own Gemini API key
            </h2>

            <p className="mt-2 text-xs leading-relaxed text-white/50">
              Don't have an Ananda access code? No problem. You can use your
              own Gemini API key instead.
            </p>

            <ol className="mt-5 space-y-3 text-xs leading-relaxed text-white/60">
              <li>
                <span className="font-semibold text-amber-300">1.</span>{" "}
                Go to{" "}
                <a
                  href="https://aistudio.google.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-amber-300 underline"
                >
                  Google AI Studio
                </a>{" "}
                and sign in.
              </li>

              <li>
                <span className="font-semibold text-amber-300">2.</span>{" "}
                Open the <strong className="text-white/80">API Keys</strong>{" "}
                section.
              </li>

              <li>
                <span className="font-semibold text-amber-300">3.</span>{" "}
                Click <strong className="text-white/80">Create API key</strong>.
              </li>

              <li>
                <span className="font-semibold text-amber-300">4.</span>{" "}
                Choose an existing project or create a new one if Google asks
                you to.
              </li>

              <li>
                <span className="font-semibold text-amber-300">5.</span>{" "}
                Copy the generated API key and paste it below.
              </li>
            </ol>

            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleKeySubmit();
              }}
              placeholder="Paste your Gemini API key…"
              autoComplete="off"
              spellCheck={false}
              className="mt-5 w-full rounded-xl border border-white/15 bg-black/30 px-4 py-3 text-sm outline-none placeholder:text-white/30 focus:border-amber-300/40"
            />

            {error && <p className="mt-2 text-xs text-red-300">{error}</p>}

            <p className="mt-3 text-[11px] leading-relaxed text-white/40">
              🔒 Your key is stored only in this browser session and is sent to
              Ananda only when making AI requests. Never share your API key with
              anyone.
            </p>

            <button
              type="button"
              onClick={handleKeySubmit}
              disabled={verifying || !keyInput.trim()}
              className="mt-4 w-full rounded-xl bg-amber-500 px-4 py-3 text-sm font-semibold text-black transition hover:bg-amber-400 disabled:opacity-40"
            >
              {verifying ? "Verifying key…" : "Continue ✦"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}