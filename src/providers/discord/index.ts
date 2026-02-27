import type { WebhookEvent, WebhookProvider } from "../../core/types.js";
import { WebhookParseError } from "../../core/errors.js";
import { verifyDiscordSignature } from "./verify.js";
import type { DiscordEventMap } from "./types.js";

export type { DiscordEventMap } from "./types.js";

/**
 * Discord interaction type to event name mapping.
 */
const DISCORD_INTERACTION_TYPES: Record<number, string> = {
  1: "PING",
  2: "APPLICATION_COMMAND",
  3: "MESSAGE_COMPONENT",
  4: "APPLICATION_COMMAND_AUTOCOMPLETE",
  5: "MODAL_SUBMIT",
};

/**
 * Discord webhook provider.
 *
 * Discord uses Ed25519 for signature verification.
 * Headers: x-signature-ed25519 (hex signature), x-signature-timestamp.
 * The "secret" is the application's public key.
 */
export const discord: WebhookProvider<DiscordEventMap> = {
  name: "discord",

  verify(
    secret: string,
    headers: Record<string, string>,
    rawBody: string,
  ): void {
    verifyDiscordSignature(secret, headers, rawBody);
  },

  parse(
    headers: Record<string, string>,
    rawBody: string,
  ): WebhookEvent<DiscordEventMap> {
    try {
      const body = JSON.parse(rawBody);

      // Discord uses a numeric `type` field for interactions
      // and a `t` field for gateway-style event names
      const eventType: string =
        body.t ??
        DISCORD_INTERACTION_TYPES[body.type] ??
        `TYPE_${body.type}`;

      return {
        type: eventType,
        data: body.d ?? body,
        raw: body,
        id: body.id,
        timestamp: headers["x-signature-timestamp"]
          ? new Date(
              parseInt(headers["x-signature-timestamp"], 10) * 1000,
            )
          : undefined,
      };
    } catch {
      throw new WebhookParseError("discord", "Invalid JSON payload");
    }
  },
};
