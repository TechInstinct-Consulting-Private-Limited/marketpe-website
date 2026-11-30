import { authConfig } from "@/config/auth";

import {
  isValidMobile,
  isValidOtp,
  isValidMpin,
  validateMpinSetup,
} from "@/lib/auth-validation";

export interface MobileCheckResult {
  success: boolean;
  recognizedDevice: boolean;
  nextScreen: "mpin-unlock" | "otp";
}

export interface DemoAuthResult {
  success: boolean;
  message: string;
}

function delay(ms = 500): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

// DEMO ONLY:
// No backend request or real device check is performed.

export async function checkMobileNumber(
  mobile: string
): Promise<MobileCheckResult> {
  await delay();

  if (!isValidMobile(mobile)) {
    throw new Error("Invalid mobile number.");
  }

  const recognizedDevice =
    mobile === authConfig.demo.existingMobile;

  return {
    success: true,
    recognizedDevice,
    nextScreen: recognizedDevice
      ? "mpin-unlock"
      : "otp",
  };
}

export async function sendDemoOtp(
  mobile: string
): Promise<DemoAuthResult> {
  await delay();

  if (!isValidMobile(mobile)) {
    return {
      success: false,
      message: "Invalid mobile number.",
    };
  }

  return {
    success: true,
    message: "Demo OTP is ready. No SMS was sent.",
  };
}

export async function verifyDemoOtp(
  otp: string
): Promise<DemoAuthResult> {
  await delay();

  if (
    !isValidOtp(otp) ||
    otp !== authConfig.demo.otp
  ) {
    return {
      success: false,
      message: "Incorrect demo OTP. Please try again.",
    };
  }

  return {
    success: true,
    message: "Demo OTP verified successfully.",
  };
}

export async function verifyDemoMpin(
  mpin: string
): Promise<DemoAuthResult> {
  await delay();

  if (
    !isValidMpin(mpin) ||
    mpin !== authConfig.demo.mpin
  ) {
    return {
      success: false,
      message: "Incorrect demo MPIN. Please try again.",
    };
  }

  return {
    success: true,
    message: "Demo MPIN verified successfully.",
  };
}

export async function createDemoMpin(
  mpin: string,
  confirmMpin: string
): Promise<DemoAuthResult> {
  await delay();

  const error = validateMpinSetup(
    mpin,
    confirmMpin
  );

  if (error) {
    return {
      success: false,
      message: error,
    };
  }

  // MPIN is intentionally not persisted.

  return {
    success: true,
    message: "Demo MPIN setup completed.",
  };
}

export async function completeDemoKyc(): Promise<DemoAuthResult> {
  await delay(800);

  return {
    success: true,
    message: "Demo KYC flow completed.",
  };
}