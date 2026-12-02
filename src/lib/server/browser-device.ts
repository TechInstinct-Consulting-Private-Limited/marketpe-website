import "server-only";

import { randomBytes, createHash } from "node:crypto";
import { cookies } from "next/headers";

const IS_PRODUCTION = process.env.NODE_ENV === "production";

const DEVICE_COOKIE_NAME = IS_PRODUCTION
    ? "__Host-marketpe-device"
    : "marketpe-device";

const DEVICE_PATTERN = /^[a-f0-9]{64}$/;

const DEVICE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export async function getBrowserDeviceId(): Promise<string> {
    const cookieStore = await cookies();

    let deviceToken = cookieStore.get(
        DEVICE_COOKIE_NAME
    )?.value;

    if (!deviceToken || !DEVICE_PATTERN.test(deviceToken)) {
        deviceToken = randomBytes(32).toString("hex");

        cookieStore.set(
            DEVICE_COOKIE_NAME,
            deviceToken,
            {
                httpOnly: true,
                secure: IS_PRODUCTION,
                sameSite: "strict",
                path: "/",
                maxAge: DEVICE_COOKIE_MAX_AGE,
            }
        );
    }

    const deviceHash = createHash("sha256")
        .update(deviceToken)
        .digest("hex");

    return `web:${deviceHash}`;
}