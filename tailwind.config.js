const { themeColors } = require("./theme.config");
const plugin = require("tailwindcss/plugin");

const tailwindColors = Object.fromEntries(
  Object.entries(themeColors).map(([name, swatch]) => [
    name,
    {
      DEFAULT: `var(--color-${name})`,
      light: swatch.light,
      dark: swatch.dark,
    },
  ]),
);

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./app/**/*.{js,ts,tsx}", "./components/**/*.{js,ts,tsx}", "./lib/**/*.{js,ts,tsx}", "./hooks/**/*.{js,ts,tsx}"],

  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        ...tailwindColors,
        // Extra semantic colors for macro tracking
        accent: { DEFAULT: 'var(--color-accent)', light: '#FF6B35', dark: '#FF6B35' },
        protein: { DEFAULT: 'var(--color-protein)', light: '#3B82F6', dark: '#60A5FA' },
        carbs: { DEFAULT: 'var(--color-carbs)', light: '#F59E0B', dark: '#FBBF24' },
        fat: { DEFAULT: 'var(--color-fat)', light: '#EF4444', dark: '#F87171' },
        calories: { DEFAULT: 'var(--color-calories)', light: '#FF6B35', dark: '#FF6B35' },
        surface2: { DEFAULT: 'var(--color-surface2)', light: '#F0F2F5', dark: '#242424' },
      },
    },
  },
  plugins: [
    plugin(({ addVariant }) => {
      addVariant("light", ':root:not([data-theme="dark"]) &');
      addVariant("dark", ':root[data-theme="dark"] &');
    }),
  ],
};
