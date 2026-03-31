import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/auth.js";
import resumeRoutes from "./routes/resume.js";

const app = express();

/* ======================
   MIDDLEWARE
====================== */

// CORS (important for cookies + frontend)
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

// JSON parser
app.use(express.json());

// Cookie parser (needed for auth middleware)
app.use(cookieParser());

/* ======================
   ROUTES
====================== */
app.use("/api/auth", authRoutes);
app.use("/api/resume", resumeRoutes);

/* ======================
   HEALTH CHECK
====================== */
app.get("/", (req, res) => {
  res.send("🚀 Resume Analyzer API Running");
});

/* ======================
   GLOBAL ERROR HANDLER
====================== */
app.use((err, req, res, next) => {
  console.error("GLOBAL ERROR:", err.message);

  if (err.message === "Only PDF files are allowed") {
    return res.status(400).json({ message: err.message });
  }

  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ message: "File too large (Max 5MB)" });
  }

  res.status(500).json({
    message: "Something went wrong"
  });
});

export default app;