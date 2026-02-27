import { computeHmac, secureCompare } from "../../core/crypto.js";
import { WebhookVerificationError } from "../../core/errors.js";

/**
 * Verify a Square webhook signature.
 *
 * Square uses HMAC-SHA256 with the signature sent as a base64-encoded value in
 * the `x-square-hmacsha256-signature` header.
 *
 * **Note:** Square's full signature scheme computes HMAC-SHA256 over the
 * notification URL concatenated with the raw body (`url + body`). Since this
 * library's verification interface does not include the request URL, only the
 * raw body is used for signature computation. If you need full URL-based
 * verification, compute the signature externally using the full
 * `notificationUrl + rawBody` string.
 *
 * @param secret - The Square webhook signature key
 * @param headers - Request headers (lowercase keys)
 * @param rawBody - Raw request body string
 */
export function verifySquareSignature(
  secret: string,
  headers: Record<string, string>,
  rawBody: string,
): void {
  const signature = headers["x-square-hmacsha256-signature"];
  if (!signature) {
    throw new WebhookVerificationError(
      "square",
      "Missing x-square-hmacsha256-signature header",
      "MISSING_HEADER",
    );
  }

  const expectedSig = computeHmac("sha256", secret, rawBody);
  const receivedSig = Buffer.from(signature, "base64");

  if (!secureCompare(expectedSig, receivedSig)) {
    throw new WebhookVerificationError(
      "square",
      "Signature mismatch",
      "SIGNATURE_MISMATCH",
    );
  }
}
