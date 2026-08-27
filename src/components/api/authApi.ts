export type User = {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  picture?: string;
  emailVerified?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type AuthResponse = {
  message?: string;
  user: User;
  token: string;
  isNewUser?: boolean;
  totalUsers?: number;
};

export type StatsResponse = {
  totalUsers: number;
  status?: string;
};

function getBaseUrl(): string {
  const envUrl = (import.meta.env["VITE_AUTH_BACKEND_URL"] as string | undefined)?.trim();
  if (envUrl) {
    let url = envUrl;
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      url = `https://${url}`;
    }
    url = url.replace(/\/+$/, "");
    if (!url.includes("/api") && !url.includes("/auth")) {
      url = `${url}/api/auth`;
    }
    return url;
  }
  return "https://ananda-auth-backend-production.up.railway.app/api/auth";
}

function normalizeUser(rawUser: any): User {
  if (!rawUser) {
    return { id: "", name: "Villager", email: "" };
  }
  return {
    id: rawUser.id || rawUser._id || rawUser.userId || "",
    name: rawUser.name || rawUser.username || rawUser.displayName || rawUser.email?.split("@")[0] || "Villager",
    email: rawUser.email || "",
    avatar: rawUser.avatar || rawUser.picture || rawUser.photoURL || "",
    picture: rawUser.picture || rawUser.avatar || rawUser.photoURL || "",
    emailVerified: rawUser.emailVerified !== false,
    createdAt: rawUser.createdAt,
    updatedAt: rawUser.updatedAt,
  };
}

function normalizeAuthResponse(data: any): AuthResponse {
  const token =
    data.token ||
    data.accessToken ||
    data.jwt ||
    data.data?.token ||
    "";

  const rawUser = data.user || data.data?.user || data.data || data;
  const user = normalizeUser(rawUser);

  return {
    message: data.message || data.msg,
    user,
    token,
    isNewUser: data.isNewUser,
    totalUsers: data.totalUsers,
  };
}

function getAuthHeaders(token?: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const authToken = token || (typeof window !== "undefined" ? localStorage.getItem("ananda_auth_token") : null);
  if (authToken) {
    headers["Authorization"] = `Bearer ${authToken}`;
  }
  return headers;
}

export const authApi = {
  googleLogin: async (credential: string): Promise<AuthResponse> => {
    const baseUrl = getBaseUrl();
    const res = await fetch(`${baseUrl}/google`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ credential, token: credential }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Google sign in failed with status ${res.status}`);
    }

    const data = await res.json();
    return normalizeAuthResponse(data);
  },

  updateProfile: async (data: { name: string; picture?: string }): Promise<{ user: User; message?: string }> => {
    const baseUrl = getBaseUrl();
    const res = await fetch(`${baseUrl}/profile`, {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || "Failed to update profile name");
    }

    const json = await res.json();
    return {
      user: normalizeUser(json.user || json),
      message: json.message,
    };
  },

  getStats: async (): Promise<StatsResponse> => {
    try {
      const baseUrl = getBaseUrl();
      const res = await fetch(`${baseUrl}/stats`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) return { totalUsers: 1 };
      const data = await res.json();
      return { totalUsers: data.totalUsers || 1, status: "ok" };
    } catch {
      return { totalUsers: 1 };
    }
  },

  getMe: async (token?: string): Promise<{ user: User }> => {
    const baseUrl = getBaseUrl();
    const res = await fetch(`${baseUrl}/me`, {
      method: "GET",
      headers: getAuthHeaders(token),
    });

    if (!res.ok) {
      throw new Error("Session expired");
    }

    const raw = await res.json();
    return { user: normalizeUser(raw.user || raw) };
  },

  logout: async (): Promise<{ success: boolean }> => {
    try {
      const baseUrl = getBaseUrl();
      await fetch(`${baseUrl}/logout`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      return { success: true };
    } catch {
      return { success: true };
    }
  },
};
