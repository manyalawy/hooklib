import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Compute an HMAC signature using the given algorithm.
 */
export function computeHmac(
  algorithm: string,
  secret: string | Buffer,
  data: string,
): Buffer {
  return createHmac(algorithm, secret).update(data, "utf8").digest();
}

/**
 * Compare two signatures using timing-safe comparison to prevent timing attacks.
 * Supports both hex-encoded and base64-encoded signatures.
 */
export function secureCompare(a: Buffer, b: Buffer): boolean {
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/**
 * Compute HMAC-SHA256 and return as hex string.
 */
export function hmacSha256Hex(secret: string, data: string): string {
  return computeHmac("sha256", secret, data).toString("hex");
}

/**
 * Compute HMAC-SHA256 and return as base64 string.
 */
export function hmacSha256Base64(secret: string, data: string): string {
  return computeHmac("sha256", secret, data).toString("base64");
}

/**
 * Compute HMAC-SHA1 and return as hex string.
 */
export function hmacSha1Hex(secret: string, data: string): string {
  return computeHmac("sha1", secret, data).toString("hex");
}
