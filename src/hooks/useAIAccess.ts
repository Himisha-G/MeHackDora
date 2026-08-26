import { useCallback, useEffect, useState } from "react";

const BACKEND_URL = "https://mannbackend.onrender.com";

type AccessMode = "none" | "session" | "own-key";

const SESSION_TOKEN_KEY = "ananda_access_token";
const OWN_KEY_STORAGE_KEY = "ananda_gemini_key";

export function useAIAccess() {
  const [mode, setMode] = useState<AccessMode>("none");
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [ownApiKey, setOwnApiKey] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  // Free-tier tracking. `null` means "we haven't checked yet" — treat
  // that as "allowed to try" rather than blocking. Once we know the
  // real number (from /free-usage or from a /chat response), it's set.
  const [freeRemaining, setFreeRemaining] = useState<number | null>(null);
  const [freeLimit, setFreeLimit] = useState<number | null>(null);

  const hasOverride = mode !== "none";
  const freeExhausted = freeRemaining !== null && freeRemaining <= 0;

  const fetchFreeUsage = useCallback(async (userUuid: string) => {
    if (!userUuid) return;

    try {
      const response = await fetch(
        `${BACKEND_URL}/free-usage?user_uuid=${encodeURIComponent(userUuid)}`
      );

      if (!response.ok) return;

      const data = await response.json();

      if (typeof data.remaining === "number") setFreeRemaining(data.remaining);
      if (typeof data.limit === "number") setFreeLimit(data.limit);
    } catch (err) {
      // Non-fatal — worst case we just don't show the counter yet,
      // and the real limit still gets enforced server-side on /chat.
      console.error("Could not fetch free usage:", err);
    }
  }, []);

  const refreshAccess = useCallback(() => {
    const storedToken = sessionStorage.getItem(SESSION_TOKEN_KEY);
    const storedKey = sessionStorage.getItem(OWN_KEY_STORAGE_KEY);

    if (storedToken) {
      setAccessToken(storedToken);
      setOwnApiKey(null);
      setMode("session");
      return;
    }

    if (storedKey) {
      setOwnApiKey(storedKey);
      setAccessToken(null);
      setMode("own-key");
      return;
    }

    setAccessToken(null);
    setOwnApiKey(null);
    setMode("none");
  }, []);

  useEffect(() => {
    refreshAccess();
    setReady(true);
  }, [refreshAccess]);

  const submitAccessCode = useCallback(async (password: string) => {
    const trimmed = password.trim();

    if (!trimmed) {
      setError("Please enter the access code.");
      return false;
    }

    setVerifying(true);
    setError(null);

    try {
      const response = await fetch(`${BACKEND_URL}/verify-access`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ password: trimmed }),
      });

      if (!response.ok) {
        throw new Error("Invalid access code");
      }

      const data = await response.json();

      if (!data.access_token) {
        throw new Error("Backend did not return an access token");
      }

      sessionStorage.setItem(SESSION_TOKEN_KEY, data.access_token);
      sessionStorage.removeItem(OWN_KEY_STORAGE_KEY);

      setAccessToken(data.access_token);
      setOwnApiKey(null);
      setMode("session");
      setError(null);

      return true;
    } catch (err) {
      console.error("Access code verification failed:", err);
      setError("That code didn't work. Double-check it and try again.");
      return false;
    } finally {
      setVerifying(false);
    }
  }, []);

  const submitOwnKey = useCallback(async (key: string) => {
    const trimmed = key.trim();

    if (!trimmed) {
      setError("Please paste a Gemini API key.");
      return false;
    }

    setVerifying(true);
    setError(null);

    try {
      // Do NOT check for "AIza" here.
      // Current Gemini API keys are not guaranteed to use that prefix.
      const response = await fetch(`${BACKEND_URL}/verify-api-key`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ api_key: trimmed }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.detail || "Gemini API key could not be verified");
      }

      const data = await response.json();

      if (!data.valid) {
        throw new Error("Gemini API key was rejected");
      }

      // Only store the key after the backend accepts it.
      sessionStorage.setItem(OWN_KEY_STORAGE_KEY, trimmed);
      sessionStorage.removeItem(SESSION_TOKEN_KEY);

      setOwnApiKey(trimmed);
      setAccessToken(null);
      setMode("own-key");
      setError(null);

      return true;
    } catch (err) {
      console.error("Gemini API key verification failed:", err);
      setError(
        "We couldn't verify that Gemini API key. Please check that it is active and try again."
      );
      return false;
    } finally {
      setVerifying(false);
    }
  }, []);

  const clearAccess = useCallback(() => {
    sessionStorage.removeItem(SESSION_TOKEN_KEY);
    sessionStorage.removeItem(OWN_KEY_STORAGE_KEY);

    setAccessToken(null);
    setOwnApiKey(null);
    setMode("none");
    setError(null);
  }, []);

  return {
    mode,
    hasAccess: mode !== "none",
    ready,
    accessToken,
    ownApiKey,
    verifying,
    error,
    submitAccessCode,
    submitOwnKey,
    clearAccess,
    refreshAccess,

    // Free tier
    freeRemaining,
    freeLimit,
    hasOverride,
    freeExhausted,
    fetchFreeUsage,
    setFreeRemaining,
  };
}