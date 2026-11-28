
export const markets = [
  {
    id: "nifty-50",
    name: "NIFTY 50",
    symbol: "NSE",
    shortName: "N",
    category: "Index",
    price: 24850.65,
    currency: "INR",
    change: 0.85,
    color: "#00865D",
    background: "#E0F8EE",
    chart: [
      20, 28, 24, 40, 34, 48,
      42, 58, 52, 68, 62, 80,
    ],
  },
  {
    id: "bank-nifty",
    name: "BANK NIFTY",
    symbol: "NSE",
    shortName: "B",
    category: "Index",
    price: 52430.80,
    currency: "INR",
    change: 1.24,
    color: "#2563EB",
    background: "#E8F0FF",
    chart: [
      15, 25, 20, 35, 30, 45,
      40, 60, 55, 70, 65, 85,
    ],
  },
  {
    id: "sensex",
    name: "SENSEX",
    symbol: "BSE",
    shortName: "S",
    category: "Index",
    price: 81450.25,
    currency: "INR",
    change: -0.32,
    color: "#7C3AED",
    background: "#F1E9FF",
    chart: [
      85, 75, 80, 60, 65, 50,
      55, 35, 40, 25, 30, 15,
    ],
  },
  {
    id: "bitcoin",
    name: "Bitcoin",
    symbol: "BTC / USD",
    shortName: "₿",
    category: "Crypto",
    price: 95420.50,
    currency: "USD",
    change: 2.18,
    color: "#EA8800",
    background: "#FFF2DD",
    chart: [
      10, 30, 22, 45, 35, 60,
      48, 75, 62, 85, 78, 95,
    ],
  },
] as const;

export type Market = (typeof markets)[number];
