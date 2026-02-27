import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHmac } from "node:crypto";
import { paddle } from "../../src/providers/paddle/index.js";
import { WebhookVerificationError, WebhookParseError } from "../../src/core/errors.js";

const SECRET = "pdl_test_secret_key";

function generatePaddleSignature(
  secret: string,
  timestamp: number,
  body: string,
): string {
  const signedPayload = `${timestamp}.${body}`;
  const hash = createHmac("sha256", secret)
    .update(signedPayload, "utf8")
    .digest("hex");
  return `ts=${timestamp};h1=${hash}`;
}

describe("paddle provider", () => {
  it("has correct name", () => {
    expect(paddle.name).toBe("paddle");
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
      const body = '{"event_type":"subscription.created"}';
      const sig = generatePaddleSignature(SECRET, now, body);

      expect(() =>
        paddle.verify(SECRET, { "paddle-signature": sig }, body),
      ).not.toThrow();
    });

    it("throws on missing header", () => {
      expect(() => paddle.verify(SECRET, {}, "body")).toThrow(
        WebhookVerificationError,
      );
    });

    it("throws on signature mismatch", () => {
      const now = Math.floor(Date.now() / 1000);
      vi.setSystemTime(now * 1000);
      const sig = `ts=${now};h1=${"a".repeat(64)}`;

      expect(() =>
        paddle.verify(SECRET, { "paddle-signature": sig }, "body"),
      ).toThrow(WebhookVerificationError);
    });

    it("throws on expired timestamp", () => {
      const expired = Math.floor(Date.now() / 1000) - 600;
      vi.setSystemTime(Date.now());
      const body = "test";
      const sig = generatePaddleSignature(SECRET, expired, body);

      expect(() =>
        paddle.verify(SECRET, { "paddle-signature": sig }, body),
      ).toThrow(/Timestamp outside tolerance/);
    });

    it("throws on invalid header format", () => {
      expect(() =>
        paddle.verify(SECRET, { "paddle-signature": "invalid" }, "body"),
      ).toThrow(WebhookVerificationError);
    });
  });

  describe("parse", () => {
    it("parses a valid Paddle event", () => {
      const payload = JSON.stringify({
        event_type: "subscription.created",
        event_id: "evt_pdl_001",
        occurred_at: "2024-02-01T08:30:00Z",
        data: {
          id: "sub_123",
          status: "active",
        },
      });

      const event = paddle.parse({ "paddle-signature": "ts=1706774400;h1=abc" }, payload);
      expect(event.type).toBe("subscription.created");
      expect(event.data).toEqual(
        expect.objectContaining({ id: "sub_123", status: "active" }),
      );
      expect(event.id).toBe("evt_pdl_001");
      expect(event.timestamp).toBeInstanceOf(Date);
    });

    it("throws on invalid JSON", () => {
      expect(() => paddle.parse({}, "not-json")).toThrow(WebhookParseError);
    });
  });
});
