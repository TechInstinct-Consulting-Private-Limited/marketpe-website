
export interface FooterLink {
  label: string;
  href?: string;
  supportTopic?: string;
  comingSoon?: boolean;
}

export interface FooterSection {
  title: string;
  links: FooterLink[];
}

export const footerSections: FooterSection[] = [
  {
    title: "Explore Platform",
    links: [
      {
        label: "Home",
        href: "/#home",
      },
      {
        label: "Markets",
        href: "/#markets",
      },
      {
        label: "Prediction Contests",
        href: "/#contests",
      },
      {
        label: "Leaderboard",
        href: "/#leaderboard",
      },
      {
        label: "How to Play",
        href: "/#how-to-play",
      },
    ],
  },
  {
    title: "Resources",
    links: [
      {
        label: "Help Center",
        supportTopic: "home",
      },
      {
        label: "Account & KYC",
        supportTopic: "account",
      },
      {
        label: "Contest Help",
        supportTopic: "contests",
      },
    ],
  },
  {
    title: "Legal Information",
    links: [
      {
        label: "Privacy Policy",
        comingSoon: true,
      },
      {
        label: "Terms & Conditions",
        comingSoon: true,
      },
      {
        label: "Disclaimer",
        href: "/#responsible-participation",
      },
    ],
  },
];
