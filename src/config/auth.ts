export type AuthScreen =
  | "mobile"
  | "otp"
  | "mpin-unlock"
  | "mpin-setup"
  | "kyc"
  | "success";

export const authConfig = {
  countryCode: "+91",
  mobileLength: 10,
  otpLength: 6,
  mpinLength: 6,
  resendSeconds: 30,

  demo: {
    existingMobile: "9876543210",
    newMobile: "9123456789",
    otp: "123456",
    mpin: "654321",
  },
} as const;