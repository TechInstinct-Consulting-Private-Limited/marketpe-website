 
import {
  ChartCandlestick,
  ChartNoAxesCombined,
  Landmark,
  Bitcoin,
  Wallet,
  Trophy,
  Medal,
  Timer,
  CircleCheck,
  CircleX,
} from "lucide-react";

import { routes } from "@/config/routes";

import type {
  ContestStatus,
  InstrumentType,
  PerformancePeriod,
} from "@/types/dashboard";

export const performancePeriods: PerformancePeriod[] = [
  "7D",
  "30D",
  "90D",
];

export const contestStatuses: ContestStatus[] = [
  "Active",
  "Won",
  "Lost",
];

export const instrumentConfig = {
  nifty: {
    icon: ChartCandlestick,
    color: "#00865D",
    background: "#E0F8EE",
  },
  bank: {
    icon: Landmark,
    color: "#2563EB",
    background: "#E8F0FF",
  },
  crypto: {
    icon: Bitcoin,
    color: "#D97706",
    background: "#FFF3DF",
  },
  sensex: {
    icon: ChartNoAxesCombined,
    color: "#7C3AED",
    background: "#F1E9FF",
  },
} satisfies Record<
  InstrumentType,
  {
    icon: typeof ChartCandlestick;
    color: string;
    background: string;
  }
>;

export const contestStatusConfig = {
  Active: {
    icon: Timer,
    color: "#2563EB",
    background: "#E8F0FF",
    action: "View Contest",
  },
  Won: {
    icon: CircleCheck,
    color: "#00865D",
    background: "#E0F8EE",
    action: "View Result",
  },
  Lost: {
    icon: CircleX,
    color: "#DC2626",
    background: "#FEECEC",
    action: "View Result",
  },
};

export const dashboardQuickActions = [
  {
    id: "wallet",
    title: "Add Funds",
    description: "Manage wallet",
    icon: Wallet,
    href: routes.wallet,
    color: "#00865D",
    background: "#E0F8EE",
  },
  {
    id: "contests",
    title: "Join Contest",
    description: "Explore contests",
    icon: Trophy,
    href: routes.contests,
    color: "#D97706",
    background: "#FFF3DF",
  },
  {
    id: "markets",
    title: "Markets",
    description: "Explore markets",
    icon: ChartCandlestick,
    href: routes.markets,
    color: "#2563EB",
    background: "#E8F0FF",
  },
  {
    id: "rankings",
    title: "Rankings",
    description: "View leaderboard",
    icon: Medal,
    href: routes.leaderboard,
    color: "#7C3AED",
    background: "#F1E9FF",
  },
];
