import { NextRequest, NextResponse } from "next/server";

import { backendProtectedRequest } from "@/lib/server/backend-protected";

const STATUSES = new Set(["ALL", "OPEN", "SOON", "LIVE"]);

function invalidRequest(message: string) {
  return NextResponse.json(
    {
      success: false,
      error: { code: "VALIDATION_ERROR", message },
    },
    { status: 400, headers: { "Cache-Control": "no-store" } }
  );
}

function parsePositiveInteger(
  value: string | null,
  fallback: number,
  maximum: number
) {
  if (value === null || value === "") return fallback;
  if (!/^[1-9]\d*$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed <= maximum
    ? parsed
    : null;
}

export async function GET(request: NextRequest) {
  const source = request.nextUrl.searchParams;

  for (const key of ["status", "q", "page", "pageSize"]) {
    if (source.getAll(key).length > 1) {
      return invalidRequest(`Invalid ${key}.`);
    }
  }

  const status = (source.get("status") ?? "ALL").toUpperCase();
  const search = source.get("q")?.trim() ?? "";
  const page = parsePositiveInteger(source.get("page"), 1, 10000);
  const pageSize = parsePositiveInteger(source.get("pageSize"), 20, 100);

  if (!STATUSES.has(status)) {
    return invalidRequest("Invalid status.");
  }

  if (search.length > 100) {
    return invalidRequest("Search is too long.");
  }

  if (page === null || pageSize === null) {
    return invalidRequest("Invalid pagination.");
  }

  const searchParams = new URLSearchParams({
    status,
    page: String(page),
    pageSize: String(pageSize),
  });

  if (search) searchParams.set("q", search);

  return backendProtectedRequest("contests", { searchParams });
}
