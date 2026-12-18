import { NextRequest, NextResponse } from "next/server";

import { backendProtectedRequest } from "@/lib/server/backend-protected";

function positiveInteger(value: string | null, fallback: number, maximum: number) {
  if (value === null || value === "") return fallback;
  if (!/^[1-9]\d*$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed <= maximum ? parsed : null;
}

export async function GET(request: NextRequest) {
  const page = positiveInteger(request.nextUrl.searchParams.get("page"), 1, 10000);
  const pageSize = positiveInteger(request.nextUrl.searchParams.get("pageSize"), 20, 100);

  if (page === null || pageSize === null) {
    return NextResponse.json(
      { success: false, error: { code: "VALIDATION_ERROR", message: "Invalid pagination." } },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  return backendProtectedRequest("wallet/practice/transactions", {
    searchParams: new URLSearchParams({ page: String(page), pageSize: String(pageSize) }),
  });
}
