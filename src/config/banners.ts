export interface Banner {
  id: number;
  tag: string;
  title: string;
  subtitle: string;
  description: string;
  buttonText: string;
  href: string;
  background: string;
  accent: string;
  type: "market" | "contest" | "insights" | "image";
  image?: string;
  mobileImage?: string;
  imageAlt?: string;
}

export const banners: readonly Banner[] = [
 {
  id: 1,
  tag: "WELCOME TO MARKETPE",
  title: "YOUR MARKET.",
  subtitle: "YOUR PREDICTION.",
  description: "Explore markets. Test your knowledge.",
  buttonText: "Explore Contests",
  href: "#contests",
  background: "#06132C",
  accent: "#00BF83",
  type: "image",
  image: "/branding/MP_Banner.png",
  mobileImage: "/branding/MP_Banner_Mobile.png",
  imageAlt: "MarketPe - Think. Predict. Win.",
 },
  {
    id: 2,
    tag: "PREDICTION CONTESTS",
    title: "THINK SMART.",
    subtitle: "COMPETE BETTER.",
    description: "Put your market knowledge to the test.",
    buttonText: "Explore Contests",
    href: "#contests",
    background: "#0B2440",
    accent: "#FFB84D",
    type: "contest",
  },
  {
    id: 3,
    tag: "MARKET INSIGHTS",
    title: "EXPLORE.",
    subtitle: "ANALYZE. PREDICT.",
    description: "Discover a new way to experience markets.",
    buttonText: "Explore Markets",
    href: "#markets",
    background: "#102C42",
    accent: "#00D6B0",
    type: "insights",
  },
];
