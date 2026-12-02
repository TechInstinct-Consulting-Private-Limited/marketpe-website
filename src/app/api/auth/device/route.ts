import { NextResponse } from "next/server";

import {
    getBrowserDeviceId,
} from "@/lib/server/browser-device"; 

export async function POST(request: Request) {
    const origin = request.headers.get("origin");

    const expectedOrigin =
        process.env.MARKETPE_WEB_ORIGIN;

    if (!expectedOrigin || origin !== expectedOrigin) {
        return NextResponse.json(
            {
                success: false,
                error: {
                    code: "INVALID_ORIGIN",
                    message: "Request origin is not allowed.",
                },
            },
            {
                status: 403,
                headers: {
                    "Cache-Control": "no-store",
                },
            }
        );
    }

    try {
        await getBrowserDeviceId();

        return NextResponse.json(
            {
                success: true,
                data: {
                    deviceReady: true,
                },
            },
            {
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
                    code: "DEVICE_INITIALIZATION_FAILED",
                    message: "Unable to initialize browser device.",
                },
            },
            {
                status: 500,
                headers: {
                    "Cache-Control": "no-store",
                },
            }
        );
    }
}