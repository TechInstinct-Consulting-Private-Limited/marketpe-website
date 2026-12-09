
import { backendProtectedRequest } from "@/lib/server/backend-protected";
import { validateAuthRequest } from "@/lib/server/auth-request";

export async function POST(request: Request) {
    const invalidRequest = validateAuthRequest(request);

    if (invalidRequest) {
        return invalidRequest;
    }

    return backendProtectedRequest(
        "kyc/digilocker/initiate",
        {
            method: "POST",
            payload: {},
        }
    );
}
