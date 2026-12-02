
"use client";

import { useRef, useState } from "react";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";

import MobileNumberScreen from
  "@/components/auth/MobileNumberScreen";

import OtpVerificationScreen from
  "@/components/auth/OtpVerificationScreen";

import MpinUnlockScreen from
  "@/components/auth/MpinUnlockScreen";

import MpinSetupScreen from
  "@/components/auth/MpinSetupScreen";

import AuthSuccessScreen from
  "@/components/auth/AuthSuccessScreen";

import {
  authApi,
  type OtpChallenge,
  type AuthenticatedSession,
} from "@/lib/auth-api";

import type { AuthScreen } from "@/config/auth";

export default function AuthFlow() {
  const reduceMotion = useReducedMotion();

  const [screen, setScreen] =
    useState<AuthScreen>("mobile");

  const [mobile, setMobile] =
    useState("");

  const [challenge, setChallenge] =
    useState<OtpChallenge | null>(null);

  const [verifiedChallengeId, setVerifiedChallengeId] =
    useState<string | null>(null);

  const [recognizedDevice, setRecognizedDevice] =
    useState(false);

  const requestInProgress = useRef(false);

  const requestOtp = async () => {
    const result = await authApi.sendOtp(mobile);

    if (
      !result.challengeId ||
      !Number.isFinite(Date.parse(result.expiresAt)) ||
      Date.parse(result.expiresAt) <= Date.now() ||
      !Number.isFinite(result.resendAfterSeconds) ||
      result.resendAfterSeconds < 0
    ) {
      throw new Error(
        "Unable to create a valid OTP challenge."
      );
    }

    setChallenge(result);
    setVerifiedChallengeId(null);
    setScreen("otp");
  };

  const handleMobileContinue = async () => {
    if (requestInProgress.current) return;

    requestInProgress.current = true;

    try {
      const result =
        await authApi.continueWithMobile(mobile);

      setChallenge(null);
      setVerifiedChallengeId(null);

      if (result.next === "MPIN") {
        setRecognizedDevice(true);
        setScreen("mpin-unlock");
        return;
      }

      if (result.next === "OTP") {
        setRecognizedDevice(false);
        await requestOtp();
        return;
      }

      throw new Error(
        "Unable to determine the authentication method."
      );
    } finally {
      requestInProgress.current = false;
    }
  };

  const handleOtpVerified = (
    challengeId: string
  ) => {
    if (
      !challenge ||
      challenge.challengeId !== challengeId
    ) {
      throw new Error(
        "Invalid OTP verification challenge."
      );
    }

    setVerifiedChallengeId(challengeId);
    setScreen("mpin-setup");
  };

  const handleForgotMpin = async () => {
    if (requestInProgress.current) return;

    requestInProgress.current = true;

    try {
      await requestOtp();
    } finally {
      requestInProgress.current = false;
    }
  };

  const handleAuthenticated = (
    session: AuthenticatedSession
  ) => {
    if (
      session.authenticated !== true ||
      !session.user?.id ||
      session.user.mobile !== mobile
    ) {
      throw new Error(
        "Unable to confirm your account session."
      );
    }

    setChallenge(null);
    setVerifiedChallengeId(null);

    setScreen("success");
  };

  const handleChangeMobile = () => {
    setChallenge(null);
    setVerifiedChallengeId(null);
    setRecognizedDevice(false);
    setScreen("mobile");
  };

  return (
    <AnimatePresence
      mode="wait"
      initial={false}
    >
      <motion.div
        key={screen}
        initial={{
          opacity: 0,
          y: reduceMotion ? 0 : 12,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        exit={{
          opacity: 0,
          y: reduceMotion ? 0 : -8,
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.22,
        }}
      >
        {screen === "mobile" && (
          <MobileNumberScreen
            mobile={mobile}
            onMobileChange={setMobile}
            onContinue={handleMobileContinue}
          />
        )}

        {screen === "otp" && challenge && (
          <OtpVerificationScreen
            mobile={mobile}
            challenge={challenge}
            onBack={handleChangeMobile}
            onSuccess={handleOtpVerified}
            onChallengeChange={setChallenge}
          />
        )}

        {screen === "mpin-unlock" && (
          <MpinUnlockScreen
            mobile={mobile}
            onBack={handleChangeMobile}
            onSuccess={handleAuthenticated}
            onForgotMpin={handleForgotMpin}
          />
        )}

        {screen === "mpin-setup" &&
          verifiedChallengeId && (
            <MpinSetupScreen
              challengeId={verifiedChallengeId}
              onSuccess={handleAuthenticated}
              onBack={handleChangeMobile}
            />
          )}

        {screen === "success" && (
          <AuthSuccessScreen
            isExistingUser={recognizedDevice}
          />
        )}
      </motion.div>
    </AnimatePresence>
  );
}
