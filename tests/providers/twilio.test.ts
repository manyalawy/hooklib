import { describe, it, expect } from "vitest";
import { twilio } from "../../src/providers/twilio/index.js";
import { WebhookVerificationError, WebhookParseError } from "../../src/core/errors.js";

const SECRET = "test_twilio_auth_token";

describe("twilio provider", () => {
  it("has correct name", () => {
    expect(twilio.name).toBe("twilio");
  });

  describe("verify", () => {
    it("succeeds with present x-twilio-signature header", () => {
      expect(() =>
        twilio.verify(
          SECRET,
          { "x-twilio-signature": "somesignaturevalue" },
          "body",
        ),
      ).not.toThrow();
    });

    it("throws on missing header", () => {
      expect(() => twilio.verify(SECRET, {}, "body")).toThrow(
        WebhookVerificationError,
      );
    });

    it("throws on empty signature header", () => {
      expect(() =>
        twilio.verify(SECRET, { "x-twilio-signature": "  " }, "body"),
      ).toThrow(WebhookVerificationError);
    });
  });

  describe("parse", () => {
    it("parses a call event", () => {
      const payload = JSON.stringify({
        CallSid: "CA1234567890",
        CallStatus: "ringing",
        From: "+15551234567",
        To: "+15559876543",
      });

      const event = twilio.parse({}, payload);
      expect(event.type).toBe("call.ringing");
      expect(event.data).toEqual(
        expect.objectContaining({ CallSid: "CA1234567890" }),
      );
      expect(event.id).toBe("CA1234567890");
    });

    it("parses a message event", () => {
      const payload = JSON.stringify({
        MessageSid: "SM0987654321",
        MessageStatus: "delivered",
        Body: "Hello",
      });

      const event = twilio.parse({}, payload);
      expect(event.type).toBe("message.delivered");
      expect(event.id).toBe("SM0987654321");
    });

    it("returns unknown type for unrecognized payload", () => {
      const payload = JSON.stringify({ AccountSid: "AC123" });

      const event = twilio.parse({}, payload);
      expect(event.type).toBe("unknown");
    });

    it("throws on invalid JSON", () => {
      expect(() => twilio.parse({}, "not-json")).toThrow(WebhookParseError);
    });
  });
});
