import { computeHmac, secureCompare } from "../../core/crypto.js";
import { WebhookVerificationError } from "../../core/errors.js";

const DEFAULT_TOLERANCE_SECONDS = 300; // 5 minutes

/**
 * Parse the Stripe-Signature header into its components.
 * Format: t=<timestamp>,v1=<signature>
 */
export function parseStripeSignature(header: string): {
  timestamp: number;
  signatures: string[];
} {
  const parts = header.split(",");
  let timestamp = 0;
  const signatures: string[] = [];

  for (const part of parts) {
    const [key, value] = part.split("=", 2);
    if (key === "t") {
      timestamp = parseInt(value, 10);
    } else if (key === "v1") {
      signatures.push(value);
    }
  }

  return { timestamp, signatures };
}

/**
 * Verify a Stripe webhook signature.
 *
 * @param secret - The webhook signing secret (whsec_...)
 * @param headers - Request headers (lowercase keys)
 * @param rawBody - Raw request body string
 * @param toleranceSeconds - Maximum age of the webhook in seconds (default: 300)
 */
export function verifyStripeSignature(
  secret: string,
  headers: Record<string, string>,
  rawBody: string,
  toleranceSeconds: number = DEFAULT_TOLERANCE_SECONDS,
): void {
  const sigHeader = headers["stripe-signature"];
  if (!sigHeader) {
    throw new WebhookVerificationError(
      "stripe",
      "Missing stripe-signature header",
      "MISSING_HEADER",
    );
  }

  const { timestamp, signatures } = parseStripeSignature(sigHeader);

  if (!timestamp || signatures.length === 0) {
    throw new WebhookVerificationError(
      "stripe",
      "Invalid stripe-signature header format",
      "INVALID_HEADER",
    );
  }

  // Compute expected signature: HMAC-SHA256(secret, timestamp.body)
  const signedPayload = `${timestamp}.${rawBody}`;
  const expectedSig = computeHmac("sha256", secret, signedPayload);

  // Check if any v1 signature matches
  const matched = signatures.some((sig) => {
    const sigBuffer = Buffer.from(sig, "hex");
    return secureCompare(expectedSig, sigBuffer);
  });

  if (!matched) {
    throw new WebhookVerificationError(
      "stripe",
      "Signature mismatch",
      "SIGNATURE_MISMATCH",
    );
  }

  // Timestamp tolerance check
  const now = Math.floor(Date.now() / 1000);
  if (now - timestamp > toleranceSeconds) {
    throw new WebhookVerificationError(
      "stripe",
      `Timestamp outside tolerance of ${toleranceSeconds}s`,
      "TIMESTAMP_EXPIRED",
    );
  }
}
