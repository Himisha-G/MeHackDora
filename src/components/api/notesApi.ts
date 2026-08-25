const BASE_URL = "http://localhost:5000/api/notes";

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

    return fetch(`${BASE_URL}?${params.toString()}`).then(handle);
  },

  create: (note: unknown) =>
    fetch(BASE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(note),
    }).then(handle),

  update: (id: string, updates: unknown) =>
    fetch(`${BASE_URL}/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updates),
    }).then(handle),

  remove: (id: string, { hard = false }: { hard?: boolean } = {}) =>
    fetch(`${BASE_URL}/${id}${hard ? "?hard=true" : ""}`, {
      method: "DELETE",
    }).then(handle),
};