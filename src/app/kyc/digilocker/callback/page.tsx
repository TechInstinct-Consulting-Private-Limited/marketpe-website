
import AuthGuard from "@/components/auth/AuthGuard";

import DigiLockerCallback from
    "@/components/onboarding/DigiLockerCallback";

export default function DigiLockerCallbackPage() {
    return (
        <AuthGuard>
            <DigiLockerCallback />
        </AuthGuard>
    );
}
