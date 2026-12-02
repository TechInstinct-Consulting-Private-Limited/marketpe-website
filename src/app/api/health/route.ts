import { NextResponse } from "next/server";

import {
  backendGet,
} from "@/lib/server/backend-api";

interface BackendHealth {
  service: string;
  version: string;
  status: string;
}

export async function GET() {
  try {
    const backend = await backendGet<BackendHealth>(
      "health"
    );

    return NextResponse.json(
      {
        success: true,
        data: {
          service: "marketpe-website",
          backend: backend,
        },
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
          code: "BACKEND_UNAVAILABLE",
          message:
            "Backend service is currently unavailable.",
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