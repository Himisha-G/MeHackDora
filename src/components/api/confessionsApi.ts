export type ConfessionCategory =
  | "General"
  | "GWY Fellowship"
  | "Late Night Thoughts"
  | "Gratitude & Kindness"
  | "Heavy Heart";

export type Confession = {
  _id: string;
  text: string;
  category: ConfessionCategory;
  color: string;
  pinnedStyle: "pin" | "clip" | "tape";
  reactions: {
    candle: number;
    hug: number;
    support: number;
  };
  createdAt: string;
  updatedAt: string;
};

export type CreateConfessionInput = {
  text: string;
  category?: string;
  color?: string;
  pinnedStyle?: "pin" | "clip" | "tape";
};

function getBaseUrl(): string {
  const envUrl = (import.meta.env.VITE_API_URL as string | undefined)?.trim();
  if (envUrl) {
    let url = envUrl;
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      url = `http://${url}`;
    }
    return `${url.replace(/\/+$/, "")}/confessions`;
  }

  if (typeof window !== "undefined") {
    if (window.location.hostname === "localhost") {
      return "http://localhost:5050/api/confessions";
    }
    if (window.location.hostname === "127.0.0.1") {
      return "http://127.0.0.1:5050/api/confessions";
    }
  }

  return "/api/confessions";
}

async function handle(res: Response) {
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Request failed (${res.status})`);
  }

  return res.json();
}

export const confessionsApi = {
  list: ({
    category = "All",
    search = "",
    sortBy = "newest",
  }: {
    category?: string;
    search?: string;
    sortBy?: "newest" | "reactions";
  } = {}): Promise<Confession[]> => {
    const params = new URLSearchParams();

    if (category && category !== "All") {
      params.set("category", category);
    }

    if (search.trim()) {
      params.set("search", search.trim());
    }

    if (sortBy) {
      params.set("sortBy", sortBy);
    }

    const baseUrl = getBaseUrl();
    const query = params.toString();
    const url = query ? `${baseUrl}?${query}` : baseUrl;

    return fetch(url).then(handle);
  },

  create: (confession: CreateConfessionInput): Promise<Confession> => {
    const baseUrl = getBaseUrl();
    return fetch(baseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(confession),
    }).then(handle);
  },

  react: (
    id: string,
    type: "candle" | "hug" | "support"
  ): Promise<Confession> => {
    const baseUrl = getBaseUrl();
    return fetch(`${baseUrl}/${id}/react`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ type }),
    }).then(handle);
  },
};
