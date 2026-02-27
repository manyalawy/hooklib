import { describe, it, expect } from "vitest";
import { jira } from "../../src/providers/jira/index.js";
import { WebhookVerificationError, WebhookParseError } from "../../src/core/errors.js";

const SECRET = "test-webhook-identifier";

describe("jira provider", () => {
  it("has correct name", () => {
    expect(jira.name).toBe("jira");
  });

  describe("verify", () => {
    it("succeeds with matching identifier", () => {
      expect(() =>
        jira.verify(
          SECRET,
          { "x-atlassian-webhook-identifier": SECRET },
          "body",
        ),
      ).not.toThrow();
    });

    it("throws on missing header", () => {
      expect(() => jira.verify(SECRET, {}, "body")).toThrow(
        WebhookVerificationError,
      );
    });

    it("throws on identifier mismatch", () => {
      expect(() =>
        jira.verify(
          SECRET,
          { "x-atlassian-webhook-identifier": "wrong-id" },
          "body",
        ),
      ).toThrow(WebhookVerificationError);
    });
  });

  describe("parse", () => {
    it("parses a valid Jira event", () => {
      const payload = JSON.stringify({
        webhookEvent: "jira:issue_created",
        timestamp: 1706140800000,
        issue: {
          id: "10001",
          key: "PROJ-42",
          fields: { summary: "Test issue" },
        },
      });

      const event = jira.parse({}, payload);
      expect(event.type).toBe("jira:issue_created");
      expect(event.data).toEqual(
        expect.objectContaining({ webhookEvent: "jira:issue_created" }),
      );
      expect(event.timestamp).toBeInstanceOf(Date);
    });

    it("throws on missing webhookEvent field", () => {
      const payload = JSON.stringify({ issue: { id: "10001" } });

      expect(() => jira.parse({}, payload)).toThrow(WebhookParseError);
    });

    it("throws on invalid JSON", () => {
      expect(() => jira.parse({}, "not-json")).toThrow(WebhookParseError);
    });
  });
});
