import {
  Cake,
  CakeSlice,
  Camera,
  Car,
  Church,
  Coffee,
  Coins,
  Flame,
  Flower,
  Flower2,
  Footprints,
  Gem,
  Gift,
  Hand,
  Heart,
  Landmark,
  Mic,
  Moon,
  Music,
  PartyPopper,
  Smile,
  Sparkles,
  User,
  UsersRound,
  Utensils,
  Wine,
  type LucideIcon,
} from "lucide-react";
import { createElement } from "react";

import { itemEmoji, type ScheduleItem } from "@/lib/event-extras";

/**
 * Program items keep their emoji as the stored id (saved events, server
 * validation), but every screen draws the matching line icon instead.
 */
const ICONS: Record<string, LucideIcon> = {
  "💍": Gem,
  "👰": UsersRound,
  "🤵": User,
  "💃": Footprints,
  "🕺": Footprints,
  "🥂": Wine,
  "🍽️": Utensils,
  "🎂": Cake,
  "💐": Flower2,
  "💛": Coins,
  "🪔": Flame,
  "🎶": Music,
  "🎤": Mic,
  "📸": Camera,
  "🎁": Gift,
  "🎉": PartyPopper,
  "🎆": Sparkles,
  "☕": Coffee,
  "🍰": CakeSlice,
  "🌙": Moon,
  "⛪": Church,
  "🕌": Landmark,
  "🚗": Car,
  "👋": Hand,
  "❤️": Heart,
  "🥳": Smile,
  "🌹": Flower,
  "✨": Sparkles,
};

export function iconForEmoji(emoji: string): LucideIcon {
  return ICONS[emoji] ?? Sparkles;
}

export function ScheduleIcon({
  item,
  emoji,
  className = "h-4 w-4",
}: {
  item?: Pick<ScheduleItem, "title" | "emoji">;
  emoji?: string;
  className?: string;
}) {
  // createElement: the icon is a static lucide component picked from a table.
  return createElement(iconForEmoji(emoji ?? (item ? itemEmoji(item) : "✨")), { className, strokeWidth: 1.5, "aria-hidden": true });
}
