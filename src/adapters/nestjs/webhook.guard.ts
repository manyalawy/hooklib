import { normalizeHeaders } from "../../core/verify.js";
import type { WebhookProvider } from "../../core/types.js";

/**
 * Metadata key used to store the provider on the request.
 */
export const WEBHOOK_EVENT_KEY = "__hookkit_webhook_event__";
export const WEBHOOK_PROVIDER_KEY = "__hookkit_provider__";
export const WEBHOOK_SECRET_KEY = "__hookkit_secret__";

/**
 * Configuration for the WebhookGuard.
 */
export interface WebhookGuardConfig {
  provider: WebhookProvider;
  secret: string;
}

/**
 * NestJS-compatible guard interface.
 */
interface ExecutionContext {
  switchToHttp(): {
    getRequest(): NestRequest;
  };
}

interface NestRequest {
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  rawBody?: string | Buffer;
  [key: string]: unknown;
}

function getRawBody(req: NestRequest): string {
  if (typeof req.rawBody === "string") return req.rawBody;
  if (Buffer.isBuffer(req.rawBody)) return req.rawBody.toString("utf8");
  if (typeof req.body === "string") return req.body;
  if (Buffer.isBuffer(req.body)) return (req.body as Buffer).toString("utf8");
  if (typeof req.body === "object" && req.body !== null) {
    return JSON.stringify(req.body);
  }
  throw new Error("Unable to get raw body from NestJS request");
}

function flattenHeaders(
  headers: Record<string, string | string[] | undefined>,
): Record<string, string> {
  const flat: Record<string, string> = {};
  for (const [key, value] of Object.entries(headers)) {
    if (typeof value === "string") {
      flat[key] = value;
    } else if (Array.isArray(value)) {
      flat[key] = value[0];
    }
  }
  return flat;
}

/**
 * Create a NestJS guard that verifies and parses webhook events.
 * The parsed event is attached to the request object and can be
 * retrieved using the `@WebhookEvent()` decorator.
 *
 * @example
 * ```ts
 * import { createWebhookGuard } from "hookkit/adapters/nestjs";
 * import { stripe } from "hookkit/providers/stripe";
 *
 * const StripeWebhookGuard = createWebhookGuard({
 *   provider: stripe,
 *   secret: process.env.STRIPE_WEBHOOK_SECRET!,
 * });
 *
 * @Controller("webhooks")
 * export class WebhooksController {
 *   @Post("stripe")
 *   @UseGuards(StripeWebhookGuard)
 *   handleStripe(@WebhookEvent() event) {
 *     console.log(event.type, event.data);
 *   }
 * }
 * ```
 */
export function createWebhookGuard(config: WebhookGuardConfig) {
  return class WebhookGuard {
    canActivate(context: ExecutionContext): boolean {
      const req = context.switchToHttp().getRequest();
      const rawBody = getRawBody(req);
      const headers = normalizeHeaders(flattenHeaders(req.headers));

      config.provider.verify(config.secret, headers, rawBody);
      const event = config.provider.parse(headers, rawBody);

      req[WEBHOOK_EVENT_KEY] = event;
      return true;
    }
  };
}
