import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaBars, FaChartLine, FaRobot, FaSignOutAlt, FaTimes } from "react-icons/fa";
import ThemeToggle from "./theme/ThemeToggle";
import { useTheme } from "./theme/useTheme";

const Layout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const items = [
    { label: "Dashboard", path: "/", icon: FaChartLine },
    { label: "AI Coach", path: "/ai", icon: FaRobot },
  ];

  return (
    <div className="app-shell min-h-screen bg-black text-white">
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
            <h2 className="text-2xl font-bold">Analyzer</h2>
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
          {items.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;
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
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
          <button
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-200 transition hover:bg-red-500/20"
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </aside>

      <main className="min-h-screen lg:ml-72">
        <header className="sticky top-0 z-20 border-b border-zinc-800 bg-black/80 px-5 py-4 backdrop-blur lg:hidden">
          <button
            onClick={() => setOpen(true)}
            className="grid h-10 w-10 place-items-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-300"
            aria-label="Open navigation"
          >
            <FaBars />
          </button>
        </header>
        {children}
      </main>
    </div>
  );
};

export default Layout;
