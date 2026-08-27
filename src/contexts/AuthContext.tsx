import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { authApi, type User } from "@/components/api/authApi";

interface AuthContextType {
  user: User | null;
  token: string | null;
  totalUsers: number;
  isAuthenticated: boolean;
  isLoading: boolean;
  isProfileModalOpen: boolean;
  openProfileModal: () => void;
  closeProfileModal: () => void;
  loginWithGoogle: (credential: string) => Promise<User>;
  updateProfileName: (name: string) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_STORAGE_KEY = "ananda_auth_token";
const USER_STORAGE_KEY = "ananda_auth_user";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [totalUsers, setTotalUsers] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState<boolean>(false);

  const openProfileModal = useCallback(() => {
    setIsProfileModalOpen(true);
  }, []);

  const closeProfileModal = useCallback(() => {
    setIsProfileModalOpen(false);
  }, []);

  const saveAuthState = useCallback((newUser: User, newToken: string) => {
    setUser(newUser);
    setToken(newToken);
    if (typeof window !== "undefined") {
      localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(newUser));
    }
  }, []);

  const clearAuthState = useCallback(() => {
    setUser(null);
    setToken(null);
    if (typeof window !== "undefined") {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, []);

  // Fetch unique users stats
  const fetchStats = useCallback(async () => {
    try {
      const stats = await authApi.getStats();
      if (stats.totalUsers) {
        setTotalUsers(stats.totalUsers);
      }
    } catch {
      // Ignore
    }
  }, []);

  // Hydrate authentication session on startup
  useEffect(() => {
    const hydrate = async () => {
      fetchStats();

      if (typeof window === "undefined") {
        setIsLoading(false);
        return;
      }

      const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
      const storedUser = localStorage.getItem(USER_STORAGE_KEY);

      if (!storedToken) {
        setIsLoading(false);
        return;
      }

      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
          setToken(storedToken);
        } catch {
          // Ignore
        }
      }

      try {
        const { user: freshUser } = await authApi.getMe(storedToken);
        saveAuthState(freshUser, storedToken);
      } catch {
        // Token expired or invalid
        clearAuthState();
      } finally {
        setIsLoading(false);
      }
    };

    hydrate();
  }, [saveAuthState, clearAuthState, fetchStats]);

  const loginWithGoogle = useCallback(
    async (credential: string): Promise<User> => {
      setIsLoading(true);
      try {
        const response = await authApi.googleLogin(credential);
        saveAuthState(response.user, response.token);
        if (response.totalUsers) {
          setTotalUsers(response.totalUsers);
        }
        return response.user;
      } finally {
        setIsLoading(false);
      }
    },
    [saveAuthState]
  );

  const updateProfileName = useCallback(
    async (name: string): Promise<User> => {
      const res = await authApi.updateProfile({ name });
      if (token) {
        saveAuthState(res.user, token);
      } else {
        setUser(res.user);
      }
      return res.user;
    },
    [saveAuthState, token]
  );

  const logout = useCallback(() => {
    authApi.logout().catch(() => {});
    clearAuthState();
    closeProfileModal();
  }, [clearAuthState, closeProfileModal]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        totalUsers,
        isAuthenticated: !!user && !!token,
        isLoading,
        isProfileModalOpen,
        openProfileModal,
        closeProfileModal,
        loginWithGoogle,
        updateProfileName,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
