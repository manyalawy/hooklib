import { describe, it, expect } from "vitest";
import { createHmac } from "node:crypto";
import { square } from "../../src/providers/square/index.js";
import { WebhookVerificationError, WebhookParseError } from "../../src/core/errors.js";

const SECRET = "test_square_signature_key";

function sign(secret: string, body: string): string {
  return createHmac("sha256", secret).update(body, "utf8").digest("base64");
}

describe("square provider", () => {
  it("has correct name", () => {
    expect(square.name).toBe("square");
  });

  describe("verify", () => {
    it("succeeds with valid signature", () => {
      const body = '{"type":"payment.created"}';
      const sig = sign(SECRET, body);

      expect(() =>
        square.verify(SECRET, { "x-square-hmacsha256-signature": sig }, body),
      ).not.toThrow();
    });

    it("throws on missing header", () => {
      expect(() => square.verify(SECRET, {}, "body")).toThrow(
        WebhookVerificationError,
      );
    });

    it("throws on signature mismatch", () => {
      const badSig = sign("wrong_secret", "body");

      expect(() =>
        square.verify(SECRET, { "x-square-hmacsha256-signature": badSig }, "body"),
      ).toThrow(WebhookVerificationError);
    });
  });

  describe("parse", () => {
    it("parses a valid Square event", () => {
      const payload = JSON.stringify({
        type: "payment.created",
        event_id: "evt_sq_001",
        created_at: "2024-03-01T12:00:00Z",
        data: {
          object: {
            payment: { id: "pay_123", amount_money: { amount: 500 } },
          },
        },
      });

      const event = square.parse({}, payload);
      expect(event.type).toBe("payment.created");
      expect(event.data).toEqual(
        expect.objectContaining({ payment: expect.any(Object) }),
      );
      expect(event.id).toBe("evt_sq_001");
      expect(event.timestamp).toBeInstanceOf(Date);
    });

    it("throws on invalid JSON", () => {
      expect(() => square.parse({}, "not-json")).toThrow(WebhookParseError);
    });
  });
});
