import { describe, it, expect } from "vitest";
import { postmark } from "../../src/providers/postmark/index.js";
import { WebhookVerificationError, WebhookParseError } from "../../src/core/errors.js";

const SECRET = "unused_postmark_secret";

describe("postmark provider", () => {
  it("has correct name", () => {
    expect(postmark.name).toBe("postmark");
  });

  describe("verify", () => {
    it("succeeds with valid body and json content type", () => {
      expect(() =>
        postmark.verify(
          SECRET,
          { "content-type": "application/json" },
          '{"RecordType":"Delivery"}',
        ),
      ).not.toThrow();
    });

    it("succeeds when content-type header is absent (no strict check)", () => {
      expect(() =>
        postmark.verify(SECRET, {}, '{"RecordType":"Delivery"}'),
      ).not.toThrow();
    });

    it("throws on empty body", () => {
      expect(() =>
        postmark.verify(
          SECRET,
          { "content-type": "application/json" },
          "",
        ),
      ).toThrow(WebhookVerificationError);
    });

    it("throws on non-json content type", () => {
      expect(() =>
        postmark.verify(
          SECRET,
          { "content-type": "text/plain" },
          '{"RecordType":"Delivery"}',
        ),
      ).toThrow(WebhookVerificationError);
    });
  });

  describe("parse", () => {
    it("parses a Delivery event", () => {
      const payload = JSON.stringify({
        RecordType: "Delivery",
        MessageID: "msg_pm_001",
        Recipient: "user@example.com",
        DeliveredAt: "2024-01-25T10:00:00Z",
      });

      const event = postmark.parse({}, payload);
      expect(event.type).toBe("Delivery");
      expect(event.data).toEqual(
        expect.objectContaining({ Recipient: "user@example.com" }),
      );
      expect(event.id).toBe("msg_pm_001");
    });

    it("defaults to unknown when RecordType is absent", () => {
      const payload = JSON.stringify({ MessageID: "msg_pm_002" });

      const event = postmark.parse({}, payload);
      expect(event.type).toBe("unknown");
    });

    it("throws on invalid JSON", () => {
      expect(() => postmark.parse({}, "not-json")).toThrow(WebhookParseError);
    });
  });
});
