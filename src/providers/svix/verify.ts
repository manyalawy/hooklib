import { computeHmac, secureCompare } from "../../core/crypto.js";
import { WebhookVerificationError } from "../../core/errors.js";

const DEFAULT_TOLERANCE_SECONDS = 300; // 5 minutes

/**
 * Verify a Svix webhook signature.
 *
 * Svix uses HMAC-SHA256 with base64-encoded signatures.
 * Headers:
 *   - svix-id: Unique message ID
 *   - svix-timestamp: Unix timestamp
 *   - svix-signature: Comma-separated list of versioned signatures (v1,<base64>)
 *
 * The signed content is: `${svix-id}.${svix-timestamp}.${body}`
 * The secret is base64-encoded and may have a "whsec_" prefix.
 */
export function verifySvixSignature(
  secret: string,
  headers: Record<string, string>,
  rawBody: string,
  toleranceSeconds: number = DEFAULT_TOLERANCE_SECONDS,
): void {
  const msgId = headers["svix-id"];
  const msgTimestamp = headers["svix-timestamp"];
  const msgSignature = headers["svix-signature"];

  if (!msgId || !msgTimestamp || !msgSignature) {
    throw new WebhookVerificationError(
      "svix",
      "Missing required svix-id, svix-timestamp, or svix-signature headers",
      "MISSING_HEADER",
    );
  }

  const timestamp = parseInt(msgTimestamp, 10);
  if (isNaN(timestamp)) {
    throw new WebhookVerificationError(
      "svix",
      "Invalid svix-timestamp header",
      "INVALID_HEADER",
    );
  }

  // Decode the secret (strip whsec_ prefix if present, then base64 decode)
  const secretBuffer = decodeSvixSecret(secret);

  // Compute expected signature
  const signedContent = `${msgId}.${msgTimestamp}.${rawBody}`;
  const expectedSig = computeHmac("sha256", secretBuffer, signedContent);

  // Parse and check each signature (format: v1,<base64>)
  const signatures = msgSignature.split(" ");
  const matched = signatures.some((sig) => {
    const parts = sig.split(",", 2);
    if (parts[0] !== "v1") return false;
    const receivedSig = Buffer.from(parts[1], "base64");
    return secureCompare(expectedSig, receivedSig);
  });

  if (!matched) {
    throw new WebhookVerificationError(
      "svix",
      "Signature mismatch",
      "SIGNATURE_MISMATCH",
    );
  }

  // Timestamp tolerance check
  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - timestamp) > toleranceSeconds) {
    throw new WebhookVerificationError(
      "svix",
      `Timestamp outside tolerance of ${toleranceSeconds}s`,
      "TIMESTAMP_EXPIRED",
    );
  }
}

/**
 * Decode a Svix webhook secret. Strips the "whsec_" prefix if present,
 * then base64-decodes the remainder.
 */
export function decodeSvixSecret(secret: string): Buffer {
  const stripped = secret.startsWith("whsec_") ? secret.slice(6) : secret;
  return Buffer.from(stripped, "base64");
}
