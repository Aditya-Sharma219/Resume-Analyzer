import mongoose from "mongoose";

const analysisSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    resumeName: {
      type: String,
      required: true,
      trim: true,
    },
    targetRole: {
      type: String,
      default: "General",
      trim: true,
    },
    jobDescription: {
      type: String,
      default: "",
    },
    atsScore: {
      type: Number,
      default: 0,
    },
    matchScore: {
      type: Number,
      default: 0,
    },
    atsBreakdown: {
      type: Object,
      default: {},
    },
    skills: {
      type: [String],
      default: [],
    },
    missingSkills: {
      type: [String],
      default: [],
    },
    missingKeywords: {
      high: { type: [String], default: [] },
      medium: { type: [String], default: [] },
      nice: { type: [String], default: [] },
    },
    roadmap: {
      type: [String],
      default: [],
    },
    suggestions: {
      type: String,
      default: "",
    },
    resumeText: {
      type: String,
      default: "",
    },
    reportSummary: {
      type: Object,
      default: {},
    },
  },
  { timestamps: true }
);

export default mongoose.model("Analysis", analysisSchema);
