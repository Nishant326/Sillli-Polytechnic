import React, { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext({
  theme: "bw",
  setTheme: () => {},
  toggleTheme: () => {},
});

const STORAGE_KEY = "sp-theme";

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    if (typeof window === "undefined") return "bw";
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "color" ? "color" : "bw";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  const setTheme = (next) => {
    setThemeState(next === "color" ? "color" : "bw");
  };

  const toggleTheme = () => {
    setThemeState((prev) => (prev === "bw" ? "color" : "bw"));
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
