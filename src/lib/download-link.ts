
import { routes } from "@/config/routes";

import type {
  AppPlatform,
} from "@/config/app-download";

export function getAppDownloadUrl(
  platform: AppPlatform
): string {
  const configuredOrigin =
    process.env.NEXT_PUBLIC_SITE_URL?.trim();

  const origin =
    configuredOrigin ||
    (typeof window !== "undefined"
      ? window.location.origin
      : "");

  if (!origin) {
    return "";
  }

  try {
    const url = new URL(
      routes.downloadApp,
      origin
    );

    if (
      url.protocol !== "https:" &&
      url.protocol !== "http:"
    ) {
      return "";
    }

    url.searchParams.set(
      "platform",
      platform
    );

    return url.toString();
  } catch {
    return "";
  }
}

export async function copyDownloadLink(
  value: string
): Promise<void> {
  if (!value) {
    throw new Error(
      "Installation link is unavailable."
    );
  }

  if (
    typeof navigator === "undefined" ||
    !navigator.clipboard ||
    !window.isSecureContext
  ) {
    throw new Error(
      "Clipboard access is unavailable. Please copy the link manually."
    );
  }

  await navigator.clipboard.writeText(value);
}
