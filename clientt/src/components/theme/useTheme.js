import { useEffect, useState } from "react";

const readTheme = () => localStorage.getItem("theme") || "dark";

export const applyTheme = (theme) => {
  document.documentElement.classList.toggle("light-theme", theme === "light");
  document.documentElement.classList.toggle("dark-theme", theme !== "light");
  document.documentElement.style.colorScheme = theme;
};

export const useTheme = () => {
  const [theme, setTheme] = useState(readTheme);

  useEffect(() => {
    applyTheme(theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((current) => (current === "light" ? "dark" : "light"));
  };

  return { theme, setTheme, toggleTheme };
};
