
import { backendProtectedRequest } from "@/lib/server/backend-protected";

export async function GET() {
    return backendProtectedRequest(
        "onboarding/status"
    );
}
