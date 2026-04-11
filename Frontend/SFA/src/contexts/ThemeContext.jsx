import React, { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [themeColor, setThemeColor] = useState(() => {
    return localStorage.getItem("sfa-theme-color") || "indigo";
  });

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("sfa-dark-mode") === "true";
  });

  const themes = {
    indigo: {
      primary: "oklch(0.585 0.233 277.117)", // Indigo 600
      primaryLight: "oklch(0.957 0.045 277.117)", // 50
      primaryDark: "oklch(0.385 0.233 277.117)", // 800
      hue: "277.117"
    },
    blue: {
      primary: "oklch(0.546 0.245 262.881)", // Blue 600
      primaryLight: "oklch(0.946 0.045 262.881)", // 50
      primaryDark: "oklch(0.346 0.245 262.881)", // 800
      hue: "262.881"
    },
    rose: {
      primary: "oklch(0.601 0.232 16.324)", // Rose 600
      primaryLight: "oklch(0.961 0.042 16.324)", // 50
      primaryDark: "oklch(0.401 0.232 16.324)", // 800
      hue: "16.324"
    },
    emerald: {
      primary: "oklch(0.627 0.194 149.214)", // Emerald 600
      primaryLight: "oklch(0.967 0.044 149.214)", // 50
      primaryDark: "oklch(0.427 0.194 149.214)", // 800
      hue: "149.214"
    },
    amber: {
      primary: "oklch(0.769 0.188 70.08)", // Amber 600
      primaryLight: "oklch(0.979 0.038 70.08)", // 50
      primaryDark: "oklch(0.569 0.188 70.08)", // 800
      hue: "70.08"
    },
    slate: {
      primary: "oklch(0.398 0.07 227.392)", // Slate 600
      primaryLight: "oklch(0.948 0.02 227.392)", // 50
      primaryDark: "oklch(0.198 0.07 227.392)", // 800
      hue: "227.392"
    }
  };

  useEffect(() => {
    const root = window.document.documentElement;
    const theme = themes[themeColor] || themes.indigo;
    
    // Apply Primary Color Scale
    root.style.setProperty("--primary", theme.primary);
    root.style.setProperty("--primary-50", theme.primaryLight);
    root.style.setProperty("--primary-100", `oklch(0.92 0.08 ${theme.hue})`);
    root.style.setProperty("--primary-200", `oklch(0.85 0.15 ${theme.hue})`);
    root.style.setProperty("--primary-300", `oklch(0.75 0.25 ${theme.hue})`);
    root.style.setProperty("--primary-700", `oklch(0.48 0.23 ${theme.hue})`);
    root.style.setProperty("--primary-800", theme.primaryDark);
    root.style.setProperty("--primary-900", `oklch(0.28 0.23 ${theme.hue})`);
    
    root.style.setProperty("--sidebar-primary", theme.primary);
    
    localStorage.setItem("sfa-theme-color", themeColor);
  }, [themeColor]);

  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("sfa-dark-mode", darkMode);
  }, [darkMode]);

  return (
    <ThemeContext.Provider value={{ themeColor, setThemeColor, darkMode, setDarkMode, themes }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
};
