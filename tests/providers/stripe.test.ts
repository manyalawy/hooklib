import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHmac } from "node:crypto";
import { stripe } from "../../src/providers/stripe/index.js";
import { WebhookVerificationError, WebhookParseError } from "../../src/core/errors.js";

const SECRET = "whsec_test_secret_key";

function generateSignature(
  secret: string,
  timestamp: number,
  body: string,
): string {
  const signedPayload = `${timestamp}.${body}`;
  const sig = createHmac("sha256", secret)
    .update(signedPayload, "utf8")
    .digest("hex");
  return `t=${timestamp},v1=${sig}`;
}

describe("stripe provider", () => {
  it("has correct name", () => {
    expect(stripe.name).toBe("stripe");
  });

  describe("verify", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("succeeds with valid signature", () => {
      const now = Math.floor(Date.now() / 1000);
      vi.setSystemTime(now * 1000);
      const body = '{"type":"charge.succeeded"}';
      const sig = generateSignature(SECRET, now, body);

      expect(() =>
        stripe.verify(SECRET, { "stripe-signature": sig }, body),
      ).not.toThrow();
    });

    it("throws on missing header", () => {
      expect(() => stripe.verify(SECRET, {}, "body")).toThrow(
        WebhookVerificationError,
      );
    });

    it("throws on signature mismatch", () => {
      const now = Math.floor(Date.now() / 1000);
      vi.setSystemTime(now * 1000);
      const sig = `t=${now},v1=deadbeef1234567890abcdef1234567890abcdef1234567890abcdef12345678`;

      expect(() =>
        stripe.verify(SECRET, { "stripe-signature": sig }, "body"),
      ).toThrow(WebhookVerificationError);
    });

    it("throws on expired timestamp", () => {
      const expired = Math.floor(Date.now() / 1000) - 600; // 10 minutes ago
      vi.setSystemTime(Date.now());
      const body = "test";
      const sig = generateSignature(SECRET, expired, body);

      expect(() =>
        stripe.verify(SECRET, { "stripe-signature": sig }, body),
      ).toThrow(/Timestamp outside tolerance/);
    });

    it("throws on invalid header format", () => {
      expect(() =>
        stripe.verify(
          SECRET,
          { "stripe-signature": "invalid-format" },
          "body",
        ),
      ).toThrow(WebhookVerificationError);
    });
  });

  describe("parse", () => {
    it("parses a valid Stripe event", () => {
      const now = Math.floor(Date.now() / 1000);
      const payload = JSON.stringify({
        id: "evt_123",
        type: "charge.succeeded",
        data: {
          object: {
            id: "ch_123",
            object: "charge",
            amount: 2000,
            currency: "usd",
            status: "succeeded",
          },
        },
      });
      const sig = generateSignature(SECRET, now, payload);

      const event = stripe.parse({ "stripe-signature": sig }, payload);
      expect(event.type).toBe("charge.succeeded");
      expect(event.data).toEqual(
        expect.objectContaining({ id: "ch_123", amount: 2000 }),
      );
      expect(event.id).toBe("evt_123");
      expect(event.timestamp).toBeInstanceOf(Date);
    });

    it("throws on invalid JSON", () => {
      expect(() =>
        stripe.parse({ "stripe-signature": "t=123,v1=abc" }, "not-json"),
      ).toThrow(WebhookParseError);
    });
  });
});
