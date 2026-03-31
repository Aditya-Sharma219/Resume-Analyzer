import ReactMarkdown from "react-markdown";

export default function Result({ data }) {
  if (!data) return null;

  const safeSuggestions =
    typeof data?.suggestions === "string"
      ? data.suggestions
      : "No suggestions available";

  const safeSkills = Array.isArray(data?.skills) ? data.skills : [];

  const atsScore = data?.atsScore || 0;
  const matchScore = data?.matchScore
    ? Math.min(100, data.matchScore * 100)
    : 0;

  return (
    <div className="bg-zinc-900 p-6 rounded-2xl mt-6 shadow-lg border border-zinc-800">

      {/* ATS */}
      <div className="mb-8">
        <h2 className="text-lg text-zinc-400 mb-2">ATS Score</h2>

        <div className="flex items-center gap-4">
          <div className="w-full bg-zinc-800 rounded-full h-3 overflow-hidden">
            <div
              className="h-3 bg-gradient-to-r from-blue-500 to-green-500 transition-all"
              style={{ width: `${atsScore}%` }}
            />
          </div>

          <span className="text-xl font-bold text-green-400">
            {atsScore}%
          </span>
        </div>
      </div>

      {/* MATCH */}
      <div className="mb-8">
        <h2 className="text-lg text-zinc-400 mb-2">Job Match Score</h2>

        <div className="flex items-center gap-4">
          <div className="w-full bg-zinc-800 rounded-full h-3 overflow-hidden">
            <div
              className="h-3 bg-gradient-to-r from-purple-500 to-pink-500 transition-all"
              style={{ width: `${matchScore}%` }}
            />
          </div>

          <span className="text-lg font-semibold text-purple-400">
            {matchScore.toFixed(0)}%
          </span>
        </div>
      </div>

      {/* SKILLS */}
      <div className="mb-8">
        <h2 className="text-lg text-zinc-400 mb-3">Detected Skills</h2>

        <div className="flex flex-wrap gap-2">
          {safeSkills.length > 0 ? (
            safeSkills.map((skill, i) => (
              <span
                key={i}
                className="px-3 py-1 text-sm bg-blue-600/20 text-blue-400 rounded-full border border-blue-500/30"
              >
                {skill}
              </span>
            ))
          ) : (
            <p className="text-zinc-500 text-sm">No skills detected</p>
          )}
        </div>
      </div>

      {/* AI */}
      <div>
        <h2 className="text-lg text-zinc-400 mb-4">
          🤖 AI Suggestions
        </h2>

        <div className="bg-zinc-800 p-5 rounded-xl border border-zinc-700">
          <div className="
            prose prose-invert max-w-none text-sm leading-relaxed
            prose-headings:mt-6 prose-headings:mb-3
            prose-p:my-4
            prose-ul:my-4
            prose-li:my-2
          ">
            <ReactMarkdown>
              {safeSuggestions}
            </ReactMarkdown>
          </div>
        </div>
      </div>

    </div>
  );
}