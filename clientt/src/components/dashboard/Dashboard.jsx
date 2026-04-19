import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FaBars,
  FaChartLine,
  FaFileAlt,
  FaHistory,
  FaRobot,
  FaSignOutAlt,
  FaTimes,
  FaTrophy,
} from "react-icons/fa";
import API from "../api/axios";
import Upload from "../Upload";
import Result from "../Result";
import ThemeToggle from "../theme/ThemeToggle";
import { useTheme } from "../theme/useTheme";

const emptyStats = {
  total: 0,
  avgATS: 0,
  bestATS: 0,
  avgMatch: 0,
  skillsTracked: 0,
};

const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
};

const deltaTone = (value) => {
  if (value > 0) return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
  if (value < 0) return "border-red-500/30 bg-red-500/10 text-red-300";
  return "border-zinc-700 bg-zinc-800 text-zinc-300";
};

function CompareList({ title, items, tone }) {
  return (
    <div className={`rounded-xl border p-3 ${tone}`}>
      <p className="text-xs font-semibold uppercase">{title}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {items?.length ? (
          items.map((item) => (
            <span key={item} className="rounded-full bg-white/10 px-2.5 py-1 text-xs">
              {item}
            </span>
          ))
        ) : (
          <span className="text-xs opacity-80">None</span>
        )}
      </div>
    </div>
  );
}

function ScoreCompareCard({ label, item }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
      <p className="text-xs uppercase text-zinc-500">{label}</p>
      <h3 className="mt-1 line-clamp-1 font-semibold text-white">{item.resumeName}</h3>
      <p className="mt-1 text-xs text-zinc-500">{new Date(item.createdAt).toLocaleDateString()}</p>
      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div>
          <p className="text-zinc-500">ATS</p>
          <p className="text-xl font-bold text-white">{item.atsScore}%</p>
        </div>
        <div>
          <p className="text-zinc-500">Match</p>
          <p className="text-xl font-bold text-white">{item.matchScore}%</p>
        </div>
      </div>
    </div>
  );
}

function ComparisonPanel({ comparison, selectedCount, onCompare, onClear }) {
  return (
    <div className="comparison-panel mb-4 rounded-xl border border-zinc-800 bg-zinc-950 p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase text-blue-300">Compare reports</p>
          <p className="mt-1 text-xs text-zinc-500">
            {selectedCount}/2 selected. Pick two versions to see progress and regressions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {selectedCount > 0 && (
            <button onClick={onClear} className="rounded-lg border border-zinc-700 px-3 py-2 text-xs text-zinc-300 hover:text-white">
              Clear
            </button>
          )}
          <button
            onClick={onCompare}
            disabled={selectedCount !== 2}
            className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-zinc-700"
          >
            Compare
          </button>
        </div>
      </div>

      {comparison && (
        <div className="mt-4 space-y-4 text-sm">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
            <p className="text-sm font-semibold text-white">{comparison.summary}</p>
            <p className="mt-2 text-xs text-zinc-500">
              Older: {comparison.older.resumeName} to newer: {comparison.newer.resumeName}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <ScoreCompareCard label="Older version" item={comparison.older} />
            <ScoreCompareCard label="Newer version" item={comparison.newer} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className={`rounded-xl border p-4 ${deltaTone(comparison.atsDelta)}`}>
              <p className="text-xs uppercase opacity-80">ATS change</p>
              <p className="mt-1 text-2xl font-bold">
                {comparison.atsDelta >= 0 ? "+" : ""}
                {comparison.atsDelta}
              </p>
            </div>
            <div className={`rounded-xl border p-4 ${deltaTone(comparison.matchDelta)}`}>
              <p className="text-xs uppercase opacity-80">Match change</p>
              <p className="mt-1 text-2xl font-bold">
                {comparison.matchDelta >= 0 ? "+" : ""}
                {comparison.matchDelta}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <CompareList title="Skills added" items={comparison.skillsAdded} tone="border-emerald-500/30 bg-emerald-500/10 text-emerald-200" />
            <CompareList title="Gaps resolved" items={comparison.missingSkillsResolved} tone="border-blue-500/30 bg-blue-500/10 text-blue-200" />
            <CompareList title="Skills removed" items={comparison.skillsRemoved} tone="border-amber-500/30 bg-amber-500/10 text-amber-200" />
            <CompareList title="New gaps" items={comparison.newMissingSkills} tone="border-red-500/30 bg-red-500/10 text-red-200" />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <CompareList
              title="Priority keywords resolved"
              items={comparison.priorityKeywordsResolved}
              tone="border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
            />
            <CompareList
              title="New priority keywords"
              items={comparison.newPriorityKeywords}
              tone="border-red-500/30 bg-red-500/10 text-red-200"
            />
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
            <div className="mb-3 flex items-center justify-between gap-4">
              <h3 className="font-semibold text-white">Section changes</h3>
              <span className="text-xs text-zinc-500">What moved the score most</span>
            </div>
            <div className="space-y-3">
              {comparison.sectionDeltas?.length ? (
                comparison.sectionDeltas.map((item) => (
                  <div key={item.key} className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-medium text-white">{item.label}</p>
                        <p className="mt-1 text-xs text-zinc-500">
                          {item.oldScore}% to {item.newScore}%
                        </p>
                      </div>
                      <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${deltaTone(item.delta)}`}>
                        {item.delta >= 0 ? "+" : ""}
                        {item.delta}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-zinc-500">No section-level comparison data yet.</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-200">
              <p className="text-xs font-semibold uppercase">Wins</p>
              <div className="mt-2 space-y-2 text-sm">
                {comparison.wins?.length ? (
                  comparison.wins.map((item) => <p key={item}>{item}</p>)
                ) : (
                  <p>No major positive shifts yet.</p>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-amber-200">
              <p className="text-xs font-semibold uppercase">Watchouts</p>
              <div className="mt-2 space-y-2 text-sm">
                {comparison.cautions?.length ? (
                  comparison.cautions.map((item) => <p key={item}>{item}</p>)
                ) : (
                  <p>No major regressions detected.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Sidebar({ open, setOpen, activePath, onLogout, theme, onThemeToggle }) {
  const navigate = useNavigate();

  const nav = [
    { label: "Dashboard", path: "/", icon: FaChartLine },
    { label: "AI Coach", path: "/ai", icon: FaRobot },
  ];

  return (
    <>
      <div
        className={`fixed inset-0 z-30 bg-black/70 transition lg:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={() => setOpen(false)}
      />

      <aside
        className={`fixed left-0 top-0 z-40 h-screen w-72 border-r border-zinc-800 bg-zinc-950 p-5 transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-10 flex items-center justify-between">
          <button onClick={() => navigate("/")} className="text-left">
            <p className="text-xs uppercase text-blue-300">AI Resume</p>
            <h2 className="text-2xl font-bold text-white">Analyzer</h2>
          </button>
          <button
            onClick={() => setOpen(false)}
            className="grid h-9 w-9 place-items-center rounded-lg bg-zinc-900 text-zinc-300 lg:hidden"
            aria-label="Close navigation"
          >
            <FaTimes />
          </button>
        </div>

        <nav className="space-y-2">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = activePath === item.path;

            return (
              <button
                key={item.path}
                onClick={() => {
                  navigate(item.path);
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                  active ? "bg-blue-600 text-white" : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
                }`}
              >
                <Icon /> {item.label}
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-5 left-5 right-5 space-y-3">
          <ThemeToggle theme={theme} onToggle={onThemeToggle} />
          <button
            onClick={onLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-200 transition hover:bg-red-500/20"
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </aside>
    </>
  );
}

function StatCard({ label, value, detail, icon, tone }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl shadow-black/10">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-zinc-500">{label}</p>
          <h3 className="mt-2 text-3xl font-bold text-white">{value}</h3>
        </div>
        <span className={`grid h-11 w-11 place-items-center rounded-xl ${tone}`}>
          {icon}
        </span>
      </div>
      <p className="mt-4 text-xs text-zinc-500">{detail}</p>
    </div>
  );
}

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [result, setResult] = useState(null);
  const [stats, setStats] = useState(emptyStats);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [selectedCompare, setSelectedCompare] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [error, setError] = useState("");

  const refreshDashboard = async () => {
    setError("");
    try {
      const [statsRes, historyRes] = await Promise.all([
        API.get("/resume/stats"),
        API.get("/resume/history"),
      ]);
      setStats(statsRes.data || emptyStats);
      setHistory(historyRes.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load dashboard data.");
    }
  };

  useEffect(() => {
    setUser(readUser());
    refreshDashboard();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const openHistoryItem = async (id) => {
    setLoadingHistory(true);
    try {
      const res = await API.get(`/resume/history/${id}`);
      setResult(res.data);
      localStorage.setItem("analysis", JSON.stringify(res.data));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err.response?.data?.message || "Could not open this analysis.");
    } finally {
      setLoadingHistory(false);
    }
  };

  const deleteHistoryItem = async (id) => {
    try {
      await API.delete(`/resume/history/${id}`);
      if ((result?.id || result?._id) === id) setResult(null);
      refreshDashboard();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete this analysis.");
    }
  };

  const toggleCompare = (id) => {
    setComparison(null);
    setSelectedCompare((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      return [...current, id].slice(-2);
    });
  };

  const compareSelected = async () => {
    if (selectedCompare.length !== 2) return;

    try {
      const res = await API.post("/resume/compare", {
        firstId: selectedCompare[0],
        secondId: selectedCompare[1],
      });
      setComparison(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not compare these reports.");
    }
  };

  return (
    <div className="app-shell min-h-screen bg-black text-white">
      <Sidebar
        open={sidebarOpen}
        setOpen={setSidebarOpen}
        activePath={location.pathname}
        onLogout={handleLogout}
        theme={theme}
        onThemeToggle={toggleTheme}
      />

      <main className="min-h-screen lg:ml-72">
        <header className="sticky top-0 z-20 border-b border-zinc-800 bg-black/80 px-5 py-4 backdrop-blur lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="grid h-10 w-10 place-items-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-300 lg:hidden"
                aria-label="Open navigation"
              >
                <FaBars />
              </button>
              <div>
                <h1 className="text-xl font-bold lg:text-3xl">Resume Analyzer Dashboard</h1>
                <p className="mt-1 text-sm text-zinc-500">Welcome back, {user?.name || "there"}.</p>
              </div>
            </div>
            <button
              onClick={() => navigate("/ai")}
              className="hidden items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 sm:flex"
            >
              <FaRobot /> Open AI Coach
            </button>
          </div>
        </header>

        <div className="space-y-8 px-5 py-6 lg:px-8">
          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
              {error}
            </div>
          )}

          <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Resumes analyzed"
              value={stats.total}
              detail="Saved analysis reports in your account."
              icon={<FaFileAlt />}
              tone="bg-blue-500/15 text-blue-300"
            />
            <StatCard
              label="Average ATS"
              value={`${stats.avgATS}%`}
              detail="Average score across saved reports."
              icon={<FaChartLine />}
              tone="bg-emerald-500/15 text-emerald-300"
            />
            <StatCard
              label="Best ATS"
              value={`${stats.bestATS}%`}
              detail="Highest score you have reached so far."
              icon={<FaTrophy />}
              tone="bg-amber-500/15 text-amber-300"
            />
            <StatCard
              label="Skills tracked"
              value={stats.skillsTracked}
              detail="Unique skills detected in saved resumes."
              icon={<FaHistory />}
              tone="bg-purple-500/15 text-purple-300"
            />
          </section>

          <section className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.4fr)_420px]">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 shadow-2xl shadow-black/20">
              <div className="mb-5">
                <p className="text-sm uppercase text-blue-300">Analyze</p>
                <h2 className="mt-1 text-2xl font-bold">Upload a resume</h2>
              </div>
              <Upload
                setResult={setResult}
                onAnalyzed={() => {
                  refreshDashboard();
                }}
              />
            </div>

            <aside className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 shadow-2xl shadow-black/20">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-sm uppercase text-blue-300">History</p>
                  <h2 className="mt-1 text-xl font-bold">Previous reports</h2>
                </div>
                {loadingHistory && <span className="text-xs text-zinc-500">Opening...</span>}
              </div>

              <ComparisonPanel
                comparison={comparison}
                selectedCount={selectedCompare.length}
                onCompare={compareSelected}
                onClear={() => {
                  setSelectedCompare([]);
                  setComparison(null);
                }}
              />

              <div className="max-h-[520px] space-y-3 overflow-y-auto pr-1">
                {history.length ? (
                  history.map((item) => (
                    <div
                      key={item._id}
                      className={`rounded-xl border p-4 transition ${
                        selectedCompare.includes(item._id)
                          ? "border-blue-500/40 bg-blue-500/10"
                          : "border-zinc-800 bg-zinc-950"
                      }`}
                    >
                      <button onClick={() => openHistoryItem(item._id)} className="block w-full text-left">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="line-clamp-1 font-semibold text-white">{item.resumeName}</h3>
                            <p className="mt-1 text-xs text-zinc-500">
                              {item.targetRole || "General"} - {new Date(item.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <span className="rounded-full bg-emerald-500/10 px-2 py-1 text-xs font-semibold text-emerald-300">
                            {item.atsScore}%
                          </span>
                        </div>
                      </button>
                      <div className="mt-3 flex items-center justify-between text-xs text-zinc-500">
                        <label className="flex items-center gap-2 rounded-full border border-zinc-700 px-2 py-1">
                          <input
                            type="checkbox"
                            checked={selectedCompare.includes(item._id)}
                            onChange={() => toggleCompare(item._id)}
                          />
                          Compare
                        </label>
                        <span>{Math.round((item.matchScore || 0) * 100)}% match</span>
                        <button onClick={() => deleteHistoryItem(item._id)} className="text-red-300 hover:text-red-200">
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-xl border border-dashed border-zinc-800 p-6 text-center text-sm text-zinc-500">
                    Saved reports will appear here after your first analysis.
                  </div>
                )}
              </div>
            </aside>
          </section>

          {result && <Result data={result} />}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
