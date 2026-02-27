import { createWebhookHandler } from "../core/verify.js";
import type { WebhookEvent, WebhookProvider } from "../core/types.js";

export interface FastifyAdapterOptions<
  TEventMap extends Record<string, unknown>,
> {
  secret: string;
  onEvent: (event: WebhookEvent<TEventMap>) => void | Promise<void>;
  onError?: (error: unknown, reply: FastifyReply) => void;
}

interface FastifyRequest {
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  rawBody?: string;
}

interface FastifyReply {
  status(code: number): FastifyReply;
  code(statusCode: number): FastifyReply;
  send(body?: unknown): void;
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

function getRawBody(req: FastifyRequest): string {
  if (typeof req.rawBody === "string") return req.rawBody;
  if (typeof req.body === "string") return req.body;
  if (Buffer.isBuffer(req.body)) return (req.body as Buffer).toString("utf8");
  if (typeof req.body === "object" && req.body !== null) {
    return JSON.stringify(req.body);
  }
  throw new Error(
    "Unable to get raw body from request. " +
      "Enable rawBody in Fastify config: fastify.addContentTypeParser('application/json', { parseAs: 'string' }, ...)",
  );
}

/**
 * Create a Fastify route handler for webhook verification.
 *
 * @example
 * ```ts
 * import { fastifyAdapter } from "hookkit/adapters/fastify";
 * import { stripe } from "hookkit/providers/stripe";
 *
 * fastify.post("/webhooks/stripe",
 *   fastifyAdapter(stripe, {
 *     secret: process.env.STRIPE_WEBHOOK_SECRET!,
 *     onEvent: async (event) => {
 *       console.log(event.type, event.data);
 *     },
 *   })
 * );
 * ```
 */
export function fastifyAdapter<TEventMap extends Record<string, unknown>>(
  provider: WebhookProvider<TEventMap>,
  options: FastifyAdapterOptions<TEventMap>,
): (req: FastifyRequest, reply: FastifyReply) => Promise<void> {
  const handler = createWebhookHandler(provider, { secret: options.secret });

  return async (req: FastifyRequest, reply: FastifyReply) => {
    try {
      const rawBody = getRawBody(req);
      const headers = flattenHeaders(req.headers);
      const event = handler.verifyAndParse(headers, rawBody);
      await options.onEvent(event);
      reply.code(200).send({ received: true });
    } catch (error) {
      if (options.onError) {
        options.onError(error, reply);
      } else {
        reply.code(400).send({
          error: error instanceof Error ? error.message : "Webhook verification failed",
        });
      }
    }
  };
}
