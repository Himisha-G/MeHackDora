const mongoose = require("mongoose");
const Note = require("../models/Note.cjs");
const Confession = require("../models/Confession.cjs");
const User = require("../models/User.cjs");

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MongoDB connection failed: MONGODB_URI is not set in environment variables.");
    return;
  }

  const dbName = process.env.MONGODB_DB || "mehackdora";

  try {
    await mongoose.connect(uri, {
      dbName,
    });
    console.log(`MongoDB connected successfully to database: ${dbName}`);

    // Ensure all tables/collections exist in MongoDB
    await Promise.all([
      Confession.createCollection().catch(() => {}),
      Note.createCollection().catch(() => {}),
      User.createCollection().catch(() => {}),
    ]);
    console.log("MongoDB collections ('confessions', 'notes', 'users') initialized and ready.");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
  }
}

module.exports = connectDB;