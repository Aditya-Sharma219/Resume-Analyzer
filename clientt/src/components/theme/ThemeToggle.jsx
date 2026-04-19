import { FaMoon, FaSun } from "react-icons/fa";

const ThemeToggle = ({ theme, onToggle }) => {
  const isLight = theme === "light";

  return (
    <button
      onClick={onToggle}
      className="theme-toggle flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-3 text-left text-sm font-semibold transition"
      aria-label="Switch theme"
      title="Switch theme"
    >
      <div className="flex items-center gap-3">
        <span className="theme-toggle__icon grid h-9 w-9 place-items-center rounded-xl">
          {isLight ? <FaSun /> : <FaMoon />}
        </span>
        <div>
          <p className="theme-toggle__label">{isLight ? "Light theme" : "Dark theme"}</p>
          <p className="theme-toggle__meta text-xs">{isLight ? "Bright workspace" : "Focused workspace"}</p>
        </div>
      </div>

      <span className={`theme-toggle__track ${isLight ? "theme-toggle__track--light" : ""}`}>
        <span className="theme-toggle__thumb" />
      </span>
    </button>
  );
};

export default ThemeToggle;
