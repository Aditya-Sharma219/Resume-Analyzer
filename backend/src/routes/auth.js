import express from "express";
import {
  signup,
  login,
  logout,
} from "../controllers/auth.js";

import { protect } from "../middleware/auth.js";

const router = express.Router();

/* ======================
   AUTH ROUTES
====================== */
router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);

/* ======================
   GET CURRENT USER
====================== */
router.get("/me", protect, (req, res) => {
  res.json(req.user);
});

export default router;