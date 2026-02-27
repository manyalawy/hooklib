import { createWebhookHandler } from "../core/verify.js";
import type { WebhookEvent, WebhookProvider } from "../core/types.js";

/**
 * Options for the Express adapter.
 */
export interface ExpressAdapterOptions<
  TEventMap extends Record<string, unknown>,
> {
  /** The webhook signing secret */
  secret: string;
  /** Callback invoked with the verified and parsed event */
  onEvent: (event: WebhookEvent<TEventMap>) => void | Promise<void>;
  /** Optional error handler. If not provided, responds with 400. */
  onError?: (error: unknown, res: ExpressResponse) => void;
}

interface ExpressRequest {
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  rawBody?: string | Buffer;
  /** Express sometimes stores raw body here when using body-parser with verify */
  [key: string]: unknown;
}

interface ExpressResponse {
  status(code: number): ExpressResponse;
  json(body: unknown): void;
  send(body?: unknown): void;
}

/**
 * Get the raw body string from an Express request.
 * Supports common patterns for raw body access.
 */
function getRawBody(req: ExpressRequest): string {
  if (typeof req.rawBody === "string") return req.rawBody;
  if (Buffer.isBuffer(req.rawBody)) return req.rawBody.toString("utf8");
  if (typeof req.body === "string") return req.body;
  if (Buffer.isBuffer(req.body)) return (req.body as Buffer).toString("utf8");
  if (typeof req.body === "object" && req.body !== null) {
    return JSON.stringify(req.body);
  }
  throw new Error(
    "Unable to get raw body from request. " +
      "Ensure you're using a raw body parser (e.g., express.raw({ type: 'application/json' }))",
  );
}

/**
 * Flatten Express headers (which can be string | string[] | undefined) to Record<string, string>.
 */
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
 * Create an Express middleware/route handler for webhook verification.
 *
 * @example
 * ```ts
 * import { expressAdapter } from "hookkit/adapters/express";
 * import { stripe } from "hookkit/providers/stripe";
 *
 * app.post("/webhooks/stripe",
 *   expressAdapter(stripe, {
 *     secret: process.env.STRIPE_WEBHOOK_SECRET!,
 *     onEvent: async (event) => {
 *       console.log(event.type, event.data);
 *     },
 *   })
 * );
 * ```
 */
export function expressAdapter<TEventMap extends Record<string, unknown>>(
  provider: WebhookProvider<TEventMap>,
  options: ExpressAdapterOptions<TEventMap>,
): (req: ExpressRequest, res: ExpressResponse) => Promise<void> {
  const handler = createWebhookHandler(provider, { secret: options.secret });

  return async (req: ExpressRequest, res: ExpressResponse) => {
    try {
      const rawBody = getRawBody(req);
      const headers = flattenHeaders(req.headers);
      const event = handler.verifyAndParse(headers, rawBody);
      await options.onEvent(event);
      res.status(200).json({ received: true });
    } catch (error) {
      if (options.onError) {
        options.onError(error, res);
      } else {
        res.status(400).json({
          error: error instanceof Error ? error.message : "Webhook verification failed",
        });
      }
    }
  };
}
