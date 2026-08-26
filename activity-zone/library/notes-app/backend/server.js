require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json({ limit: "2mb" }));

connectDB();

// ---- Feature modules ----
// Each feature (Notes, and anything you add later — Todos, Reminders,
// Checklists, etc.) lives in its own routes/controllers/models files
// and gets mounted here on its own path. This keeps features decoupled
// so you can add/remove modules without touching existing ones.
app.use("/api/notes", require("./routes/notes"));
// app.use("/api/todos", require("./routes/todos"));         // example: add later
// app.use("/api/reminders", require("./routes/reminders")); // example: add later

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`),
);
