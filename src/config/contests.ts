
export interface Contest {
  id: string;
  name: string;
  category: "Indices" | "Crypto";
  symbol: string;
  title: string;
  subtitle: string;
  description: string;
  entryFee: number;
  participants: number;
  capacity: number;
  durationSeconds: number;
  background: string;
  accent: string;
  graphic: "market" | "bank" | "crypto" | "sensex";
}

export const contests: Contest[] = [
  {
    id: "nifty-prediction",
    name: "NIFTY 50 Prediction",
    category: "Indices",
    symbol: "NIFTY 50",
    title: "MARKET DIRECTION",
    subtitle: "UP OR DOWN?",
    description: "Predict the market direction.",
    entryFee: 0,
    participants: 124,
    capacity: 200,
    durationSeconds: 9930,
    background: "#062B36",
    accent: "#00BF83",
    graphic: "market",
  },
  {
    id: "bank-nifty-challenge",
    name: "Bank Nifty Challenge",
    category: "Indices",
    symbol: "BANK NIFTY",
    title: "BANKING",
    subtitle: "CHALLENGE",
    description: "Test your banking market knowledge.",
    entryFee: 0,
    participants: 86,
    capacity: 150,
    durationSeconds: 15615,
    background: "#102B59",
    accent: "#60A5FA",
    graphic: "bank",
  },
  {
    id: "bitcoin-prediction",
    name: "Bitcoin Prediction",
    category: "Crypto",
    symbol: "BITCOIN",
    title: "CRYPTO",
    subtitle: "PREDICTION",
    description: "Explore cryptocurrency predictions.",
    entryFee: 0,
    participants: 175,
    capacity: 250,
    durationSeconds: 22540,
    background: "#362309",
    accent: "#FFB84D",
    graphic: "crypto",
  },
  {
    id: "sensex-challenge",
    name: "Sensex Challenge",
    category: "Indices",
    symbol: "SENSEX",
    title: "MARKET",
    subtitle: "CHALLENGE",
    description: "Put your market analysis to the test.",
    entryFee: 0,
    participants: 65,
    capacity: 100,
    durationSeconds: 12620,
    background: "#29204D",
    accent: "#C4B5FD",
    graphic: "sensex",
  },
];
