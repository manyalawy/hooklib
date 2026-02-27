import { computeHmac, secureCompare } from "../../core/crypto.js";
import { WebhookVerificationError } from "../../core/errors.js";

/**
 * Verify a Shopify webhook signature.
 *
 * Shopify uses HMAC-SHA256, base64-encoded, sent via the
 * `x-shopify-hmac-sha256` header.
 */
export function verifyShopifySignature(
  secret: string,
  headers: Record<string, string>,
  rawBody: string,
): void {
  const signature = headers["x-shopify-hmac-sha256"];
  if (!signature) {
    throw new WebhookVerificationError(
      "shopify",
      "Missing x-shopify-hmac-sha256 header",
      "MISSING_HEADER",
    );
  }

  const expectedSig = computeHmac("sha256", secret, rawBody);
  const receivedSig = Buffer.from(signature, "base64");

  if (!secureCompare(expectedSig, receivedSig)) {
    throw new WebhookVerificationError(
      "shopify",
      "Signature mismatch",
      "SIGNATURE_MISMATCH",
    );
  }
}
