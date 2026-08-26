const mongoose = require("mongoose");

/**
 * Connects to MongoDB using the URI in .env (MONGODB_URI).
 * Works with a local MongoDB instance or a MongoDB Atlas cluster.
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error(
      "MONGODB_URI is not set. Add it to backend/.env (see .env.example).",
    );
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log(
      `MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`,
    );
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
