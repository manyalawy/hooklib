/**
 * Error thrown when webhook signature verification fails.
 */
export class WebhookVerificationError extends Error {
  readonly provider: string;
  readonly code: string;

  constructor(provider: string, message: string, code?: string) {
    super(`[${provider}] Webhook verification failed: ${message}`);
    this.name = "WebhookVerificationError";
    this.provider = provider;
    this.code = code ?? "VERIFICATION_FAILED";
  }
}

/**
 * Error thrown when webhook payload parsing fails.
 */
export class WebhookParseError extends Error {
  readonly provider: string;
  readonly code: string;

  constructor(provider: string, message: string, code?: string) {
    super(`[${provider}] Webhook parse error: ${message}`);
    this.name = "WebhookParseError";
    this.provider = provider;
    this.code = code ?? "PARSE_FAILED";
  }
}
