import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "@/hooks/useAuth";

export function GoogleLoginButton() {
  const {
    user,
    isLoggedIn,
    loginWithGoogle,
    logout,
    error,
  } = useAuth();

  if (isLoggedIn && user) {
    return (
      <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1 pl-1 pr-3">
        {user.picture && (
          <img
            src={user.picture}
            alt=""
            className="size-7 rounded-full"
          />
        )}

        <span className="text-xs font-medium text-white/80">
          {user.name}
        </span>

        <button
          type="button"
          onClick={logout}
          className="ml-1 text-xs text-white/40 hover:text-white/70"
        >
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <GoogleLogin
        onSuccess={async (credentialResponse) => {
          try {
            if (!credentialResponse.credential) {
              throw new Error(
                "Google did not return a credential."
              );
            }

            await loginWithGoogle(
              credentialResponse.credential
            );
          } catch (err) {
            console.error(
              "Google authentication error:",
              err
            );
          }
        }}
        onError={() => {
          console.error("Google popup/login failed");
        }}
        theme="filled_black"
        shape="pill"
        size="medium"
      />

      {error && (
        <p className="text-center text-[11px] text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}