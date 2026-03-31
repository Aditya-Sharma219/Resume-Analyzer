import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  FaFileAlt,
  FaChartLine,
  FaBrain,
  FaUpload,
  FaRobot,
} from "react-icons/fa";
import Upload from "../Upload";
import Result from "../Result";

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    setUser(storedUser);
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="flex h-screen overflow-hidden bg-black text-white">

      {/* 🔵 FIXED SIDEBAR */}
      <div className="w-64 fixed left-0 top-0 h-screen bg-gradient-to-b from-zinc-900 to-black p-6 border-r border-zinc-800">

        <h2 className="text-2xl font-bold mb-10 flex items-center gap-2">
          🚀 Analyzer
        </h2>

        <ul className="space-y-6 text-lg">

          <li
            onClick={() => navigate("/")}
            className={`cursor-pointer transition ${
              location.pathname === "/" ? "text-blue-400" : "hover:text-blue-400"
            }`}
          >
            Dashboard
          </li>

          <li
            onClick={() => navigate("/ai")}
            className={`cursor-pointer flex items-center gap-2 transition ${
              location.pathname === "/ai"
                ? "text-blue-400"
                : "hover:text-blue-400"
            }`}
          >
            <FaRobot /> AI Coach
          </li>

        </ul>
      </div>

      {/* 🔷 MAIN CONTENT */}
      <div className="ml-64 flex-1 p-8 h-screen overflow-y-auto">

        {/* HEADER */}
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Resume Analyzer Dashboard
            </h1>
            <p className="text-zinc-400 mt-1">
              Welcome back, {user?.name} 👋
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="bg-red-500 px-5 py-2 rounded-lg hover:bg-red-600 transition shadow-md"
          >
            Logout
          </button>
        </div>

        {/* 🔥 STATS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">

          <div className="bg-zinc-900 p-6 rounded-2xl shadow-lg border border-zinc-800 hover:scale-[1.03] transition">
            <p className="text-zinc-400">Resumes Analyzed</p>
            <h2 className="text-3xl font-bold text-blue-500 mt-2">12</h2>
            <FaFileAlt className="mt-4 text-blue-500" size={28} />
          </div>

          <div className="bg-zinc-900 p-6 rounded-2xl shadow-lg border border-zinc-800 hover:scale-[1.03] transition">
            <p className="text-zinc-400">Avg ATS Score</p>
            <h2 className="text-3xl font-bold text-green-500 mt-2">78%</h2>
            <FaChartLine className="mt-4 text-green-500" size={28} />
          </div>

          <div className="bg-zinc-900 p-6 rounded-2xl shadow-lg border border-zinc-800 hover:scale-[1.03] transition">
            <p className="text-zinc-400">AI Suggestions Used</p>
            <h2 className="text-3xl font-bold text-purple-500 mt-2">24</h2>
            <FaBrain className="mt-4 text-purple-500" size={28} />
          </div>

        </div>

        {/* 🔥 UPLOAD */}
        <div className="bg-zinc-900 p-6 rounded-2xl mb-6 shadow-lg border border-zinc-800">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <FaUpload /> Upload Resume
          </h2>

          <Upload setResult={setResult} />
        </div>

        {/* 🔥 RESULT */}
        {result && (
          <div className="animate-fadeIn">

            <Result data={result} />

            {/* CTA */}
            <button
              onClick={() => navigate("/ai", { state: result })}
              className="mt-6 w-full bg-purple-600 hover:bg-purple-700 py-3 rounded-xl font-semibold transition shadow-md"
            >
              🤖 Ask AI About Your Resume
            </button>

          </div>
        )}

      </div>
    </div>
  );
};

export default Dashboard;