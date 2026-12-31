import React, { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext({
  theme: "color",
  setTheme: () => {},
  toggleTheme: () => {},
});

const STORAGE_KEY = "sp-portal-theme";

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    if (typeof window === "undefined") return "color";
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "bw" ? "bw" : "color";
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
