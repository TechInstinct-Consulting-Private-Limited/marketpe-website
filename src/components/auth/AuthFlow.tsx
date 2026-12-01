
"use client";

import { useState } from "react";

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

import DigiLockerScreen from
  "@/components/auth/DigiLockerScreen";

import AuthSuccessScreen from
  "@/components/auth/AuthSuccessScreen";

import {
  checkMobileNumber,
  sendDemoOtp,
} from "@/lib/auth-demo";

import type {
  AuthScreen,
} from "@/config/auth";

export default function AuthFlow() {
  const reduceMotion = useReducedMotion();

  const [screen, setScreen] =
    useState<AuthScreen>("mobile");

  const [mobile, setMobile] =
    useState("");

  const [
    isExistingUser,
    setIsExistingUser,
  ] = useState(false);

  const handleMobileContinue = async () => {
    const result =
      await checkMobileNumber(mobile);

    if (!result.success) {
      throw new Error(
        "Unable to check mobile number."
      );
    }

    setIsExistingUser(
      result.recognizedDevice
    );

    if (
      result.nextScreen === "mpin-unlock"
    ) {
      setScreen("mpin-unlock");

      return;
    }

    const otpResult =
      await sendDemoOtp(mobile);

    if (!otpResult.success) {
      throw new Error(otpResult.message);
    }

    setScreen("otp");
  };

  const handleChangeMobile = () => {
    setIsExistingUser(false);

    setScreen("mobile");
  };

  const handleRestart = () => {
    setMobile("");

    setIsExistingUser(false);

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
            onContinue={
              handleMobileContinue
            }
          />
        )}

        {screen === "otp" && (
          <OtpVerificationScreen
            mobile={mobile}
            onBack={handleChangeMobile}
            onSuccess={() =>
              setScreen("mpin-setup")
            }
          />
        )}

        {screen === "mpin-unlock" && (
          <MpinUnlockScreen
            mobile={mobile}
            onBack={handleChangeMobile}
            onSuccess={() =>
              setScreen("success")
            }
          />
        )}

        {screen === "mpin-setup" && (
          <MpinSetupScreen
            onSuccess={() =>
              setScreen("kyc")
            }
          />
        )}

        {screen === "kyc" && (
          <DigiLockerScreen
            onSuccess={() =>
              setScreen("success")
            }
          />
        )}

        {screen === "success" && (
          <AuthSuccessScreen
            mobile={mobile}
            isExistingUser={
              isExistingUser
            }
            onRestart={handleRestart}
          />
        )}

      </motion.div>
    </AnimatePresence>
  );
}
