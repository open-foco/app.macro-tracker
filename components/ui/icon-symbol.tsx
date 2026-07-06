// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SymbolWeight, SymbolViewProps } from "expo-symbols";
import { ComponentProps } from "react";
import { OpaqueColorValue, type StyleProp, type TextStyle } from "react-native";

type IconMapping = Record<SymbolViewProps["name"], ComponentProps<typeof MaterialIcons>["name"]>;
type IconSymbolName = keyof typeof MAPPING;

/**
 * Add your SF Symbols to Material Icons mappings here.
 */
const MAPPING = {
  // Navigation
  "house.fill": "home",
  "fork.knife": "restaurant",
  "calendar": "calendar-today",
  "ellipsis": "more-horiz",
  "chart.bar.fill": "bar-chart",
  // Actions
  "plus": "add",
  "plus.circle.fill": "add-circle",
  "minus.circle.fill": "remove-circle",
  "trash": "delete",
  "trash.fill": "delete",
  "pencil": "edit",
  "checkmark": "check",
  "checkmark.circle.fill": "check-circle",
  "xmark": "close",
  "xmark.circle.fill": "cancel",
  "chevron.right": "chevron-right",
  "chevron.left": "chevron-left",
  "chevron.down": "expand-more",
  "chevron.up": "expand-less",
  "arrow.left": "arrow-back",
  "arrow.right": "arrow-forward",
  // Content
  "magnifyingglass": "search",
  "star.fill": "star",
  "star": "star-border",
  "heart.fill": "favorite",
  "heart": "favorite-border",
  "bookmark.fill": "bookmark",
  "bookmark": "bookmark-border",
  "clock": "access-time",
  "clock.fill": "access-time-filled",
  "flame.fill": "local-fire-department",
  "bolt.fill": "bolt",
  "mic.fill": "mic",
  "mic.slash.fill": "mic-off",
  "leaf.fill": "eco",
  "drop.fill": "water-drop",
  "doc.text": "description",
  "list.bullet": "list",
  "square.and.pencil": "edit-note",
  "arrow.clockwise": "refresh",
  "doc.on.doc": "content-copy",
  "info.circle": "info",
  "gear": "settings",
  "person.fill": "person",
  "paperplane.fill": "send",
  "chevron.left.forwardslash.chevron.right": "code",
  "target": "gps-fixed",
  "chart.pie.fill": "pie-chart",
  "tray.fill": "inbox",
  "square.grid.2x2.fill": "grid-view",
} as IconMapping;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}
