import { NextResponse } from "next/server";

import { backendGet } from "@/lib/server/backend-api";
import type { PlatformConfig } from "@/types/platform";

export async function GET() {
  try {
    const config = await backendGet<PlatformConfig>(
      "platform/config"
    );

    return NextResponse.json(
      {
        success: true,
        data: config,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "PLATFORM_CONFIG_UNAVAILABLE",
          message:
            "Platform configuration is currently unavailable.",
        },
      },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }
}