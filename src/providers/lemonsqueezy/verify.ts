import { computeHmac, secureCompare } from "../../core/crypto.js";
import { WebhookVerificationError } from "../../core/errors.js";

/**
 * Verify a LemonSqueezy webhook signature.
 *
 * LemonSqueezy uses HMAC-SHA256 with the signature sent as a hex-encoded value
 * in the `x-signature` header. The raw request body is signed directly.
 *
 * @param secret - The LemonSqueezy webhook signing secret
 * @param headers - Request headers (lowercase keys)
 * @param rawBody - Raw request body string
 */
export function verifyLemonSqueezySignature(
  secret: string,
  headers: Record<string, string>,
  rawBody: string,
): void {
  const signature = headers["x-signature"];
  if (!signature) {
    throw new WebhookVerificationError(
      "lemonsqueezy",
      "Missing x-signature header",
      "MISSING_HEADER",
    );
  }

  const expectedSig = computeHmac("sha256", secret, rawBody);
  const receivedSig = Buffer.from(signature, "hex");

  if (!secureCompare(expectedSig, receivedSig)) {
    throw new WebhookVerificationError(
      "lemonsqueezy",
      "Signature mismatch",
      "SIGNATURE_MISMATCH",
    );
  }
}
