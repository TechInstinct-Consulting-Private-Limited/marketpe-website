
import { backendProtectedRequest } from "@/lib/server/backend-protected";
import { validateAuthRequest } from "@/lib/server/auth-request";

type RouteContext = {
    params: Promise<{
        verificationId: string;
    }>;
};

export async function POST(
    request: Request,
    context: RouteContext
) {
    const invalidRequest = validateAuthRequest(request);

    if (invalidRequest) {
        return invalidRequest;
    }

    const { verificationId } = await context.params;

    return backendProtectedRequest(
        `kyc/digilocker/${verificationId}/status`
    );
}
