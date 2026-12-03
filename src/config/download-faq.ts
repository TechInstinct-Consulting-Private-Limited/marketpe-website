
import type {
  AppPlatform,
} from "@/config/app-download";

export interface DownloadFAQItem {
  id: string;
  question: string;
  answer: string;
  platform: AppPlatform | "all";
}

export const downloadFAQs:
  readonly DownloadFAQItem[] = [
    {
      id: "android-installation",

      question:
        "How do I install MarketPe on Android?",

      answer:
        "Once the official MarketPe APK is available, download it from the official website, open the downloaded file and follow your device's installation instructions. Only install APK files from trusted official sources.",

      platform: "android",
    },

    {
      id: "android-permission",

      question:
        "Why is Android asking for installation permission?",

      answer:
        "Android may require permission to install an APK downloaded through your browser. Only grant this permission when you trust the official MarketPe download source. You can disable the permission again after installation.",

      platform: "android",
    },

    {
      id: "ios-availability",

      question:
        "Is MarketPe available for iPhone and iPad?",

      answer:
        "You can access MarketPe through Safari on your iPhone or iPad. Add the website to your Home Screen for convenient access. This is web access rather than a native App Store installation.",

      platform: "ios",
    },

    {
      id: "ios-installation",

      question:
        "How do I add MarketPe to my Home Screen?",

      answer:
        "Open the official MarketPe website in Safari, open the Share menu, select Add to Home Screen and tap Add. The exact menu position may vary depending on your iOS version.",

      platform: "ios",
    },

    {
      id: "existing-account",

      question:
        "Can I use my existing MarketPe account?",

      answer:
        "Yes. Continue using your registered mobile number. When accessing MarketPe from a new browser or device, additional OTP verification and MPIN setup may be required.",

      platform: "all",
    },

    {
      id: "kyc-requirement",

      question:
        "Do I need to complete KYC to get started?",

      answer:
        "KYC is not required to browse the public MarketPe website. Certain account features may require identity verification and additional eligibility checks before access is granted.",

      platform: "all",
    },

    {
      id: "qr-code",

      question:
        "How do I use the QR code?",

      answer:
        "Open your phone camera or a trusted QR scanner and scan the code displayed on this page. It will open the selected platform's installation guide. Always check that the link belongs to the official MarketPe website.",

      platform: "all",
    },

    {
      id: "app-update",

      question:
        "How do I get the latest version of MarketPe?",

      answer:
        "For Android, check the official MarketPe download page for an approved application release. For web access, visit the official website to access the currently deployed version.",

      platform: "all",
    },

    {
      id: "installation-support",

      question:
        "What if I face an installation or login issue?",

      answer:
        "Contact the MarketPe support team using the support option on the website. Never share your OTP, MPIN, passwords or wallet recovery phrases with anyone.",

      platform: "all",
    },
  ];
