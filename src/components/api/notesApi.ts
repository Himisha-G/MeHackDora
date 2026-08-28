function getBaseUrl(): string {
  const envUrl = (import.meta.env.VITE_API_URL as string | undefined)?.trim();
  if (envUrl) {
    let url = envUrl;
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      url = `http://${url}`;
    }
    return `${url.replace(/\/+$/, "")}/notes`;
  }

  if (typeof window !== "undefined") {
    if (window.location.hostname === "localhost") {
      return "http://localhost:5050/api/notes";
    }
    if (window.location.hostname === "127.0.0.1") {
      return "http://127.0.0.1:5050/api/notes";
    }
  }

  return "/api/notes";
}

async function handle(res: Response) {
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Request failed (${res.status})`);
  }

  return res.json();
}

export const notesApi = {
  list: ({
    search = "",
    archived = false,
    trashed = false,
  }: {
    search?: string;
    archived?: boolean;
    trashed?: boolean;
  } = {}) => {
    const params = new URLSearchParams({
      archived: String(archived),
      trashed: String(trashed),
    });

    if (search) {
      params.set("search", search);
    }

    const baseUrl = getBaseUrl();
    return fetch(`${baseUrl}?${params.toString()}`).then(handle);
  },

  create: (note: unknown) => {
    const baseUrl = getBaseUrl();
    return fetch(baseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(note),
    }).then(handle);
  },

  update: (id: string, updates: unknown) => {
    const baseUrl = getBaseUrl();
    return fetch(`${baseUrl}/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updates),
    }).then(handle);
  },

  remove: (id: string, { hard = false }: { hard?: boolean } = {}) => {
    const baseUrl = getBaseUrl();
    return fetch(`${baseUrl}/${id}${hard ? "?hard=true" : ""}`, {
      method: "DELETE",
    }).then(handle);
  },
};