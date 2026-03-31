export default function Result({ data }) {
  if (!data) return null;

  return (
    <div className="bg-zinc-900 p-6 rounded-2xl mt-6 shadow-lg border border-zinc-800">

      {/* 🔥 ATS SCORE */}
      <div className="mb-6">
        <h2 className="text-lg text-zinc-400 mb-2">ATS Score</h2>

        <div className="flex items-center gap-4">
          <div className="w-full bg-zinc-800 rounded-full h-3">
            <div
              className="h-3 rounded-full bg-gradient-to-r from-blue-500 to-green-500 transition-all duration-500"
              style={{ width: `${data.atsScore}%` }}
            />
          </div>

          <span className="text-xl font-bold text-green-400">
            {data.atsScore}%
          </span>
        </div>
      </div>

      {/* 🔥 MATCH SCORE */}
      <div className="mb-6">
        <h2 className="text-lg text-zinc-400 mb-2">Job Match Score</h2>

        <div className="flex items-center gap-4">
          <div className="w-full bg-zinc-800 rounded-full h-3">
            <div
              className="h-3 rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
              style={{ width: `${Math.min(100, data.matchScore * 100)}%` }}
            />
          </div>

          <span className="text-lg font-semibold text-purple-400">
            {(data.matchScore * 100).toFixed(0)}%
          </span>
        </div>
      </div>

      {/* 🔥 SKILLS */}
      <div className="mb-6">
        <h2 className="text-lg text-zinc-400 mb-3">Detected Skills</h2>

        <div className="flex flex-wrap gap-2">
          {data.skills.map((skill, i) => (
            <span
              key={i}
              className="px-3 py-1 text-sm bg-blue-600/20 text-blue-400 rounded-full border border-blue-500/30"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* 🔥 AI SUGGESTIONS */}
      <div>
        <h2 className="text-lg text-zinc-400 mb-3">
          🤖 AI Suggestions
        </h2>

        <div className="bg-zinc-800 p-4 rounded-xl text-sm leading-relaxed whitespace-pre-wrap border border-zinc-700">
          {data.suggestions}
        </div>
      </div>

    </div>
  );
}