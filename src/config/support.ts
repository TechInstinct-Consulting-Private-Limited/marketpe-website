
import {
  CirclePlay,
  Trophy,
  ShieldCheck,
  Wallet,
  Headset,
} from "lucide-react";

export const supportTopics = [
  {
    id: "getting-started",
    title: "Getting Started",
    subtitle: "Learn how MarketPe works",
    icon: CirclePlay,
    color: "#00865D",
    background: "#E0F8EE",
    faqs: [
      {
        question: "What is MarketPe?",
        answer:
          "MarketPe is a market prediction platform designed to help users explore markets, test their knowledge and track their prediction performance.",
      },
      {
        question: "How do I get started?",
        answer:
          "Explore the How to Play section to understand the steps involved in using MarketPe.",
      },
    ],
    action: {
      label: "How to Play",
      href: "/#how-to-play",
    },
  },
  {
    id: "contests",
    title: "Contest Related Help",
    subtitle: "Participation and predictions",
    icon: Trophy,
    color: "#D97706",
    background: "#FFF3DF",
    faqs: [
      {
        question: "How do I join a contest?",
        answer:
          "Visit the Prediction Contests section and select an available contest. Contest participation is currently available as a frontend preview.",
      },
      {
        question: "How are rankings calculated?",
        answer:
          "Leaderboard rankings will be based on contest performance and points according to the applicable contest rules.",
      },
    ],
    action: {
      label: "Explore Contests",
      href: "/#contests",
    },
  },
  {
    id: "account",
    title: "Account & KYC",
    subtitle: "Account and verification assistance",
    icon: ShieldCheck,
    color: "#2563EB",
    background: "#E8F0FF",
    faqs: [
      {
        question: "How do I create an account?",
        answer:
          "Website account registration will be available after authentication integration.",
      },
      {
        question: "How do I complete KYC?",
        answer:
          "Identity verification instructions will be available once the website KYC functionality is integrated.",
      },
    ],
    action: null,
  },
  {
    id: "wallet",
    title: "Wallet & Payments",
    subtitle: "Wallet related assistance",
    icon: Wallet,
    color: "#7C3AED",
    background: "#F1E9FF",
    faqs: [
      {
        question: "How do I access my wallet?",
        answer:
          "Wallet functionality will be available after account and wallet integration.",
      },
      {
        question: "Are payments available?",
        answer:
          "Payment services are not currently enabled on this website.",
      },
    ],
    action: null,
  },
  {
    id: "contact",
    title: "Contact Support",
    subtitle: "Need additional assistance?",
    icon: Headset,
    color: "#0891B2",
    background: "#E1F6FC",
    faqs: [
      {
        question: "How can I contact support?",
        answer:
          "Official customer support contact details will be available after support integration.",
      },
      {
        question: "Is live chat available?",
        answer:
          "This widget currently provides self-service help. Live customer support is not connected yet.",
      },
    ],
    action: null,
  },
];

export type SupportTopic =
  (typeof supportTopics)[number];
