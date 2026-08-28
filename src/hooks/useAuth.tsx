import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";

interface User {
  id: string;
  name: string;
  email: string;
  picture?: string;
  emailVerified?: boolean;
  [key: string]: any;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  isLoggedIn: boolean;

  register: (
    name: string,
    email: string,
    password: string
  ) => Promise<any>;

  verifyEmail: (
    userId: string,
    code: string
  ) => Promise<User>;

  login: (
    email: string,
    password: string
  ) => Promise<User>;

  loginWithGoogle: (
    credential: string
  ) => Promise<User>;

  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

const API_URL = import.meta.env.VITE_AUTH_BACKEND_URL?.replace(/\/$/, "");const TOKEN_KEY = "ananda_token";

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMe = useCallback(async (token: string) => {
    const res = await fetch(`${API_URL}/api/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      throw new Error("Invalid session");
    }

    const data = await res.json();

    return data.user;
  }, []);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);

    if (!token) {
      setLoading(false);
      return;
    }

    fetchMe(token)
      .then((user) => {
        setUser(user);
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [fetchMe]);

  function saveSession(token: string, userObj: User) {
    localStorage.setItem(TOKEN_KEY, token);
    setUser(userObj);
    setError(null);
  }

  async function register(
    name: string,
    email: string,
    password: string
  ) {
    try {
      const res = await fetch(
        `${API_URL}/api/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            email,
            password,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.message || "Registration failed"
        );
      }

      return data;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }

  async function verifyEmail(
    userId: string,
    code: string
  ) {
    try {
      const res = await fetch(
        `${API_URL}/api/auth/verify-email`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId,
            code,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.message || "Email verification failed"
        );
      }

      saveSession(data.token, data.user);

      return data.user;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }

  async function login(
    email: string,
    password: string
  ) {
    try {
      const res = await fetch(
        `${API_URL}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.message || "Login failed"
        );
      }

      saveSession(data.token, data.user);

      return data.user;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }

  async function loginWithGoogle(
    credential: string
  ) {
    try {
      const res = await fetch(
        `${API_URL}/api/auth/google`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            credential,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.message ||
            "Google authentication failed"
        );
      }

      if (!data.token || !data.user) {
        throw new Error(
          "Invalid response from authentication server"
        );
      }

      saveSession(data.token, data.user);

      return data.user;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setError(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        isLoggedIn: !!user,
        register,
        verifyEmail,
        login,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}