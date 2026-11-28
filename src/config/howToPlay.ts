
import {
  UserRoundPlus,
  ChartCandlestick,
  Target,
  Trophy,
} from "lucide-react";

export const howToPlaySteps = [
  {
    id: 1,
    step: "01",
    title: "Create your account",
    shortDescription: "Start your MarketPe journey",
    label: "GET STARTED",
    description:
      "Create your MarketPe account and set up your profile to begin your market prediction journey.",
    icon: UserRoundPlus,
    color: "#00865D",
    background: "#E0F8EE",
  },
  {
    id: 2,
    step: "02",
    title: "Explore the markets",
    shortDescription: "Discover prediction opportunities",
    label: "DISCOVER MARKETS",
    description:
      "Discover market indices, cryptocurrencies and available prediction contests. Choose the markets that interest you.",
    icon: ChartCandlestick,
    color: "#2563EB",
    background: "#E8F0FF",
  },
  {
    id: 3,
    step: "03",
    title: "Make your prediction",
    shortDescription: "Put your knowledge to the test",
    label: "MAKE A PREDICTION",
    description:
      "Analyze market movements and apply your knowledge to make predictions in available contests.",
    icon: Target,
    color: "#7C3AED",
    background: "#F1E9FF",
  },
  {
    id: 4,
    step: "04",
    title: "Track your performance",
    shortDescription: "Follow your points and rankings",
    label: "TRACK YOUR PROGRESS",
    description:
      "Track your prediction points, explore your performance and discover your position on the MarketPe leaderboard.",
    icon: Trophy,
    color: "#B45309",
    background: "#FFF3DF",
  },
];

export type HowToPlayStep =
  (typeof howToPlaySteps)[number];
