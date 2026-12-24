import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const ThemeContext = createContext(null);

const DEFAULT_CUSTOM = {
  background: "#f5f5f5",
  text: "#171717",
  accent: "#2563eb",
};

const readTheme = () => {
  try {
    return localStorage.getItem("threads-theme") || "light";
  } catch {
    return "light";
  }
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(readTheme);

  const [customColors, setCustomColors] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("threads-custom-colors")
      ) || DEFAULT_CUSTOM;
    } catch {
      return DEFAULT_CUSTOM;
    }
  });

  useEffect(() => {
    const root = document.documentElement;

    root.classList.toggle("dark", theme === "dark");

    if (theme === "custom") {
      root.style.setProperty(
        "--app-bg",
        customColors.background
      );

      root.style.setProperty(
        "--app-text",
        customColors.text
      );

      root.style.setProperty(
        "--app-accent",
        customColors.accent
      );
    } else {
      root.style.removeProperty("--app-bg");
      root.style.removeProperty("--app-text");
      root.style.removeProperty("--app-accent");
    }

    localStorage.setItem("threads-theme", theme);

    localStorage.setItem(
      "threads-custom-colors",
      JSON.stringify(customColors)
    );
  }, [theme, customColors]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        customColors,
        setCustomColors,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      "useTheme phải được sử dụng trong ThemeProvider."
    );
  }

  return context;
};