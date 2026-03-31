import natural from "natural";
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/* ======================
   EXTRACT TEXT FROM PDF
====================== */
const extractText = async (buffer) => {
  const loadingTask = pdfjsLib.getDocument({
  data: new Uint8Array(buffer),
  useWorkerFetch: false,
  isEvalSupported: false
});
  const pdf = await loadingTask.promise;

  let text = "";

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();

    const strings = content.items.map(item => item.str);
    text += strings.join(" ") + "\n";
  }

  return text;
};
/* ======================
   SKILL DATABASE (UPGRADED)
====================== */
const skillsList = [
  "javascript", "react", "node", "express", "mongodb",
  "python", "java", "c++", "sql", "html", "css",
  "tailwind", "nextjs", "redux",
  "machine learning", "deep learning", "data analysis",
  "pandas", "numpy", "tensorflow",
  "git", "github", "docker", "aws"
];

/* ======================
   EXTRACT SKILLS
====================== */
const extractSkills = (text) => {
  const lower = text.toLowerCase();
  return skillsList.filter(skill => lower.includes(skill));
};

/* ======================
   MISSING SKILLS
====================== */
const getMissingSkills = (resumeText, jobDesc) => {
  if (!jobDesc) return [];

  const jd = jobDesc.toLowerCase();

  return skillsList.filter(
    skill =>
      jd.includes(skill) &&
      !resumeText.toLowerCase().includes(skill)
  );
};

/* ======================
   JOB MATCHING (TF-IDF)
====================== */
const getSimilarity = (resumeText, jobDesc) => {
  if (!jobDesc) return 0;

  const TfIdf = natural.TfIdf;
  const tfidf = new TfIdf();

  tfidf.addDocument(resumeText);
  tfidf.addDocument(jobDesc);

  let score = 0;

  tfidf.tfidfs(jobDesc, (i, measure) => {
    score = measure;
  });

  return score;
};

/* ======================
   ATS SCORE (IMPROVED)
====================== */
const calculateATS = (skills, matchScore, missingSkills) => {
  let score = 0;

  score += skills.length * 4;        // skills weight
  score += matchScore * 60;          // JD match
  score -= missingSkills.length * 2; // penalty

  return Math.max(0, Math.min(100, Math.round(score)));
};

/* ======================
   MAIN RESUME ANALYSIS
====================== */
export const analyzeResume = async (req, res) => {
  try {
    const file = req.file;
    const jobDesc = req.body.jobDescription || "";

    if (!file) {
      return res.status(400).json({ message: "Resume file required" });
    }

    // 1. Extract text
    const text = await extractText(file.buffer);

    // 2. Skills
    const skills = extractSkills(text);

    // 3. Missing skills
    const missingSkills = getMissingSkills(text, jobDesc);

    // 4. Similarity
    const matchScore = getSimilarity(text, jobDesc);

    // 5. ATS
    const atsScore = calculateATS(skills, matchScore, missingSkills);

    /* ======================
       GEMINI ANALYSIS
    ====================== */
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash"
    });

    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `
You are an expert resume reviewer and ATS system.

Analyze the resume and provide:
1. Missing important skills
2. Suggestions to improve resume
3. Better wording improvements
4. Overall feedback
5. Short professional summary

Resume:
${text}

Job Description:
${jobDesc}
`
            }
          ]
        }
      ]
    });

    const aiResponse =
      result.response.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No suggestions generated.";

    /* ======================
       FINAL RESPONSE
    ====================== */
    res.json({
      atsScore,
      skills,
      missingSkills,
      matchScore: Number(matchScore.toFixed(2)),
      suggestions: aiResponse,
      resumeText: text // 🔥 FOR AI CHAT CONTEXT
    });

  } catch (error) {
    console.error("RESUME ANALYSIS ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};


export const askAI = async (req, res) => {
  try {
    const { message, context } = req.body;

    if (!message) {
      return res.status(400).json({ message: "Message required" });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash"
    });

    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `
You are an AI Resume Coach.

Use the given resume to answer questions smartly.

Resume:
${context}

User Question:
${message}
`
            }
          ]
        }
      ]
    });

    const reply =
      result.response.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No response";

    res.json({ reply });

  } catch (error) {
    console.error("AI CHAT ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};