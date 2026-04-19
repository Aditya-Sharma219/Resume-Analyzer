import express from "express";
import multer from "multer";
import { protect } from "../middleware/auth.js";
import {
  analyzeResume,
  askAI,
  compareAnalyses,
  deleteAnalysis,
  getAnalysis,
  getHistory,
  getStats,
  rewriteResume,
} from "../controllers/resume.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"), false);
    }
  },
});

router.post("/analyze", protect, upload.single("resume"), analyzeResume);
router.get("/history", protect, getHistory);
router.get("/history/:id", protect, getAnalysis);
router.delete("/history/:id", protect, deleteAnalysis);
router.get("/stats", protect, getStats);
router.post("/compare", protect, compareAnalyses);
router.post("/rewrite", protect, rewriteResume);
router.post("/ai", protect, askAI);

export default router;
