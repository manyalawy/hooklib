import { describe, it, expect } from "vitest";
import { gitlab } from "../../src/providers/gitlab/index.js";
import { WebhookVerificationError, WebhookParseError } from "../../src/core/errors.js";

const SECRET = "test_gitlab_token";

describe("gitlab provider", () => {
  it("has correct name", () => {
    expect(gitlab.name).toBe("gitlab");
  });

  describe("verify", () => {
    it("succeeds with matching token", () => {
      expect(() =>
        gitlab.verify(SECRET, { "x-gitlab-token": SECRET }, "body"),
      ).not.toThrow();
    });

    it("throws on missing header", () => {
      expect(() => gitlab.verify(SECRET, {}, "body")).toThrow(
        WebhookVerificationError,
      );
    });

    it("throws on token mismatch", () => {
      expect(() =>
        gitlab.verify(SECRET, { "x-gitlab-token": "wrong_token" }, "body"),
      ).toThrow(WebhookVerificationError);
    });
  });

  describe("parse", () => {
    it("parses a push event and normalizes type", () => {
      const payload = JSON.stringify({
        ref: "refs/heads/main",
        commits: [{ id: "abc123" }],
      });

      const event = gitlab.parse(
        { "x-gitlab-event": "Push Hook" },
        payload,
      );
      expect(event.type).toBe("push");
      expect(event.data).toEqual(
        expect.objectContaining({ ref: "refs/heads/main" }),
      );
    });

    it("passes through unknown event types as-is", () => {
      const payload = JSON.stringify({ action: "test" });

      const event = gitlab.parse(
        { "x-gitlab-event": "Custom Hook" },
        payload,
      );
      expect(event.type).toBe("Custom Hook");
    });

    it("throws on missing x-gitlab-event header", () => {
      expect(() => gitlab.parse({}, '{"a":"b"}')).toThrow(WebhookParseError);
    });

    it("throws on invalid JSON", () => {
      expect(() =>
        gitlab.parse({ "x-gitlab-event": "Push Hook" }, "not-json"),
      ).toThrow(WebhookParseError);
    });
  });
});
