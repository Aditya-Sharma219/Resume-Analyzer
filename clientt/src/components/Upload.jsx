import { useMemo, useState } from "react";
import API from "./api/axios";
import { FaCloudUploadAlt, FaLock, FaSearch, FaTimes } from "react-icons/fa";

const roles = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Data Analyst",
  "ML Engineer",
  "UI/UX Designer",
  "General",
];

const progressSteps = [
  "Extracting resume text",
  "Matching role keywords",
  "Scoring ATS sections",
  "Generating AI feedback",
];

export default function Upload({ setResult, onAnalyzed }) {
  const [file, setFile] = useState(null);
  const [jd, setJd] = useState("");
  const [targetRole, setTargetRole] = useState("Full Stack Developer");
  const [saveAnalysis, setSaveAnalysis] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [error, setError] = useState("");

  const fileLabel = useMemo(() => {
    if (!file) return "Drop a PDF here or click to browse";
    return `${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`;
  }, [file]);

  const setValidatedFile = (nextFile) => {
    setError("");

    if (!nextFile) return;

    if (nextFile.type !== "application/pdf") {
      setError("Please upload a PDF resume.");
      return;
    }

    if (nextFile.size > 5 * 1024 * 1024) {
      setError("File must be smaller than 5 MB.");
      return;
    }

    setFile(nextFile);
  };

  const handleSubmit = async () => {
    if (!file) {
      setError("Please upload a resume first.");
      return;
    }

    setLoading(true);
    setStepIndex(0);
    setError("");

    const progressTimer = window.setInterval(() => {
      setStepIndex((current) => Math.min(current + 1, progressSteps.length - 1));
    }, 900);

    try {
      const formData = new FormData();
      formData.append("resume", file);
      formData.append("jobDescription", jd);
      formData.append("targetRole", targetRole);
      formData.append("saveAnalysis", String(saveAnalysis));

      const res = await API.post("/resume/analyze", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      localStorage.setItem("analysis", JSON.stringify(res.data));
      setResult(res.data);
      onAnalyzed?.(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Error analyzing resume.");
    } finally {
      window.clearInterval(progressTimer);
      setLoading(false);
      setStepIndex(0);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_240px] gap-4">
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Resume PDF
          </label>

          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              setValidatedFile(event.dataTransfer.files?.[0]);
            }}
            className={`relative min-h-44 rounded-xl border border-dashed p-6 text-center transition ${
              dragging
                ? "border-blue-400 bg-blue-500/10"
                : "border-zinc-700 bg-zinc-950/70 hover:border-blue-500"
            }`}
          >
            <input
              id="fileUpload"
              type="file"
              accept=".pdf"
              onChange={(event) => setValidatedFile(event.target.files?.[0])}
              className="hidden"
            />

            <label htmlFor="fileUpload" className="flex h-full cursor-pointer flex-col items-center justify-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-blue-500/15 text-blue-300">
                <FaCloudUploadAlt size={24} />
              </span>
              <span className="text-sm text-zinc-300">{fileLabel}</span>
              <span className="text-xs text-zinc-500">PDF only, up to 5 MB</span>
            </label>

            {file && (
              <button
                type="button"
                onClick={() => setFile(null)}
                className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-lg bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                aria-label="Remove file"
              >
                <FaTimes size={12} />
              </button>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            Target role
          </label>
          <select
            value={targetRole}
            onChange={(event) => setTargetRole(event.target.value)}
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-sm text-white outline-none transition focus:border-blue-500"
          >
            {roles.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>

          <label className="mt-4 flex items-start gap-3 rounded-xl border border-zinc-800 bg-zinc-950/70 p-3 text-sm text-zinc-300">
            <input
              type="checkbox"
              checked={saveAnalysis}
              onChange={(event) => setSaveAnalysis(event.target.checked)}
              className="mt-1"
            />
            <span>
              Save this analysis to history
              <span className="mt-1 flex items-center gap-1 text-xs text-zinc-500">
                <FaLock size={10} /> Turn off for private one-time review.
              </span>
            </span>
          </label>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-2">
          Job description
        </label>
        <textarea
          rows={6}
          value={jd}
          placeholder="Paste a job description for better match scoring and keyword suggestions."
          onChange={(event) => setJd(event.target.value)}
          className="w-full resize-none rounded-xl border border-zinc-700 bg-zinc-950 p-4 text-sm leading-6 text-white outline-none transition placeholder:text-zinc-600 focus:border-blue-500"
        />
      </div>

      {loading && (
        <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-4">
          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="font-medium text-blue-200">{progressSteps[stepIndex]}</span>
            <span className="text-zinc-400">{Math.round(((stepIndex + 1) / progressSteps.length) * 100)}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-blue-500 transition-all"
              style={{ width: `${((stepIndex + 1) / progressSteps.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
          {error}
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-lg shadow-blue-950/30 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-zinc-700"
      >
        <FaSearch />
        {loading ? "Analyzing resume" : "Analyze resume"}
      </button>
    </div>
  );
}
