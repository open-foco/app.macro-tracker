import { Colors, type ColorScheme, type ThemeColorPalette } from "@/constants/theme";
import { useColorScheme } from "./use-color-scheme";

/**
 * Returns the current theme's color palette.
 * MacroTracker defaults to dark mode.
 */
export function useColors(colorSchemeOverride?: ColorScheme): ThemeColorPalette {
  const colorSchema = useColorScheme();
  // Default to dark mode for MacroTracker
  const scheme = (colorSchemeOverride ?? colorSchema ?? "dark") as ColorScheme;
  return Colors[scheme];
}
