import { describe, it, expect } from "vitest";
import { sendgrid } from "../../src/providers/sendgrid/index.js";
import { WebhookVerificationError, WebhookParseError } from "../../src/core/errors.js";

const SECRET = "test_sendgrid_verification_key";

describe("sendgrid provider", () => {
  it("has correct name", () => {
    expect(sendgrid.name).toBe("sendgrid");
  });

  describe("verify", () => {
    it("succeeds with both required headers present", () => {
      expect(() =>
        sendgrid.verify(
          SECRET,
          {
            "x-twilio-email-event-webhook-signature": "somesig",
            "x-twilio-email-event-webhook-timestamp": "1706140800",
          },
          "body",
        ),
      ).not.toThrow();
    });

    it("throws on missing signature header", () => {
      expect(() =>
        sendgrid.verify(
          SECRET,
          { "x-twilio-email-event-webhook-timestamp": "1706140800" },
          "body",
        ),
      ).toThrow(WebhookVerificationError);
    });

    it("throws on missing timestamp header", () => {
      expect(() =>
        sendgrid.verify(
          SECRET,
          { "x-twilio-email-event-webhook-signature": "somesig" },
          "body",
        ),
      ).toThrow(WebhookVerificationError);
    });
  });

  describe("parse", () => {
    it("parses a batch of SendGrid events", () => {
      const payload = JSON.stringify([
        {
          event: "delivered",
          sg_event_id: "sg_evt_001",
          timestamp: 1706140800,
          email: "user@example.com",
        },
        {
          event: "open",
          sg_event_id: "sg_evt_002",
          timestamp: 1706140900,
        },
      ]);

      const event = sendgrid.parse(
        { "x-twilio-email-event-webhook-timestamp": "1706140800" },
        payload,
      );
      expect(event.type).toBe("delivered");
      expect(event.data).toEqual(
        expect.objectContaining({ sg_event_id: "sg_evt_001" }),
      );
      expect(event.id).toBe("sg_evt_001");
      expect(event.timestamp).toBeInstanceOf(Date);
      // raw should be the full array
      expect(Array.isArray(event.raw)).toBe(true);
      expect(event.raw).toHaveLength(2);
    });

    it("parses a single event object (not array)", () => {
      const payload = JSON.stringify({
        event: "bounce",
        sg_event_id: "sg_evt_003",
      });

      const event = sendgrid.parse({}, payload);
      expect(event.type).toBe("bounce");
      expect(event.id).toBe("sg_evt_003");
    });

    it("throws on invalid JSON", () => {
      expect(() => sendgrid.parse({}, "not-json")).toThrow(WebhookParseError);
    });
  });
});
