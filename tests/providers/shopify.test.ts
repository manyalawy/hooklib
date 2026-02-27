import { describe, it, expect } from "vitest";
import { createHmac } from "node:crypto";
import { shopify } from "../../src/providers/shopify/index.js";
import { WebhookVerificationError, WebhookParseError } from "../../src/core/errors.js";

const SECRET = "shopify_test_secret";

function sign(secret: string, body: string): string {
  return createHmac("sha256", secret).update(body, "utf8").digest("base64");
}

describe("shopify provider", () => {
  it("has correct name", () => {
    expect(shopify.name).toBe("shopify");
  });

  describe("verify", () => {
    it("succeeds with valid base64 HMAC", () => {
      const body = '{"id":1}';
      const sig = sign(SECRET, body);
      expect(() =>
        shopify.verify(
          SECRET,
          { "x-shopify-hmac-sha256": sig },
          body,
        ),
      ).not.toThrow();
    });

    it("throws on missing header", () => {
      expect(() => shopify.verify(SECRET, {}, "body")).toThrow(
        WebhookVerificationError,
      );
    });

    it("throws on wrong signature", () => {
      expect(() =>
        shopify.verify(
          SECRET,
          { "x-shopify-hmac-sha256": "badsig==" },
          "body",
        ),
      ).toThrow(WebhookVerificationError);
    });
  });

  describe("parse", () => {
    it("parses order event", () => {
      const body = JSON.stringify({ id: 123, total_price: "99.99" });
      const event = shopify.parse(
        {
          "x-shopify-topic": "orders/create",
          "x-shopify-webhook-id": "wh-456",
        },
        body,
      );

      expect(event.type).toBe("orders/create");
      expect(event.data).toEqual(
        expect.objectContaining({ id: 123, total_price: "99.99" }),
      );
      expect(event.id).toBe("wh-456");
    });

    it("throws on missing topic header", () => {
      expect(() => shopify.parse({}, '{"a":1}')).toThrow(WebhookParseError);
    });
  });
});
