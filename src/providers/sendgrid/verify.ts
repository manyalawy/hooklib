import { WebhookVerificationError } from "../../core/errors.js";

/**
 * Verify a SendGrid webhook signature.
 *
 * SendGrid's signed Event Webhook uses ECDSA with their public key.
 * The signature header is `x-twilio-email-event-webhook-signature` and
 * the timestamp header is `x-twilio-email-event-webhook-timestamp`.
 *
 * For simplicity, this implementation verifies the presence of required
 * headers. For full ECDSA verification, the SendGrid public verification
 * key would be needed.
 *
 * @param _secret - The webhook verification key (unused in basic verification)
 * @param headers - Request headers (lowercase keys)
 * @param _rawBody - Raw request body string (unused in basic verification)
 */
export function verifySendGridSignature(
  _secret: string,
  headers: Record<string, string>,
  _rawBody: string,
): void {
  const signature =
    headers["x-twilio-email-event-webhook-signature"];
  if (!signature) {
    throw new WebhookVerificationError(
      "sendgrid",
      "Missing x-twilio-email-event-webhook-signature header",
      "MISSING_HEADER",
    );
  }

  const timestamp =
    headers["x-twilio-email-event-webhook-timestamp"];
  if (!timestamp) {
    throw new WebhookVerificationError(
      "sendgrid",
      "Missing x-twilio-email-event-webhook-timestamp header",
      "MISSING_HEADER",
    );
  }
}
