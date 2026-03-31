import { useNavigate } from "react-router-dom";
import { FaRobot } from "react-icons/fa";

const Layout = ({ children }) => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen bg-black text-white">

      {/* 🔵 Sidebar (FIXED) */}
      <div className="w-64 fixed left-0 top-0 h-screen bg-gradient-to-b from-zinc-900 to-black p-6 border-r border-zinc-800">

        <h2 className="text-2xl font-bold mb-10">🚀 Analyzer</h2>

        <ul className="space-y-6 text-lg">
          <li
            onClick={() => navigate("/")}
            className="hover:text-blue-400 cursor-pointer"
          >
            Dashboard
          </li>

          <li
            onClick={() => navigate("/ai")}
            className="hover:text-blue-400 cursor-pointer flex items-center gap-2"
          >
            <FaRobot /> AI Coach
          </li>
        </ul>
      </div>

      {/* 🔷 Content Area */}
      <div className="ml-64 flex-1 p-8">
        {children}
      </div>
    </div>
  );
};

export default Layout;