import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function getStatusColor(status: string) {
  switch (status) {
    case "active":
      return "bg-emerald-500";
    case "idle":
      return "bg-amber-500";
    case "offline":
      return "bg-neutral-500";
    default:
      return "bg-neutral-500";
  }
}

const AVATAR_COLORS = [
  "from-red-600 to-rose-700",
  "from-red-700 to-red-900",
  "from-rose-600 to-pink-700",
  "from-amber-600 to-orange-700",
  "from-red-500 to-orange-600",
  "from-rose-700 to-red-800",
  "from-orange-600 to-red-700",
  "from-pink-600 to-rose-700",
];

export function getAvatarGradient(id: string) {
  const hash = id.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}
