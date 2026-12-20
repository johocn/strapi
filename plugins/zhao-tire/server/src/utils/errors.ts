export type TireErrorCode =
  | "VALIDATION_FAILED"
  | "SLOT_FULL"
  | "ORDER_NOT_FOUND"
  | "ORDER_ACCESS_DENIED"
  | "PHONE_MISMATCH"
  | "RATE_LIMITED"
  | "DUPLICATE_REQUEST"
  | "STATE_INVALID"
  | "UNAUTHORIZED"
  | "REFERRAL_CODE_INVALID"
  | "REFERRAL_SELF"
  | "REFERRAL_NOT_FOUND"
  | "PAYMENT_REQUIRED"
  | "REDEMPTION_CODE_REQUIRED"
  | "REDEMPTION_CODE_INVALID"
  | "PAYMENT_NOT_FOUND"
  | "PAYMENT_STATE_INVALID"
  | "AMOUNT_EXCEEDED"
  | "AMOUNT_INVALID"
  | "REFUND_EXCEEDED"
  | "PAY_PROVIDER_UNAVAILABLE"
  | "PAY_PROVIDER_NOT_CONFIGURED"
  | "WECHAT_OPENID_REQUIRED"
  | "WECHAT_PREPAY_FAILED"
  | "INVALID_SIGNATURE"
  | "ORDER_ALREADY_PAID"
  | "FORBIDDEN"
  | "AGREEMENT_MISSING"
  | "NOTICE_NOT_DUE"
  | "NOTICE_PROOF_REQUIRED"
  | "HOLD_NOT_CLAIMABLE"
  | "OVERDUE_SETTLEMENT_DUPLICATED"
  | "INTERNAL_ERROR";

export const createError = (
  code: TireErrorCode,
  status: number,
  message: string,
  details?: unknown
) => {
  const error: any = new Error(message);
  error.code = code;
  error.status = status;
  if (details !== undefined) error.details = details;
  return error;
};

export const sendError = (ctx: any, error: any) => {
  const status = Number(error?.status) || 500;
  if (status >= 500) {
    try {
      strapi.log.error(`[zhao-tire] ${error?.stack || error}`);
    } catch {
      // ignore logging failure
    }
  }
  ctx.status = status;
  ctx.body = {
    code: error?.code || "INTERNAL_ERROR",
    message: error?.message || "服务异常",
    ...(error?.details !== undefined ? { details: error.details } : {}),
  };
};
