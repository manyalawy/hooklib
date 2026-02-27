import { describe, it, expect } from "vitest";
import { createHmac } from "node:crypto";
import { lemonsqueezy } from "../../src/providers/lemonsqueezy/index.js";
import { WebhookVerificationError, WebhookParseError } from "../../src/core/errors.js";

const SECRET = "test_lemonsqueezy_signing_secret";

function sign(secret: string, body: string): string {
  return createHmac("sha256", secret).update(body, "utf8").digest("hex");
}

describe("lemonsqueezy provider", () => {
  it("has correct name", () => {
    expect(lemonsqueezy.name).toBe("lemonsqueezy");
  });

  describe("verify", () => {
    it("succeeds with valid signature", () => {
      const body = '{"meta":{"event_name":"order_created"}}';
      const sig = sign(SECRET, body);

      expect(() =>
        lemonsqueezy.verify(SECRET, { "x-signature": sig }, body),
      ).not.toThrow();
    });

    it("throws on missing header", () => {
      expect(() => lemonsqueezy.verify(SECRET, {}, "body")).toThrow(
        WebhookVerificationError,
      );
    });

    it("throws on signature mismatch", () => {
      const badSig = sign("wrong_secret", "body");

      expect(() =>
        lemonsqueezy.verify(SECRET, { "x-signature": badSig }, "body"),
      ).toThrow(WebhookVerificationError);
    });
  });

  describe("parse", () => {
    it("parses a valid LemonSqueezy event", () => {
      const payload = JSON.stringify({
        meta: {
          event_name: "order_created",
          webhook_id: "wh_ls_001",
          created_at: "2024-04-10T14:00:00Z",
        },
        data: {
          id: "order_123",
          attributes: { total: 4999 },
        },
      });

      const event = lemonsqueezy.parse(
        { "x-event-name": "order_created" },
        payload,
      );
      expect(event.type).toBe("order_created");
      expect(event.data).toEqual(
        expect.objectContaining({ id: "order_123" }),
      );
      expect(event.id).toBe("wh_ls_001");
      expect(event.timestamp).toBeInstanceOf(Date);
    });

    it("uses meta.event_name when header is absent", () => {
      const payload = JSON.stringify({
        meta: { event_name: "subscription_updated" },
        data: { id: "sub_456" },
      });

      const event = lemonsqueezy.parse({}, payload);
      expect(event.type).toBe("subscription_updated");
    });

    it("throws on invalid JSON", () => {
      expect(() =>
        lemonsqueezy.parse({ "x-event-name": "order_created" }, "not-json"),
      ).toThrow(WebhookParseError);
    });
  });
});
