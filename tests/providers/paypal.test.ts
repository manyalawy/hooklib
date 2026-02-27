import { describe, it, expect } from "vitest";
import { paypal } from "../../src/providers/paypal/index.js";
import { WebhookVerificationError, WebhookParseError } from "../../src/core/errors.js";

const WEBHOOK_ID = "WH-1234567890";

describe("paypal provider", () => {
  it("has correct name", () => {
    expect(paypal.name).toBe("paypal");
  });

  describe("verify", () => {
    it("succeeds with valid headers and matching webhook ID", () => {
      const headers = {
        "paypal-webhook-id": WEBHOOK_ID,
        "paypal-transmission-id": "tx-abc-123",
        "paypal-transmission-time": "2024-01-01T00:00:00Z",
        "paypal-transmission-sig": "somesignature",
      };

      expect(() =>
        paypal.verify(WEBHOOK_ID, headers, '{"event_type":"PAYMENT.SALE.COMPLETED"}'),
      ).not.toThrow();
    });

    it("throws on missing paypal-webhook-id header", () => {
      const headers = {
        "paypal-transmission-id": "tx-abc-123",
        "paypal-transmission-time": "2024-01-01T00:00:00Z",
        "paypal-transmission-sig": "somesignature",
      };

      expect(() => paypal.verify(WEBHOOK_ID, headers, "body")).toThrow(
        WebhookVerificationError,
      );
    });

    it("throws on missing paypal-transmission-id header", () => {
      const headers = {
        "paypal-webhook-id": WEBHOOK_ID,
        "paypal-transmission-time": "2024-01-01T00:00:00Z",
        "paypal-transmission-sig": "somesignature",
      };

      expect(() => paypal.verify(WEBHOOK_ID, headers, "body")).toThrow(
        WebhookVerificationError,
      );
    });

    it("throws on webhook ID mismatch", () => {
      const headers = {
        "paypal-webhook-id": "WH-WRONG-ID",
        "paypal-transmission-id": "tx-abc-123",
        "paypal-transmission-time": "2024-01-01T00:00:00Z",
        "paypal-transmission-sig": "somesignature",
      };

      expect(() => paypal.verify(WEBHOOK_ID, headers, "body")).toThrow(
        WebhookVerificationError,
      );
    });
  });

  describe("parse", () => {
    it("parses a valid PayPal event", () => {
      const payload = JSON.stringify({
        id: "WH-EVT-123",
        event_type: "PAYMENT.SALE.COMPLETED",
        create_time: "2024-01-15T10:00:00Z",
        resource: {
          id: "sale_001",
          amount: { total: "10.00", currency: "USD" },
        },
      });

      const event = paypal.parse({}, payload);
      expect(event.type).toBe("PAYMENT.SALE.COMPLETED");
      expect(event.data).toEqual(
        expect.objectContaining({ id: "sale_001" }),
      );
      expect(event.id).toBe("WH-EVT-123");
      expect(event.timestamp).toBeInstanceOf(Date);
    });

    it("throws on invalid JSON", () => {
      expect(() => paypal.parse({}, "not-json")).toThrow(WebhookParseError);
    });
  });
});
