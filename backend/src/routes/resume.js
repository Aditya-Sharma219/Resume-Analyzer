import express from "express";
import multer from "multer";
import { protect } from "../middleware/auth.js";
import { analyzeResume, askAI } from "../controllers/resume.js";

const router = express.Router();

/* ======================
   MULTER CONFIG (SAFE)
====================== */
const upload = multer({
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"), false);
    }
  }
});

/* ======================
   RESUME ANALYSIS
====================== */
router.post(
  "/analyze",
  protect,
  upload.single("resume"),
  analyzeResume
);

/* ======================
   AI CHAT (RESUME CONTEXT)
====================== */
router.post(
  "/ai",
  protect,
  askAI
);

export default router;