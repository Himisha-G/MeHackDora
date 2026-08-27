import { useEffect, useRef, useState, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
            auto_select?: boolean;
            cancel_on_tap_outside?: boolean;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              type?: "standard" | "icon";
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              text?: "signin_with" | "signup_with" | "continue_with" | "signin";
              shape?: "rectangular" | "pill" | "circle" | "square";
              logo_alignment?: "left" | "center";
              width?: string | number;
              locale?: string;
            }
          ) => void;
          prompt: () => void;
        };
      };
    };
  }
}

interface GoogleLoginButtonProps {
  text?: "signin_with" | "signup_with" | "continue_with";
  theme?: "outline" | "filled_blue" | "filled_black";
  width?: number;
  onSuccess?: () => void;
  className?: string;
}

export function GoogleLoginButton({
  text = "continue_with",
  theme = "outline",
  width = 220,
  onSuccess,
  className = "",
}: GoogleLoginButtonProps) {
  const { loginWithGoogle } = useAuth();
  const googleBtnRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);
  const [gisRendered, setGisRendered] = useState(false);
  const isInitializedRef = useRef(false);

  const clientId =
    (import.meta.env["VITE_GOOGLE_CLIENT_ID"] as string | undefined) ||
    "209151651955-tps1c7c8gcjkn5d1mqeoarlf6qpa6jod.apps.googleusercontent.com";

  const handleCredentialResponse = useCallback(
    async (response: { credential: string }) => {
      if (!response.credential) {
        toast.error("Google sign-in failed: No credential returned");
        return;
      }
      setLoading(true);
      try {
        const user = await loginWithGoogle(response.credential);
        toast.success(`Welcome to Ananda, ${user.name}!`);
        onSuccess?.();
      } catch (err: any) {
        toast.error(err.message || "Failed to sign in with Google");
      } finally {
        setLoading(false);
      }
    },
    [loginWithGoogle, onSuccess]
  );

  const initGis = useCallback(() => {
    if (!window.google?.accounts?.id || !googleBtnRef.current) return;

    try {
      if (!isInitializedRef.current) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: handleCredentialResponse,
        });
        isInitializedRef.current = true;
      }

      googleBtnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        type: "standard",
        theme: theme,
        size: "large",
        text: text,
        shape: "pill",
        width: width,
        logo_alignment: "left",
      });
      setGisRendered(true);
    } catch (e) {
      console.warn("Could not render Google button:", e);
    }
  }, [clientId, handleCredentialResponse, text, theme, width]);

  useEffect(() => {
    if (window.google?.accounts?.id) {
      initGis();
      return undefined;
    }

    let script = document.getElementById("google-gis-script") as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.id = "google-gis-script";
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = () => {
        initGis();
      };
      document.head.appendChild(script);
      return undefined;
    } else {
      const interval = setInterval(() => {
        if (window.google?.accounts?.id) {
          clearInterval(interval);
          initGis();
        }
      }, 100);
      return () => clearInterval(interval);
    }
  }, [initGis]);

  const handleCustomClick = () => {
    if (window.google?.accounts?.id) {
      try {
        window.google.accounts.id.prompt();
      } catch {
        toast.info("Connecting to Google...");
      }
    } else {
      toast.info("Connecting to Google authentication...");
    }
  };

  return (
    <div className={`flex flex-col items-start justify-center ${className}`}>
      {loading ? (
        <div className="flex w-full max-w-[280px] items-center justify-center gap-2 rounded-full border border-slate-300 bg-white/90 px-4 py-2.5 text-sm font-medium text-slate-700 shadow-md">
          <Loader2 className="size-4 animate-spin text-cyan-600" />
          <span>Signing in with Google...</span>
        </div>
      ) : (
        <div className="w-full flex justify-start">
          <div ref={googleBtnRef} className="min-h-[44px] flex items-center justify-start" />
          {!gisRendered && (
            <button
              type="button"
              onClick={handleCustomClick}
              className="flex w-full max-w-[280px] items-center justify-center gap-3 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 shadow-md transition hover:bg-slate-50 hover:shadow-lg active:scale-[0.98]"
            >
              <svg className="size-4.5" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.9C6.2 7.3 8.8 5 12 5z"
                />
                <path
                  fill="#4285F4"
                  d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.3 14.7c-.2-.7-.4-1.5-.4-2.7 0-1.2.2-2 .4-2.7L1.6 6.4C.6 8.4 0 10.6 0 13s.6 4.6 1.6 6.6l3.7-4.9z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.2 0-5.8-2.3-6.7-5.3L1.6 16C3.5 19.8 7.4 23 12 23z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
