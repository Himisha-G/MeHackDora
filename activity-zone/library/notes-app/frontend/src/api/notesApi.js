// All network calls for the Notes feature live in this one file.
// Other features (e.g. a future Todos module) should get their own
// api/todosApi.js following the same pattern, so each feature's
// backend logic stays self-contained.

const BASE_URL = "/api/notes";

async function handle(res) {
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Request failed (${res.status})`);
  }
  return res.json();
}

export const notesApi = {
  list: ({ search = "", archived = false, trashed = false } = {}) => {
    const params = new URLSearchParams({ archived, trashed });
    if (search) params.set("search", search);
    return fetch(`${BASE_URL}?${params.toString()}`).then(handle);
  },

  create: (note) =>
    fetch(BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(note),
    }).then(handle),

  update: (id, updates) =>
    fetch(`${BASE_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    }).then(handle),

  remove: (id, { hard = false } = {}) =>
    fetch(`${BASE_URL}/${id}${hard ? "?hard=true" : ""}`, {
      method: "DELETE",
    }).then(handle),
};
