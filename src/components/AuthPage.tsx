import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useNavigate } from "@tanstack/react-router";

type Mode = "login" | "signup";

export function AuthPage() {
  const navigate = useNavigate();

  const {
    login,
    register,
    loginWithGoogle,
    verifyEmail,
  } = useAuth();

  const [mode, setMode] = useState<Mode>("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [verificationMode, setVerificationMode] =
    useState(false);

  const [userId, setUserId] = useState("");
  const [verificationCode, setVerificationCode] =
    useState("");

  async function handleEmailAuth(
    e: React.FormEvent
  ) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      if (mode === "login") {
        await login(email, password);

        navigate({
          to: "/",
        });
      } else {
        const result = await register(
          name,
          email,
          password
        );

        setUserId(result.userId);
        setVerificationMode(true);
      }
    } catch (err: any) {
      setError(
        err?.message ||
          "Authentication failed."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyEmail(
    e: React.FormEvent
  ) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await verifyEmail(
        userId,
        verificationCode
      );

      navigate({
        to: "/",
      });
    } catch (err: any) {
      setError(
        err?.message ||
          "Verification failed."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSuccess(
    credentialResponse: any
  ) {
    setError("");
    setLoading(true);

    try {
      const credential =
        credentialResponse?.credential;

      if (!credential) {
        throw new Error(
          "Google did not return a credential."
        );
      }

      await loginWithGoogle(credential);

      navigate({
        to: "/",
      });
    } catch (err: any) {
      console.error(
        "Google authentication failed:",
        err
      );

      setError(
        err?.message ||
          "Google login failed."
      );
    } finally {
      setLoading(false);
    }
  }

  if (verificationMode) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-4">
        <Card className="w-full max-w-md border-slate-700 bg-slate-800/50 backdrop-blur">
          <div className="space-y-6 p-8">
            <div className="space-y-2 text-center">
              <h1 className="text-2xl font-bold text-white">
                Verify Email
              </h1>

              <p className="text-sm text-slate-400">
                We sent a verification code to{" "}
                {email}
              </p>
            </div>

            <form
              onSubmit={handleVerifyEmail}
              className="space-y-4"
            >
              <Input
                type="text"
                placeholder="Enter verification code"
                value={verificationCode}
                onChange={(e) =>
                  setVerificationCode(
                    e.target.value
                  )
                }
                className="border-slate-600 bg-slate-700/50 text-white placeholder-slate-500"
                disabled={loading}
              />

              {error && (
                <div className="rounded border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-500"
              >
                {loading
                  ? "Verifying..."
                  : "Verify"}
              </Button>

              <button
                type="button"
                onClick={() => {
                  setVerificationMode(false);
                  setVerificationCode("");
                  setError("");
                }}
                className="w-full text-sm text-slate-400 hover:text-slate-300"
              >
                Back to registration
              </button>
            </form>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-4">
      <Card className="w-full max-w-md border-slate-700 bg-slate-800/50 backdrop-blur">
        <div className="space-y-6 p-8">

          {/* Header */}
          <div className="space-y-2 text-center">
            <h1 className="text-3xl font-bold text-white">
              Ananda
            </h1>

            <p className="text-sm text-slate-400">
              Your peaceful sanctuary awaits
            </p>
          </div>

          {/* Login / Signup */}
          <div className="flex gap-2 rounded-lg bg-slate-700/30 p-1">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`flex-1 rounded py-2 text-sm font-medium ${
                mode === "login"
                  ? "bg-blue-600 text-white"
                  : "text-slate-400"
              }`}
            >
              Login
            </button>

            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError("");
              }}
              className={`flex-1 rounded py-2 text-sm font-medium ${
                mode === "signup"
                  ? "bg-blue-600 text-white"
                  : "text-slate-400"
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Email authentication */}
          <form
            onSubmit={handleEmailAuth}
            className="space-y-4"
          >
            {mode === "signup" && (
              <Input
                type="text"
                placeholder="Full name"
                value={name}
                onChange={(e) =>
                  setName(e.target.value)
                }
                disabled={loading}
                required
                className="border-slate-600 bg-slate-700/50 text-white placeholder-slate-500"
              />
            )}

            <Input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              disabled={loading}
              required
              className="border-slate-600 bg-slate-700/50 text-white placeholder-slate-500"
            />

            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              disabled={loading}
              required
              className="border-slate-600 bg-slate-700/50 text-white placeholder-slate-500"
            />

            {error && (
              <div className="rounded border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-500"
            >
              {loading
                ? "Please wait..."
                : mode === "login"
                  ? "Sign In"
                  : "Create Account"}
            </Button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 border-t border-slate-600" />

            <span className="text-xs text-slate-500">
              OR
            </span>

            <div className="flex-1 border-t border-slate-600" />
          </div>

          {/* GOOGLE */}
          <div className="flex flex-col items-center gap-3">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => {
                setError(
                  "Google login failed. Please try again."
                );
              }}
              theme="filled_black"
              size="large"
              shape="rectangular"
              text="signin_with"
            />
          </div>

          {/* Footer */}
          <p className="text-center text-xs text-slate-500">
            {mode === "login"
              ? "Don't have an account? "
              : "Already have an account? "}

            <button
              type="button"
              onClick={() => {
                setMode(
                  mode === "login"
                    ? "signup"
                    : "login"
                );

                setError("");
                setName("");
                setEmail("");
                setPassword("");
              }}
              className="text-blue-400 hover:text-blue-300"
            >
              {mode === "login"
                ? "Sign up"
                : "Sign in"}
            </button>
          </p>
        </div>
      </Card>
    </div>
  );
}