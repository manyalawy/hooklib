import { computeHmac, secureCompare } from "../../core/crypto.js";
import { WebhookVerificationError } from "../../core/errors.js";

/**
 * Verify a Linear webhook signature using the linear-signature header.
 *
 * Linear signs the raw request body with HMAC-SHA256 using the webhook
 * signing secret. The signature is sent as a hex-encoded string in the
 * `linear-signature` header.
 */
export function verifyLinearSignature(
  secret: string,
  headers: Record<string, string>,
  rawBody: string,
): void {
  const signature = headers["linear-signature"];
  if (!signature) {
    throw new WebhookVerificationError(
      "linear",
      "Missing linear-signature header",
      "MISSING_HEADER",
    );
  }

  const expectedSig = computeHmac("sha256", secret, rawBody);
  const receivedSig = Buffer.from(signature, "hex");

  if (!secureCompare(expectedSig, receivedSig)) {
    throw new WebhookVerificationError(
      "linear",
      "Signature mismatch",
      "SIGNATURE_MISMATCH",
    );
  }
}
