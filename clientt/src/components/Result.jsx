import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import API from "./api/axios";
import { downloadPdfReport } from "../utils/pdfReport";
import {
  FaChartPie,
  FaCopy,
  FaDownload,
  FaEnvelope,
  FaMagic,
  FaQuestionCircle,
} from "react-icons/fa";

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "ats", label: "ATS" },
  { id: "suggestions", label: "Suggestions" },
  { id: "tools", label: "Rewrite Tools" },
  { id: "report", label: "Report" },
];

const actions = [
  { type: "summary", label: "Rewrite summary", icon: FaMagic },
  { type: "bullets", label: "Improve bullets", icon: FaChartPie },
  { type: "ats", label: "Make ATS friendly", icon: FaMagic },
  { type: "linkedin", label: "LinkedIn profile", icon: FaMagic },
  { type: "cover", label: "Cover letter", icon: FaEnvelope },
  { type: "interview", label: "Interview questions", icon: FaQuestionCircle },
];

const scoreTone = (score) => {
  if (score >= 75) return "text-emerald-300 border-emerald-500/40 bg-emerald-500/10";
  if (score >= 50) return "text-amber-300 border-amber-500/40 bg-amber-500/10";
  return "text-red-300 border-red-500/40 bg-red-500/10";
};

function ScoreRing({ label, value }) {
  const score = Math.max(0, Math.min(100, Math.round(value || 0)));
  const tone = score >= 75 ? "#34d399" : score >= 50 ? "#fbbf24" : "#f87171";

  return (
    <div className={`rounded-xl border p-5 ${scoreTone(score)}`}>
      <div className="flex items-center gap-4">
        <div
          className="grid h-24 w-24 shrink-0 place-items-center rounded-full"
          style={{
            background: `conic-gradient(${tone} ${score * 3.6}deg, rgba(63,63,70,.9) 0deg)`,
          }}
        >
          <div className="grid h-20 w-20 place-items-center rounded-full bg-zinc-950 text-2xl font-bold">
            {score}%
          </div>
        </div>
        <div>
          <p className="text-sm text-zinc-400">{label}</p>
          <p className="mt-1 text-sm text-zinc-300">
            {score >= 75 ? "Strong" : score >= 50 ? "Needs tuning" : "Needs attention"}
          </p>
        </div>
      </div>
    </div>
  );
}

function KeywordGroup({ title, items, tone }) {
  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold text-zinc-300">{title}</h3>
      <div className="flex flex-wrap gap-2">
        {items?.length ? (
          items.map((item) => (
            <span key={item} className={`rounded-full border px-3 py-1 text-xs ${tone}`}>
              {item}
            </span>
          ))
        ) : (
          <span className="text-sm text-zinc-500">Nothing critical here.</span>
        )}
      </div>
    </div>
  );
}

export default function Result({ data }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [actionOutput, setActionOutput] = useState("");
  const [actionLoading, setActionLoading] = useState("");
  const [copied, setCopied] = useState(false);

  const resultId = data?.id || data?._id;
  const matchScore = data?.matchScore ? Math.round(data.matchScore * 100) : 0;
  const suggestions = typeof data?.suggestions === "string" ? data.suggestions : "No suggestions available.";
  const skills = Array.isArray(data?.skills) ? data.skills : [];
  const missing = data?.missingKeywords || { high: [], medium: [], nice: [] };
  const breakdown = data?.atsBreakdown?.sections || [];

  const summaryRows = useMemo(
    () => [
      ["Resume", data?.resumeName || "Uploaded resume"],
      ["Target role", data?.targetRole || "General"],
      ["Skills detected", skills.length],
      ["Missing skills", data?.missingSkills?.length || 0],
    ],
    [data, skills.length]
  );

  if (!data) return null;

  const runAction = async (type) => {
    setActionLoading(type);
    setActionOutput("");

    try {
      const res = await API.post("/resume/rewrite", {
        analysisId: resultId,
        type,
        context: data.resumeText,
        targetRole: data.targetRole,
      });
      setActionOutput(res.data.reply);
    } catch (err) {
      setActionOutput(err.response?.data?.message || "Could not generate this right now.");
    } finally {
      setActionLoading("");
    }
  };

  return (
    <section className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 shadow-2xl shadow-black/20">
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm uppercase text-blue-300">Analysis result</p>
          <h2 className="mt-1 text-2xl font-bold text-white">{data.resumeName || "Resume analysis"}</h2>
        </div>
        <button
          onClick={() => downloadPdfReport(data)}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2 text-sm text-zinc-200 transition hover:border-blue-500 hover:text-white"
        >
          <FaDownload /> Download PDF report
        </button>
      </div>

      <div className="mb-6 flex gap-2 overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950 p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition ${
              activeTab === tab.id ? "bg-blue-600 text-white" : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <ScoreRing label="ATS score" value={data.atsScore} />
            <ScoreRing label="Job match score" value={matchScore} />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1.3fr]">
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
              <h3 className="mb-4 font-semibold text-white">Snapshot</h3>
              <div className="space-y-3">
                {summaryRows.map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between gap-4 text-sm">
                    <span className="text-zinc-500">{label}</span>
                    <span className="text-right font-medium text-zinc-200">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
              <h3 className="mb-4 font-semibold text-white">Detected skills</h3>
              <div className="flex flex-wrap gap-2">
                {skills.length ? (
                  skills.map((skill) => (
                    <span key={skill} className="rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs text-blue-200">
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-sm text-zinc-500">No skills detected.</p>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <KeywordGroup title="High priority" items={missing.high} tone="border-red-500/30 bg-red-500/10 text-red-200" />
            <KeywordGroup title="Medium priority" items={missing.medium} tone="border-amber-500/30 bg-amber-500/10 text-amber-200" />
            <KeywordGroup title="Nice to have" items={missing.nice} tone="border-zinc-700 bg-zinc-800 text-zinc-300" />
          </div>
        </div>
      )}

      {activeTab === "ats" && (
        <div className="space-y-4">
          {breakdown.map((item) => (
            <div key={item.key} className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
              <div className="mb-3 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-white">{item.label}</h3>
                  <p className="mt-1 text-sm text-zinc-500">{item.note}</p>
                </div>
                <span className={`rounded-full border px-3 py-1 text-sm font-semibold ${scoreTone(item.score)}`}>
                  {item.score}%
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
                <div className="h-full rounded-full bg-blue-500" style={{ width: `${item.score}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === "suggestions" && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
          <div className="prose prose-invert max-w-none text-sm leading-7 prose-headings:mt-6 prose-headings:mb-3 prose-p:my-4 prose-ul:my-4 prose-li:my-2">
            <ReactMarkdown>{suggestions}</ReactMarkdown>
          </div>
        </div>
      )}

      {activeTab === "tools" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-6">
            {actions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.type}
                  onClick={() => runAction(action.type)}
                  disabled={Boolean(actionLoading)}
                  className="flex min-h-24 flex-col items-start justify-between rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-left text-sm text-zinc-200 transition hover:border-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Icon className="text-blue-300" />
                  <span>{actionLoading === action.type ? "Generating..." : action.label}</span>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold text-white">Generated output</h3>
              {actionOutput && (
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(actionOutput);
                    setCopied(true);
                    window.setTimeout(() => setCopied(false), 1800);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-xs text-zinc-300 hover:text-white"
                >
                  <FaCopy /> {copied ? "Copied" : "Copy"}
                </button>
              )}
            </div>
            {actionOutput ? (
              <div className="prose prose-invert max-w-none text-sm leading-7">
                <ReactMarkdown>{actionOutput}</ReactMarkdown>
              </div>
            ) : (
              <p className="text-sm text-zinc-500">Choose a rewrite tool to generate polished resume content.</p>
            )}
          </div>
        </div>
      )}

      {activeTab === "report" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1fr]">
          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
            <h3 className="mb-4 font-semibold text-white">Skill roadmap</h3>
            <div className="space-y-3">
              {data.roadmap?.length ? (
                data.roadmap.map((item, index) => (
                  <div key={item} className="flex gap-3 rounded-lg bg-zinc-900 p-3 text-sm text-zinc-300">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue-500/15 text-xs text-blue-200">
                      {index + 1}
                    </span>
                    <span>{item}</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-zinc-500">No roadmap items needed yet.</p>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
            <h3 className="mb-4 font-semibold text-white">Report summary</h3>
            <div className="space-y-3 text-sm">
              <p className="text-zinc-400">
                This report includes ATS scoring, keyword priority, detected skills, AI feedback, and a practical roadmap.
              </p>
              <button
                onClick={() => downloadPdfReport(data)}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-500"
              >
                <FaDownload /> Download PDF report
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
