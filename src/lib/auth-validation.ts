export function sanitizeDigits(
  value: string,
  maxLength: number
): string {
  return value.replace(/\D/g, "").slice(0, maxLength);
}

export function sanitizeMobile(value: string): string {
  return sanitizeDigits(value, 10);
}

export function isValidMobile(value: string): boolean {
  return /^[6-9]\d{9}$/.test(value);
}

export function isValidOtp(value: string): boolean {
  return /^\d{6}$/.test(value);
}

export function isValidMpin(value: string): boolean {
  return /^\d{6}$/.test(value);
}

export function maskMobile(value: string): string {
  return `+91 ${value.slice(0, 2)}******${value.slice(-2)}`;
}

export function validateMpinSetup(
  mpin: string,
  confirmMpin: string
): string | null {
  if (!isValidMpin(mpin)) {
    return "Please enter a valid 6-digit MPIN.";
  }

  if (!isValidMpin(confirmMpin)) {
    return "Please confirm your 6-digit MPIN.";
  }

  if (mpin !== confirmMpin) {
    return "MPIN and Confirm MPIN do not match.";
  }

  return null;
}