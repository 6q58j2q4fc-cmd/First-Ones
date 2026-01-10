// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SymbolWeight, SymbolViewProps } from "expo-symbols";
import { ComponentProps } from "react";
import { OpaqueColorValue, type StyleProp, type TextStyle } from "react-native";

type IconMapping = Record<SymbolViewProps["name"], ComponentProps<typeof MaterialIcons>["name"]>;
type IconSymbolName = keyof typeof MAPPING;

/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  // Tab icons
  "house.fill": "home",
  "heart.fill": "favorite",
  "message.fill": "chat",
  "sparkles": "auto-awesome",
  "wallet.pass.fill": "account-balance-wallet",
  "person.fill": "person",
  // Navigation icons
  "paperplane.fill": "send",
  "chevron.left.forwardslash.chevron.right": "code",
  "chevron.right": "chevron-right",
  "chevron.left": "chevron-left",
  // Action icons
  "xmark": "close",
  "star.fill": "star",
  "checkmark": "check",
  "plus": "add",
  "minus": "remove",
  "ellipsis": "more-horiz",
  "gear": "settings",
  // Dating specific icons
  "flame.fill": "local-fire-department",
  "location.fill": "location-on",
  "calendar": "event",
  "clock.fill": "schedule",
  "creditcard.fill": "credit-card",
  "gift.fill": "card-giftcard",
  "fork.knife": "restaurant",
  "wineglass.fill": "local-bar",
  "cup.and.saucer.fill": "local-cafe",
  "figure.walk": "directions-walk",
  "photo.fill": "photo",
  "camera.fill": "photo-camera",
  "qrcode": "qr-code",
  "info.circle.fill": "info",
  "bell.fill": "notifications",
  "shield.fill": "shield",
  "hand.thumbsup.fill": "thumb-up",
  "hand.thumbsdown.fill": "thumb-down",
  // Additional icons
  "pencil": "edit",
  "trash.fill": "delete",
  "lightbulb.fill": "lightbulb",
  "bolt.fill": "bolt",
  "arrow.up.circle.fill": "arrow-upward",
  "arrow.counterclockwise": "undo",
  "slider.horizontal.3": "tune",
  "eye.fill": "visibility",
  "eye.slash.fill": "visibility-off",
  "checkmark.seal.fill": "verified",
  "exclamationmark.triangle.fill": "warning",
  "lock.fill": "lock",
  "megaphone.fill": "campaign",
  "flag.fill": "flag",
  "questionmark.circle.fill": "help",
} as IconMapping;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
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
