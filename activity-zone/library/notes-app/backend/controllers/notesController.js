const Note = require("../models/Note");

// GET /api/notes?search=&archived=false&trashed=false
exports.getNotes = async (req, res) => {
  try {
    const { search, archived, trashed } = req.query;

    const filter = {
      isArchived: archived === "true",
      isTrashed: trashed === "true",
    };

    if (search) {
      filter.$text = { $search: search };
    }

    const notes = await Note.find(filter).sort({ isPinned: -1, updatedAt: -1 });
    res.json(notes);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to fetch notes", error: err.message });
  }
};

// GET /api/notes/:id
exports.getNoteById = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json(note);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to fetch note", error: err.message });
  }
};

// POST /api/notes
exports.createNote = async (req, res) => {
  try {
    const { title, body, color, tags, reminderAt } = req.body;
    const note = await Note.create({ title, body, color, tags, reminderAt });
    res.status(201).json(note);
  } catch (err) {
    res
      .status(400)
      .json({ message: "Failed to create note", error: err.message });
  }
};

// PUT /api/notes/:id
exports.updateNote = async (req, res) => {
  try {
    const updates = (({
      title,
      body,
      color,
      tags,
      isPinned,
      isArchived,
      isTrashed,
      reminderAt,
    }) => ({
      title,
      body,
      color,
      tags,
      isPinned,
      isArchived,
      isTrashed,
      reminderAt,
    }))(req.body);

    // strip undefined keys so partial updates work (e.g. only { isPinned: true })
    Object.keys(updates).forEach(
      (k) => updates[k] === undefined && delete updates[k],
    );

    const note = await Note.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json(note);
  } catch (err) {
    res
      .status(400)
      .json({ message: "Failed to update note", error: err.message });
  }
};

// DELETE /api/notes/:id  (soft delete -> trash, unless ?hard=true)
exports.deleteNote = async (req, res) => {
  try {
    if (req.query.hard === "true") {
      const note = await Note.findByIdAndDelete(req.params.id);
      if (!note) return res.status(404).json({ message: "Note not found" });
      return res.json({ message: "Note permanently deleted" });
    }

    const note = await Note.findByIdAndUpdate(
      req.params.id,
      { isTrashed: true, isPinned: false },
      { new: true },
    );
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json(note);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to delete note", error: err.message });
  }
};
