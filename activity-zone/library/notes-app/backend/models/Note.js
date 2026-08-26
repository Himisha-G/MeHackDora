const mongoose = require("mongoose");

/**
 * Note schema — mirrors the core fields of an Android "Keep"-style note:
 * title, body, color label, pinned state, archive/trash state, and tags.
 *
 * userId is included (unindexed-required) so this same collection can
 * later support multiple accounts without a schema change.
 */
const noteSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      default: "default-user", // swap in real auth user id later
      index: true,
    },
    title: {
      type: String,
      trim: true,
      default: "",
      maxlength: 200,
    },
    body: {
      type: String,
      default: "",
      maxlength: 20000,
    },
    color: {
      type: String,
      default: "#f3e6c4",
    },
    tags: {
      type: [String],
      default: [],
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    isTrashed: {
      type: Boolean,
      default: false,
    },
    reminderAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }, // createdAt / updatedAt for free
);

noteSchema.index({ title: "text", body: "text", tags: "text" });

module.exports = mongoose.model("Note", noteSchema);
