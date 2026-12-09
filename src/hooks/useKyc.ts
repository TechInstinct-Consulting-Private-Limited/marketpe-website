
"use client";

import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import { kycApi } from "@/lib/kyc-api";

import type {
    AadhaarKycStatus,
} from "@/types/kyc";

export function useKyc() {
    const [status, setStatus] =
        useState<AadhaarKycStatus | null>(null);

    const [isLoading, setIsLoading] =
        useState(true);

    const [isProcessing, setIsProcessing] =
        useState(false);

    const [error, setError] =
        useState("");

    const requestInProgress = useRef(false);

    const loadStatus = useCallback(async () => {
        if (requestInProgress.current) return;

        requestInProgress.current = true;

        setIsLoading(true);
        setError("");

        try {
            const result =
                await kycApi.getAadhaarStatus();

            setStatus(result);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to load verification status."
            );
        } finally {
            setIsLoading(false);
            requestInProgress.current = false;
        }
    }, []);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            void loadStatus();
        }, 0);

        return () => window.clearTimeout(timer);
    }, [loadStatus]);

    const initiateVerification = async () => {
        if (
            requestInProgress.current ||
            !status ||
            status.completed
        ) {
            return;
        }

        requestInProgress.current = true;

        setIsProcessing(true);
        setError("");

        try {
            const result =
                await kycApi.initiateDigiLocker();

            // Redirect only after the trusted provider
            // hostname has been validated by the API.
            window.location.assign(
                result.authorizationUrl
            );
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to start verification."
            );
        } finally {
            setIsProcessing(false);
            requestInProgress.current = false;
        }
    };

    const checkVerification = async () => {
        if (
            requestInProgress.current ||
            !status?.verificationId
        ) {
            return;
        }

        requestInProgress.current = true;

        setIsProcessing(true);
        setError("");

        try {
            await kycApi.refreshVerification(
                status.verificationId
            );

            const latest =
                await kycApi.getAadhaarStatus();

            setStatus(latest);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to check verification."
            );
        } finally {
            setIsProcessing(false);
            requestInProgress.current = false;
        }
    };

    return {
        status,
        isLoading,
        isProcessing,
        error,
        loadStatus,
        initiateVerification,
        checkVerification,
    };
}
