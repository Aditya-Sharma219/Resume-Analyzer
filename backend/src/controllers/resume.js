import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import Analysis from "../models/Analysis.js";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const skillCatalog = [
  { label: "JavaScript", aliases: ["javascript", "js", "ecmascript"] },
  { label: "TypeScript", aliases: ["typescript", "ts"] },
  { label: "React", aliases: ["react", "react.js", "reactjs"] },
  { label: "Next.js", aliases: ["next.js", "nextjs", "next"] },
  { label: "Redux", aliases: ["redux", "redux toolkit"] },
  { label: "Node.js", aliases: ["node.js", "nodejs", "node"] },
  { label: "Express", aliases: ["express", "express.js"] },
  { label: "MongoDB", aliases: ["mongodb", "mongoose"] },
  { label: "SQL", aliases: ["sql", "mysql", "postgresql", "postgres"] },
  { label: "HTML", aliases: ["html", "html5"] },
  { label: "CSS", aliases: ["css", "css3"] },
  { label: "Tailwind CSS", aliases: ["tailwind", "tailwind css"] },
  { label: "Python", aliases: ["python"] },
  { label: "Java", aliases: ["java"] },
  { label: "C++", aliases: ["c++", "cpp"] },
  { label: "Machine Learning", aliases: ["machine learning", "ml"] },
  { label: "Deep Learning", aliases: ["deep learning"] },
  { label: "Data Analysis", aliases: ["data analysis", "analytics"] },
  { label: "Pandas", aliases: ["pandas"] },
  { label: "NumPy", aliases: ["numpy"] },
  { label: "TensorFlow", aliases: ["tensorflow"] },
  { label: "Power BI", aliases: ["power bi", "powerbi"] },
  { label: "Tableau", aliases: ["tableau"] },
  { label: "Git", aliases: ["git"] },
  { label: "GitHub", aliases: ["github"] },
  { label: "Docker", aliases: ["docker"] },
  { label: "AWS", aliases: ["aws", "amazon web services"] },
  { label: "REST APIs", aliases: ["rest api", "rest apis", "restful"] },
  { label: "GraphQL", aliases: ["graphql"] },
  { label: "Testing", aliases: ["testing", "jest", "vitest", "unit testing"] },
  { label: "Figma", aliases: ["figma"] },
  { label: "UI/UX", aliases: ["ui/ux", "ux", "user experience", "figma"] },
  { label: "Communication", aliases: ["communication", "stakeholder", "collaboration"] },
  { label: "Problem Solving", aliases: ["problem solving", "debugging", "troubleshooting"] },
  { label: "Agile", aliases: ["agile", "scrum"] },
];

const roleSkills = {
  "Frontend Developer": ["JavaScript", "TypeScript", "React", "Next.js", "Redux", "HTML", "CSS", "Tailwind CSS", "Testing", "REST APIs"],
  "Backend Developer": ["Node.js", "Express", "MongoDB", "SQL", "REST APIs", "Docker", "AWS", "Testing", "Git"],
  "Full Stack Developer": ["JavaScript", "React", "Node.js", "Express", "MongoDB", "SQL", "REST APIs", "Docker", "Git"],
  "Data Analyst": ["Python", "SQL", "Data Analysis", "Pandas", "NumPy", "Power BI", "Tableau"],
  "ML Engineer": ["Python", "Machine Learning", "Deep Learning", "NumPy", "Pandas", "TensorFlow", "Docker", "AWS"],
  "UI/UX Designer": ["UI/UX", "Figma", "HTML", "CSS", "Agile"],
  General: ["Git", "Communication", "Problem Solving"],
};

const stopWords = new Set([
  "and", "the", "for", "with", "you", "your", "our", "are", "this", "that",
  "will", "from", "have", "has", "been", "work", "role", "team", "using",
  "into", "their", "they", "them", "a", "an", "to", "of", "in", "on", "at",
  "or", "as", "be", "is", "we", "by", "it", "job", "candidate", "strong",
  "experience", "knowledge", "ability", "skills", "skill", "years", "plus",
]);

const actionVerbs = [
  "built", "created", "designed", "developed", "improved", "optimized",
  "launched", "implemented", "managed", "led", "delivered", "reduced",
  "increased", "automated", "integrated", "analyzed", "deployed",
];

const educationTerms = ["degree", "bachelor", "master", "university", "college", "certification", "certified", "coursework"];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeText = (text = "") =>
  text.toLowerCase().replace(/\s+/g, " ").trim();

const clamp = (value, min = 0, max = 100) =>
  Math.max(min, Math.min(max, Math.round(value)));

const unique = (items) => [...new Set(items.filter(Boolean))];

const containsPhrase = (text, phrase) => {
  const normalized = normalizeText(text);
  const pattern = new RegExp(`(^|[^a-z0-9+#.])${escapeRegex(phrase.toLowerCase())}([^a-z0-9+#.]|$)`, "i");
  return pattern.test(normalized);
};

const extractText = async (buffer) => {
  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(buffer),
    useWorkerFetch: false,
    isEvalSupported: false,
    disableWorker: true,
  });

  const pdf = await loadingTask.promise;
  let text = "";

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    text += `${content.items.map((item) => item.str).join(" ")}\n`;
  }

  return text;
};

const extractSkills = (text) => {
  return skillCatalog
    .filter((skill) => skill.aliases.some((alias) => containsPhrase(text, alias)))
    .map((skill) => skill.label);
};

const extractKeywords = (text, max = 24) => {
  const counts = new Map();
  const words = normalizeText(text)
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .split(/\s+/)
    .map((word) => word.replace(/^-|-$/g, ""))
    .filter((word) => word.length > 2 && !stopWords.has(word));

  for (const word of words) {
    counts.set(word, (counts.get(word) || 0) + 1);
  }

  const detectedSkills = extractSkills(text);
  detectedSkills.forEach((skill) => counts.set(skill, (counts.get(skill) || 0) + 4));

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([keyword]) => keyword);
};

const getTargetSkills = (targetRole = "General") =>
  roleSkills[targetRole] || roleSkills.General;

const getMissingSkills = (resumeText, jobDesc, targetRole) => {
  const detected = new Set(extractSkills(resumeText));
  const jdSkills = extractSkills(jobDesc || "");
  const targetSkills = getTargetSkills(targetRole);
  return unique([...jdSkills, ...targetSkills]).filter((skill) => !detected.has(skill));
};

const getKeywordMatch = (resumeText, jobDesc, targetRole) => {
  const resume = normalizeText(resumeText);
  const jdKeywords = jobDesc ? extractKeywords(jobDesc, 28) : [];
  const targetKeywords = getTargetSkills(targetRole).map((skill) => skill.toLowerCase());
  const keywords = unique([...jdKeywords, ...targetKeywords]).slice(0, 34);

  if (!keywords.length) return { score: 0, matched: [], missing: [] };

  const matched = keywords.filter((keyword) => resume.includes(keyword.toLowerCase()));
  const missing = keywords.filter((keyword) => !resume.includes(keyword.toLowerCase()));

  return {
    score: matched.length / keywords.length,
    matched,
    missing,
  };
};

const prioritizeMissingKeywords = (missingKeywords, missingSkills, jobDesc) => {
  const jd = normalizeText(jobDesc || "");
  const missingSkillWords = missingSkills.map((skill) => skill.toLowerCase());

  const high = unique([
    ...missingSkills.slice(0, 8),
    ...missingKeywords.filter((keyword) => missingSkillWords.includes(keyword.toLowerCase())),
  ]).slice(0, 8);

  const medium = missingKeywords
    .filter((keyword) => !high.map((item) => item.toLowerCase()).includes(keyword.toLowerCase()))
    .filter((keyword) => jd.includes(keyword.toLowerCase()))
    .slice(0, 10);

  const nice = missingKeywords
    .filter((keyword) => ![...high, ...medium].map((item) => item.toLowerCase()).includes(keyword.toLowerCase()))
    .slice(0, 10);

  return { high, medium, nice };
};

const scoreFormatting = (text) => {
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const hasEmail = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(text);
  const hasPhone = /(\+?\d[\d\s().-]{7,}\d)/.test(text);
  const headings = ["experience", "education", "skills", "projects", "summary"].filter((heading) =>
    normalizeText(text).includes(heading)
  ).length;

  let score = 35;
  if (wordCount >= 350 && wordCount <= 950) score += 25;
  if (hasEmail) score += 10;
  if (hasPhone) score += 10;
  score += Math.min(20, headings * 5);
  return clamp(score);
};

const scoreExperience = (text) => {
  const lower = normalizeText(text);
  const verbHits = actionVerbs.filter((verb) => lower.includes(verb)).length;
  const numberHits = (text.match(/\b\d+%|\b\d+\+?|\$\d+/g) || []).length;
  return clamp(35 + verbHits * 5 + numberHits * 4);
};

const scoreEducation = (text) => {
  const lower = normalizeText(text);
  const hits = educationTerms.filter((term) => lower.includes(term)).length;
  return clamp(45 + hits * 14);
};

const buildRoadmap = (missingSkills, targetRole) => {
  return missingSkills.slice(0, 5).map((skill) => {
    if (["Docker", "AWS", "REST APIs"].includes(skill)) {
      return `Build one deployable project that visibly uses ${skill}, then add the deployment/result to your resume.`;
    }
    if (["Power BI", "Tableau", "Pandas", "NumPy", "TensorFlow"].includes(skill)) {
      return `Create a small portfolio analysis using ${skill} and describe the business result in one resume bullet.`;
    }
    return `Learn the core ${skill} workflow, use it in a ${targetRole || "target role"} project, and add a measurable bullet.`;
  });
};

const calculateATSBreakdown = ({ resumeText, jobDesc, targetRole, skills, missingSkills }) => {
  const keywordMatch = getKeywordMatch(resumeText, jobDesc, targetRole);
  const targetSkills = getTargetSkills(targetRole);
  const targetCovered = targetSkills.filter((skill) => skills.includes(skill)).length;
  const skillScore = clamp((skills.length / 12) * 55 + (targetCovered / Math.max(targetSkills.length, 1)) * 45);
  const keywordScore = clamp(keywordMatch.score * 100);
  const formattingScore = scoreFormatting(resumeText);
  const experienceScore = scoreExperience(resumeText);
  const educationScore = scoreEducation(resumeText);
  const penalty = Math.min(12, missingSkills.length * 1.5);

  const total = clamp(
    formattingScore * 0.18 +
      keywordScore * 0.28 +
      skillScore * 0.22 +
      experienceScore * 0.22 +
      educationScore * 0.1 -
      penalty
  );

  return {
    total,
    keywordMatch,
    sections: [
      { key: "formatting", label: "Formatting", score: formattingScore, note: "Contact info, structure, length, and core headings." },
      { key: "keywords", label: "Keywords", score: keywordScore, note: "Overlap with the job description and target role language." },
      { key: "skills", label: "Skills", score: skillScore, note: "Relevant technical and role-specific skills detected." },
      { key: "experience", label: "Experience Impact", score: experienceScore, note: "Action verbs, measurable outcomes, and delivery language." },
      { key: "education", label: "Education", score: educationScore, note: "Education, certifications, and coursework signals." },
    ],
  };
};

const getModel = () =>
  genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
  });

const generateGeminiText = async (prompt) => {
  if (!process.env.GEMINI_API_KEY) return "";

  const result = await getModel().generateContent({
    contents: [
      {
        role: "user",
        parts: [{ text: prompt }],
      },
    ],
  });

  return result.response.candidates?.[0]?.content?.parts?.[0]?.text || "";
};

const buildFallbackAnalysis = ({ skills, missingSkills, atsBreakdown, targetRole }) => `
## Strengths

- Detected ${skills.length || "no"} major resume skills${skills.length ? `: ${skills.join(", ")}` : "."}
- Target role focus: ${targetRole || "General"}
- Current ATS estimate: ${atsBreakdown.total}%

## Missing Skills

${missingSkills.length ? missingSkills.map((skill) => `- ${skill}`).join("\n") : "- No major role skills are missing."}

## Improvements

- Add more role-specific keywords from the job description.
- Rewrite experience bullets with action verbs, numbers, and business impact.
- Keep section headings clear: Summary, Skills, Experience, Projects, Education.

## Better Wording

- Replace generic duties with measurable outcomes.
- Start bullets with verbs such as Built, Improved, Automated, Delivered, or Optimized.

## Final Feedback

- Your next best move is to align the resume with the target role and prove impact through numbers.
`;

const buildReportSummary = ({ resumeName, targetRole, atsScore, matchScore, skills, missingSkills, missingKeywords }) => ({
  title: "AI Resume Analysis Report",
  resumeName,
  targetRole,
  atsScore,
  matchScore: Math.round(matchScore * 100),
  detectedSkills: skills,
  highPriorityKeywords: missingKeywords.high,
  missingSkills,
  generatedAt: new Date().toISOString(),
});

export const analyzeResume = async (req, res) => {
  try {
    const file = req.file;
    const jobDesc = req.body.jobDescription || "";
    const targetRole = req.body.targetRole || "General";
    const shouldSave = req.body.saveAnalysis !== "false";

    if (!file) {
      return res.status(400).json({ message: "Resume file required" });
    }

    const text = await extractText(file.buffer);
    const skills = extractSkills(text);
    const missingSkills = getMissingSkills(text, jobDesc, targetRole);
    const atsBreakdown = calculateATSBreakdown({
      resumeText: text,
      jobDesc,
      targetRole,
      skills,
      missingSkills,
    });
    const missingKeywords = prioritizeMissingKeywords(
      atsBreakdown.keywordMatch.missing,
      missingSkills,
      jobDesc
    );
    const roadmap = buildRoadmap(missingSkills, targetRole);
    const atsScore = atsBreakdown.total;
    const matchScore = Number(atsBreakdown.keywordMatch.score.toFixed(2));

    let aiResponse = "";

    try {
      aiResponse = await generateGeminiText(`
You are an expert resume reviewer.

Use clean markdown with ## headings and concise bullets. Analyze this resume for a ${targetRole} role.

Include these sections exactly:
## Strengths
## Missing Skills
## ATS Improvements
## Better Wording
## Final Feedback

Detected skills: ${skills.join(", ") || "None"}
Missing skills: ${missingSkills.join(", ") || "None"}
ATS score: ${atsScore}%
Job match: ${Math.round(matchScore * 100)}%

Resume:
${text}

Job Description:
${jobDesc || "No job description provided."}
`);
    } catch (err) {
      console.log("Gemini analysis error:", err.message);
    }

    if (!aiResponse) {
      aiResponse = buildFallbackAnalysis({ skills, missingSkills, atsBreakdown, targetRole });
    }

    const resumeName = file.originalname || "Uploaded resume.pdf";
    const reportSummary = buildReportSummary({
      resumeName,
      targetRole,
      atsScore,
      matchScore,
      skills,
      missingSkills,
      missingKeywords,
    });

    const payload = {
      resumeName,
      targetRole,
      jobDescription: jobDesc,
      atsScore,
      matchScore,
      atsBreakdown,
      skills,
      missingSkills,
      missingKeywords,
      roadmap,
      suggestions: aiResponse,
      resumeText: text,
      reportSummary,
    };

    if (shouldSave) {
      const analysis = await Analysis.create({
        user: req.user.id,
        ...payload,
      });
      payload.id = analysis._id;
    }

    res.json(payload);
  } catch (error) {
    console.error("RESUME ANALYSIS ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};

export const getHistory = async (req, res) => {
  try {
    const analyses = await Analysis.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .select("-resumeText")
      .lean();

    res.json(analyses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAnalysis = async (req, res) => {
  try {
    const analysis = await Analysis.findOne({
      _id: req.params.id,
      user: req.user.id,
    }).lean();

    if (!analysis) {
      return res.status(404).json({ message: "Analysis not found" });
    }

    res.json(analysis);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteAnalysis = async (req, res) => {
  try {
    const deleted = await Analysis.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Analysis not found" });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getStats = async (req, res) => {
  try {
    const analyses = await Analysis.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .select("atsScore matchScore createdAt missingSkills skills")
      .lean();

    const total = analyses.length;
    const avgATS = total
      ? Math.round(analyses.reduce((sum, item) => sum + item.atsScore, 0) / total)
      : 0;
    const bestATS = total ? Math.max(...analyses.map((item) => item.atsScore)) : 0;
    const avgMatch = total
      ? Math.round((analyses.reduce((sum, item) => sum + item.matchScore, 0) / total) * 100)
      : 0;
    const skillsTracked = unique(analyses.flatMap((item) => item.skills || [])).length;

    res.json({
      total,
      avgATS,
      bestATS,
      avgMatch,
      skillsTracked,
      lastAnalyzedAt: analyses[0]?.createdAt || null,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const rewriteResume = async (req, res) => {
  try {
    const { analysisId, type = "summary", text = "", targetRole = "General" } = req.body;
    let context = req.body.context || "";

    if (analysisId) {
      const analysis = await Analysis.findOne({ _id: analysisId, user: req.user.id });
      context = analysis?.resumeText || context;
    }

    if (!context && !text) {
      return res.status(400).json({ message: "Resume context or text required" });
    }

    const promptMap = {
      summary: "Rewrite the resume summary to be sharper, role-focused, and ATS friendly.",
      bullets: "Rewrite the experience bullets with action verbs, metrics, and clearer impact.",
      impact: "Add measurable impact and stronger achievement framing to the resume content.",
      ats: "Make the resume content more ATS friendly while keeping it honest and concise.",
      cover: "Write a tailored cover letter using this resume and job context.",
      interview: "Generate likely interview questions and ideal answer points from this resume.",
      linkedin: "Rewrite the user's LinkedIn About section and headline positioning from this resume.",
    };

    let reply = "";

    try {
      reply = await generateGeminiText(`
You are an expert resume coach. ${promptMap[type] || promptMap.summary}

Use clean markdown with ## headings and bullet points. Target role: ${targetRole}.

Content to improve:
${text || context}
`);
    } catch (err) {
      console.log("Rewrite error:", err.message);
    }

    if (!reply) {
      reply = `
## Suggested Rewrite

- Start with the target role and strongest technical match.
- Add one measurable outcome.
- Keep the wording concise and specific.

## Example

- Built and improved production-ready features using relevant technologies, reducing manual work and improving user experience.
`;
    }

    res.json({ reply });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const askAI = async (req, res) => {
  try {
    const { message, context, analysisId } = req.body;
    let resumeContext = context || "";

    if (!message) {
      return res.status(400).json({ message: "Message required" });
    }

    if (analysisId) {
      const analysis = await Analysis.findOne({ _id: analysisId, user: req.user.id });
      resumeContext = analysis?.resumeText || resumeContext;
    }

    let reply = "";

    try {
      reply = await generateGeminiText(`
You are an AI Resume Coach.

Use clean markdown, ## headings, and concise bullet points.

Resume:
${resumeContext || "No resume context provided."}

User Question:
${message}
`);
    } catch (err) {
      console.log("AI chat error:", err.message);
    }

    if (!reply) {
      reply = `
## Response

- AI is temporarily unavailable.
- Try again later, or upload the resume again to refresh context.
`;
    }

    res.json({ reply });
  } catch (error) {
    console.error("AI CHAT ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};

export const compareAnalyses = async (req, res) => {
  try {
    const { firstId, secondId } = req.body;

    if (!firstId || !secondId) {
      return res.status(400).json({ message: "Two analysis IDs are required" });
    }

    const analyses = await Analysis.find({
      _id: { $in: [firstId, secondId] },
      user: req.user.id,
    }).lean();

    if (analyses.length !== 2) {
      return res.status(404).json({ message: "Could not find both analyses" });
    }

    const ordered = analyses.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    const [older, newer] = ordered;
    const oldSkills = new Set(older.skills || []);
    const newSkills = new Set(newer.skills || []);
    const oldMissing = new Set(older.missingSkills || []);
    const newMissing = new Set(newer.missingSkills || []);
    const oldHighKeywords = new Set(older.missingKeywords?.high || []);
    const newHighKeywords = new Set(newer.missingKeywords?.high || []);
    const oldSections = older.atsBreakdown?.sections || [];
    const newSections = newer.atsBreakdown?.sections || [];

    const skillsAdded = [...newSkills].filter((skill) => !oldSkills.has(skill));
    const skillsRemoved = [...oldSkills].filter((skill) => !newSkills.has(skill));
    const missingSkillsResolved = [...oldMissing].filter((skill) => !newMissing.has(skill));
    const newMissingSkills = [...newMissing].filter((skill) => !oldMissing.has(skill));
    const priorityKeywordsResolved = [...oldHighKeywords].filter((keyword) => !newHighKeywords.has(keyword));
    const newPriorityKeywords = [...newHighKeywords].filter((keyword) => !oldHighKeywords.has(keyword));
    const atsDelta = newer.atsScore - older.atsScore;
    const matchDelta = Math.round((newer.matchScore - older.matchScore) * 100);
    const sectionDeltas = unique([...oldSections.map((item) => item.key), ...newSections.map((item) => item.key)])
      .map((key) => {
        const oldSection = oldSections.find((item) => item.key === key);
        const newSection = newSections.find((item) => item.key === key);
        const oldScore = oldSection?.score || 0;
        const newScore = newSection?.score || 0;

        return {
          key,
          label: newSection?.label || oldSection?.label || key,
          oldScore,
          newScore,
          delta: newScore - oldScore,
        };
      })
      .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));

    const wins = [];
    const cautions = [];

    if (atsDelta > 0) wins.push(`ATS improved by ${atsDelta} points.`);
    if (matchDelta > 0) wins.push(`Job match improved by ${matchDelta} points.`);
    if (skillsAdded.length) wins.push(`Added ${skillsAdded.length} new skills: ${skillsAdded.join(", ")}.`);
    if (missingSkillsResolved.length) wins.push(`Closed ${missingSkillsResolved.length} previous skill gaps.`);
    if (priorityKeywordsResolved.length) wins.push(`Resolved high-priority keywords: ${priorityKeywordsResolved.join(", ")}.`);

    if (atsDelta < 0) cautions.push(`ATS dropped by ${Math.abs(atsDelta)} points.`);
    if (matchDelta < 0) cautions.push(`Job match dropped by ${Math.abs(matchDelta)} points.`);
    if (skillsRemoved.length) cautions.push(`Removed skills from the newer version: ${skillsRemoved.join(", ")}.`);
    if (newMissingSkills.length) cautions.push(`New skill gaps appeared: ${newMissingSkills.join(", ")}.`);
    if (newPriorityKeywords.length) cautions.push(`New high-priority keywords are still missing: ${newPriorityKeywords.join(", ")}.`);

    res.json({
      older: {
        id: older._id,
        resumeName: older.resumeName,
        atsScore: older.atsScore,
        matchScore: Math.round(older.matchScore * 100),
        createdAt: older.createdAt,
      },
      newer: {
        id: newer._id,
        resumeName: newer.resumeName,
        atsScore: newer.atsScore,
        matchScore: Math.round(newer.matchScore * 100),
        createdAt: newer.createdAt,
      },
      atsDelta,
      matchDelta,
      skillsAdded,
      skillsRemoved,
      missingSkillsResolved,
      newMissingSkills,
      priorityKeywordsResolved,
      newPriorityKeywords,
      sectionDeltas,
      wins,
      cautions,
      summary: atsDelta >= 0
        ? `ATS improved by ${atsDelta} points.`
        : `ATS dropped by ${Math.abs(atsDelta)} points; review removed skills and keywords.`,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
