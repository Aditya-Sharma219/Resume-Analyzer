import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import app from "./src/app.js";

/* ======================
   DATABASE CONNECTION
====================== */
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected ✅");

    startServer();
  } catch (err) {
    console.error("MongoDB Error ❌:", err.message);
    process.exit(1);
  }
};

/* ======================
   START SERVER
====================== */
const startServer = () => {
  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT} 🚀`);
  });
};

/* ======================
   INIT
====================== */
connectDB();