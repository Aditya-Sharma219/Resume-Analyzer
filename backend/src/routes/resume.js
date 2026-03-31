import express from "express";
import multer from "multer";
import { protect } from "../middleware/auth.js";
import { analyzeResume, askAI } from "../controllers/resume.js";

const router = express.Router();

/* ======================
   🔥 MULTER CONFIG (FIXED)
====================== */
const storage = multer.memoryStorage(); // ✅ IMPORTANT

const upload = multer({
  storage, // ✅ THIS WAS MISSING
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"), false);
    }
  },
});

/* ======================
   RESUME ANALYSIS
====================== */
router.post(
  "/analyze",
  protect,
  upload.single("resume"),
  (req, res, next) => {
    // 🔥 DEBUG (remove later)
    console.log("FILE RECEIVED:", req.file?.originalname);
    next();
  },
  analyzeResume
);

/* ======================
   AI CHAT
====================== */
router.post(
  "/ai",
  protect,
  askAI
);

export default router;