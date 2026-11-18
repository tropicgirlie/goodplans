// Email clients and mobile keyboards may add spacing or use full-width digits.
export function normalizeSignInCode(value) {
  return String(value || "").normalize("NFKC")
    .replace(/[\u0660-\u0669\u06f0-\u06f9]/g, digit => String(digit.charCodeAt(0) & 15))
    .replace(/[^0-9]/g, "");
}

export const SIGN_IN_CODE_SECONDS = 300;
export const SIGN_IN_RESEND_SECONDS = 60;
