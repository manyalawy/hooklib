import { describe, it, expect } from "vitest";
import { generateKeyPairSync, sign } from "node:crypto";
import { discord } from "../../src/providers/discord/index.js";
import { WebhookVerificationError, WebhookParseError } from "../../src/core/errors.js";

// Generate an Ed25519 key pair for testing
const { publicKey, privateKey } = generateKeyPairSync("ed25519");

// Export the public key as DER-encoded SPKI and convert to hex (what Discord provides)
const publicKeyHex = publicKey.export({ type: "spki", format: "der" }).toString("hex");

function signDiscord(timestamp: string, body: string): string {
  const signedContent = timestamp + body;
  const signature = sign(null, Buffer.from(signedContent), privateKey);
  return signature.toString("hex");
}

describe("discord provider", () => {
  it("has correct name", () => {
    expect(discord.name).toBe("discord");
  });

  describe("verify", () => {
    it("succeeds with valid Ed25519 signature", () => {
      const timestamp = "1706140800";
      const body = '{"type":1}';
      const sig = signDiscord(timestamp, body);

      expect(() =>
        discord.verify(
          publicKeyHex,
          {
            "x-signature-ed25519": sig,
            "x-signature-timestamp": timestamp,
          },
          body,
        ),
      ).not.toThrow();
    });

    it("throws on missing x-signature-ed25519 header", () => {
      expect(() =>
        discord.verify(
          publicKeyHex,
          { "x-signature-timestamp": "12345" },
          "body",
        ),
      ).toThrow(WebhookVerificationError);
    });

    it("throws on missing x-signature-timestamp header", () => {
      expect(() =>
        discord.verify(
          publicKeyHex,
          { "x-signature-ed25519": "abc" },
          "body",
        ),
      ).toThrow(WebhookVerificationError);
    });

    it("throws on invalid signature", () => {
      expect(() =>
        discord.verify(
          publicKeyHex,
          {
            "x-signature-ed25519": "a".repeat(128),
            "x-signature-timestamp": "12345",
          },
          "body",
        ),
      ).toThrow(WebhookVerificationError);
    });
  });

  describe("parse", () => {
    it("parses a PING interaction (type 1)", () => {
      const payload = JSON.stringify({ type: 1, id: "int_001" });

      const event = discord.parse(
        { "x-signature-timestamp": "1706140800" },
        payload,
      );
      expect(event.type).toBe("PING");
      expect(event.id).toBe("int_001");
      expect(event.timestamp).toBeInstanceOf(Date);
    });

    it("parses an APPLICATION_COMMAND interaction (type 2)", () => {
      const payload = JSON.stringify({
        type: 2,
        id: "int_002",
        d: { name: "test-command" },
      });

      const event = discord.parse(
        { "x-signature-timestamp": "1706140800" },
        payload,
      );
      expect(event.type).toBe("APPLICATION_COMMAND");
      expect(event.data).toEqual(
        expect.objectContaining({ name: "test-command" }),
      );
    });

    it("parses a gateway-style event with t field", () => {
      const payload = JSON.stringify({
        t: "MESSAGE_CREATE",
        d: { content: "Hello", channel_id: "ch_1" },
        id: "evt_003",
      });

      const event = discord.parse({}, payload);
      expect(event.type).toBe("MESSAGE_CREATE");
      expect(event.data).toEqual(
        expect.objectContaining({ content: "Hello" }),
      );
    });

    it("throws on invalid JSON", () => {
      expect(() => discord.parse({}, "not-json")).toThrow(WebhookParseError);
    });
  });
});
