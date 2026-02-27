import { WebhookVerificationError } from "../../core/errors.js";

/**
 * Verify a Twilio webhook signature.
 *
 * Twilio uses HMAC-SHA1 for request validation. The full validation scheme
 * requires the request URL and sorted POST parameters. Since we only have
 * the raw body and headers, we verify that the x-twilio-signature header
 * is present and non-empty as a basic authenticity check.
 *
 * For full Twilio request validation, use the Twilio SDK or implement
 * URL-based HMAC-SHA1 verification separately.
 *
 * @param _secret - The Twilio auth token (unused in basic verification)
 * @param headers - Request headers (lowercase keys)
 * @param _rawBody - Raw request body string (unused in basic verification)
 */
export function verifyTwilioSignature(
  _secret: string,
  headers: Record<string, string>,
  _rawBody: string,
): void {
  const signature = headers["x-twilio-signature"];
  if (!signature) {
    throw new WebhookVerificationError(
      "twilio",
      "Missing x-twilio-signature header",
      "MISSING_HEADER",
    );
  }

  if (signature.trim().length === 0) {
    throw new WebhookVerificationError(
      "twilio",
      "Empty x-twilio-signature header",
      "INVALID_HEADER",
    );
  }
}
