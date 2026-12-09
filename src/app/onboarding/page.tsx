
import AuthGuard from "@/components/auth/AuthGuard";
import OnboardingFlow from "@/components/onboarding/OnboardingFlow";

export default function OnboardingPage() {
    return (
        <AuthGuard>
            <OnboardingFlow
                verificationEnabled={true}
            />
        </AuthGuard>
    );
}
