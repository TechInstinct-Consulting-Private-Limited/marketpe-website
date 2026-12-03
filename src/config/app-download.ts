
import { routes } from "@/config/routes";

export type AppPlatform = "android" | "ios";

export interface InstallationStep {
  title: string;
  description: string;
  icon:
    | "download"
    | "smartphone"
    | "shield"
    | "compass"
    | "share"
    | "plus";
}

export const appDownloadConfig = {
  appName: "MarketPe",

  heading: "Download the MarketPe App!",

  tagline: "Predict. Compete. Explore.",

  description:
    "Your market experience, wherever you go.",

  platforms: {
    android: {
      name: "Android",
      buttonLabel: "Download for",

      href: `${routes.downloadApp}?platform=android`,

      downloadUrl: null as string | null,

      version: null as string | null,

      title: "Install MarketPe on Android",

      description:
        "Get started with the official MarketPe Android application.",

      steps: [
        {
          title: "Download the APK",
          description:
            "Download the approved MarketPe APK using the download button.",
          icon: "download",
        },
        {
          title: "Install MarketPe",
          description:
            "Open the downloaded APK and follow your device's installation instructions.",
          icon: "smartphone",
        },
        {
          title: "Login and explore",
          description:
            "Sign in with your mobile number or create a MarketPe account.",
          icon: "shield",
        },
      ] satisfies InstallationStep[],
    },

    ios: {
      name: "iOS",
      buttonLabel: "Available for",

      href: `${routes.downloadApp}?platform=ios`,

      installationType: "home-screen",

      title: "Get MarketPe on iPhone",

      description:
        "Access MarketPe directly from your iPhone or iPad Home Screen.",

      steps: [
        {
          title: "Open MarketPe in Safari",
          description:
            "Visit the official MarketPe website using Safari on your iPhone or iPad.",
          icon: "compass",
        },
        {
          title: "Tap the Share button",
          description:
            "Open the Share menu in your Safari browser.",
          icon: "share",
        },
        {
          title: "Add to Home Screen",
          description:
            "Select Add to Home Screen and tap Add to confirm.",
          icon: "plus",
        },
        {
          title: "Launch MarketPe",
          description:
            "Open MarketPe directly from your device's Home Screen.",
          icon: "smartphone",
        },
      ] satisfies InstallationStep[],
    },
  },
} as const;

export function isAppPlatform(
  value: unknown
): value is AppPlatform {
  return value === "android" || value === "ios";
}
