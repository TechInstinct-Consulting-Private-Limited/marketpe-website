import {
  Sunrise,
  Timer,
  Sun,
  Sunset,
  CalendarClock,
  CalendarDays,
  ArrowRight,
  Activity,
  Eye,
  ClipboardList,
  Trophy,
  CircleX,
  FileText,
  Ban,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import type {
  ContestType,
  ContestLifecycleStatus,
  MyContestStatus,
} from "@/types/contest";

interface ContestTypeConfig {
  label: string;
  icon: LucideIcon;
  color: string;
  background: string;
}

interface ContestStatusConfig {
  label: string;
  icon: LucideIcon;
  actionIcon: LucideIcon;
  color: string;
  background: string;
  action: string;
}

export const contestTypeConfig: Record<
  ContestType,
  ContestTypeConfig
> = {
  DAY_OPEN: {
    label: "Day Open",
    icon: Sunrise,
    color: "#D97706",
    background: "#FFF3DF",
  },

  ONE_HOUR: {
    label: "One Hour",
    icon: Timer,
    color: "#2563EB",
    background: "#EFF6FF",
  },

  MIDDAY: {
    label: "Midday",
    icon: Sun,
    color: "#CA8A04",
    background: "#FEF9C3",
  },

  CLOSING: {
    label: "Closing",
    icon: Sunset,
    color: "#7C3AED",
    background: "#F3E8FF",
  },

  NEXT_DAY_CLOSE: {
    label: "Next Day Close",
    icon: CalendarClock,
    color: "#0891B2",
    background: "#ECFEFF",
  },
  CUSTOM: {
    label: "Prediction",
    icon: CalendarDays,
    color: "#475569",
    background: "#F1F5F9",
  },
};

export const contestLifecycleConfig: Record<
  ContestLifecycleStatus,
  ContestStatusConfig
> = {
  DRAFT: {
    label: "Draft",
    icon: FileText,
    actionIcon: Eye,
    color: "#64748B",
    background: "#F1F5F9",
    action: "View Details",
  },

  SOON: {
    label: "Upcoming",
    icon: CalendarDays,
    actionIcon: Eye,
    color: "#B45309",
    background: "#FFF3DF",
    action: "View Contest",
  },

  OPEN: {
    label: "Open",
  icon: ArrowRight,
    actionIcon: ArrowRight,
    color: "#00865D",
    background: "#E0F8EE",
    action: "Join Contest",
  },

  LIVE: {
    label: "Live",
    icon: Activity,
    actionIcon: Activity,
    color: "#DC2626",
    background: "#FEECEC",
    action: "View Live Contest",
  },

  CLOSED: {
    label: "Awaiting Results",
    icon: Timer,
    actionIcon: Eye,
    color: "#64748B",
    background: "#F1F5F9",
    action: "View Details",
  },

  SETTLED: {
    label: "Completed",
    icon: Trophy,
    actionIcon: Trophy,
    color: "#2563EB",
    background: "#EFF6FF",
    action: "View Results",
  },

  CANCELLED: {
    label: "Cancelled",
    icon: Ban,
    actionIcon: Eye,
    color: "#64748B",
    background: "#F1F5F9",
    action: "View Details",
  },
};

export const myContestStatusConfig: Record<
  MyContestStatus,
  ContestStatusConfig
> = {
  Active: {
    label: "Active",
    icon: Activity,
    actionIcon: Eye,
    color: "#2563EB",
    background: "#EFF6FF",
    action: "View Contest",
  },

  Won: {
    label: "Won",
    icon: Trophy,
    actionIcon: ClipboardList,
    color: "#00865D",
    background: "#E0F8EE",
    action: "View Result",
  },

  Lost: {
    label: "Lost",
    icon: CircleX,
    actionIcon: ClipboardList,
    color: "#DC2626",
    background: "#FEECEC",
    action: "View Result",
  },
};

