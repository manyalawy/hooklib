import { computeHmac, secureCompare } from "../../core/crypto.js";
import { WebhookVerificationError } from "../../core/errors.js";

/**
 * Parse the Paddle-Signature header into its components.
 * Format: ts=<timestamp>;h1=<hash>
 */
export function parsePaddleSignature(header: string): {
  timestamp: string;
  hash: string;
} {
  let timestamp = "";
  let hash = "";

  const parts = header.split(";");
  for (const part of parts) {
    const [key, value] = part.split("=", 2);
    if (key === "ts") {
      timestamp = value;
    } else if (key === "h1") {
      hash = value;
    }
  }

  return { timestamp, hash };
}

const DEFAULT_TOLERANCE_SECONDS = 300; // 5 minutes

/**
 * Verify a Paddle Billing (v2) webhook signature.
 *
 * Paddle signs webhooks with HMAC-SHA256. The signature header `paddle-signature`
 * has the format `ts=<timestamp>;h1=<hash>`, where the signed payload is
 * `<timestamp>.<raw_body>`.
 *
 * @param secret - The Paddle webhook secret key
 * @param headers - Request headers (lowercase keys)
 * @param rawBody - Raw request body string
 * @param toleranceSeconds - Maximum age of the webhook in seconds (default: 300)
 */
export function verifyPaddleSignature(
  secret: string,
  headers: Record<string, string>,
  rawBody: string,
  toleranceSeconds: number = DEFAULT_TOLERANCE_SECONDS,
): void {
  const sigHeader = headers["paddle-signature"];
  if (!sigHeader) {
    throw new WebhookVerificationError(
      "paddle",
      "Missing paddle-signature header",
      "MISSING_HEADER",
    );
  }

  const { timestamp, hash } = parsePaddleSignature(sigHeader);

  if (!timestamp || !hash) {
    throw new WebhookVerificationError(
      "paddle",
      "Invalid paddle-signature header format",
      "INVALID_HEADER",
    );
  }

  // Compute expected signature: HMAC-SHA256(secret, timestamp.body)
  const signedPayload = `${timestamp}.${rawBody}`;
  const expectedSig = computeHmac("sha256", secret, signedPayload);
  const receivedSig = Buffer.from(hash, "hex");

  if (!secureCompare(expectedSig, receivedSig)) {
    throw new WebhookVerificationError(
      "paddle",
      "Signature mismatch",
      "SIGNATURE_MISMATCH",
    );
  }

  // Timestamp tolerance check
  const now = Math.floor(Date.now() / 1000);
  const tsValue = parseInt(timestamp, 10);
  if (isNaN(tsValue) || now - tsValue > toleranceSeconds) {
    throw new WebhookVerificationError(
      "paddle",
      `Timestamp outside tolerance of ${toleranceSeconds}s`,
      "TIMESTAMP_EXPIRED",
    );
  }
}
