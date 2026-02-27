import { verifySvixSignature } from "../svix/verify.js";

/**
 * Verify a Resend webhook signature.
 *
 * Resend uses Svix for webhook delivery, so signature verification
 * follows the Svix protocol (svix-id, svix-timestamp, svix-signature headers).
 *
 * @param secret - The Resend webhook signing secret
 * @param headers - Request headers (lowercase keys)
 * @param rawBody - Raw request body string
 */
export function verifyResendSignature(
  secret: string,
  headers: Record<string, string>,
  rawBody: string,
): void {
  verifySvixSignature(secret, headers, rawBody);
}
