import { computeHmac, secureCompare } from "../../core/crypto.js";
import { WebhookVerificationError } from "../../core/errors.js";

const DEFAULT_TOLERANCE_SECONDS = 300; // 5 minutes

/**
 * Verify a Slack webhook signature using the versioned signing scheme.
 *
 * Slack signs webhooks with HMAC-SHA256. The signature header format is:
 *   x-slack-signature: v0=<hex>
 *
 * The signed payload is: `v0:${timestamp}:${rawBody}`
 *
 * @param secret - The Slack signing secret
 * @param headers - Request headers (lowercase keys)
 * @param rawBody - Raw request body string
 * @param toleranceSeconds - Maximum age of the webhook in seconds (default: 300)
 */
export function verifySlackSignature(
  secret: string,
  headers: Record<string, string>,
  rawBody: string,
  toleranceSeconds: number = DEFAULT_TOLERANCE_SECONDS,
): void {
  const signature = headers["x-slack-signature"];
  if (!signature) {
    throw new WebhookVerificationError(
      "slack",
      "Missing x-slack-signature header",
      "MISSING_HEADER",
    );
  }

  const timestamp = headers["x-slack-request-timestamp"];
  if (!timestamp) {
    throw new WebhookVerificationError(
      "slack",
      "Missing x-slack-request-timestamp header",
      "MISSING_HEADER",
    );
  }

  if (!signature.startsWith("v0=")) {
    throw new WebhookVerificationError(
      "slack",
      "Invalid signature format: expected v0= prefix",
      "INVALID_HEADER",
    );
  }

  // Timestamp tolerance check
  const ts = parseInt(timestamp, 10);
  if (isNaN(ts)) {
    throw new WebhookVerificationError(
      "slack",
      "Invalid x-slack-request-timestamp header",
      "INVALID_HEADER",
    );
  }

  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - ts) > toleranceSeconds) {
    throw new WebhookVerificationError(
      "slack",
      `Timestamp outside tolerance of ${toleranceSeconds}s`,
      "TIMESTAMP_EXPIRED",
    );
  }

  // Compute expected signature: HMAC-SHA256(secret, "v0:<timestamp>:<body>")
  const signedPayload = `v0:${timestamp}:${rawBody}`;
  const expectedSig = computeHmac("sha256", secret, signedPayload);
  const receivedSig = Buffer.from(signature.slice(3), "hex");

  if (!secureCompare(expectedSig, receivedSig)) {
    throw new WebhookVerificationError(
      "slack",
      "Signature mismatch",
      "SIGNATURE_MISMATCH",
    );
  }
}
