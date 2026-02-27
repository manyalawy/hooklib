# Contributing to stay-hooked

Thanks for your interest in contributing! This guide explains how to add a new webhook provider.

## How to Add a Provider

Each provider lives in its own directory under `src/providers/` and consists of three files:

```
src/providers/your-provider/
├── types.ts    # Event type definitions
├── verify.ts   # Signature verification logic
└── index.ts    # Provider export (implements WebhookProvider)
```

### Step 1: Create the types

Define an event map and payload interfaces in `types.ts`:

```ts
// src/providers/your-provider/types.ts

export interface YourProviderEventMap {
  "event.created": YourResource;
  "event.updated": YourResource;
  [key: string]: unknown; // Allow unknown event types
}

export interface YourResource {
  id: string;
  name: string;
  [key: string]: unknown;
}
```

The `[key: string]: unknown` index signature is required so that unknown event types don't cause type errors.

### Step 2: Implement verification

Create the signature verification function in `verify.ts`:

```ts
// src/providers/your-provider/verify.ts
import { computeHmac, secureCompare } from "../../core/crypto.js";
import { WebhookVerificationError } from "../../core/errors.js";

export function verifyYourProviderSignature(
  secret: string,
  headers: Record<string, string>,
  rawBody: string,
): void {
  const signature = headers["x-your-provider-signature"];
  if (!signature) {
    throw new WebhookVerificationError(
      "your-provider",
      "Missing x-your-provider-signature header",
      "MISSING_HEADER",
    );
  }

  const expected = computeHmac("sha256", secret, rawBody);
  const received = Buffer.from(signature, "hex"); // or "base64"

  if (!secureCompare(expected, received)) {
    throw new WebhookVerificationError(
      "your-provider",
      "Signature mismatch",
      "SIGNATURE_MISMATCH",
    );
  }
}
```

Available crypto helpers:
- `computeHmac(algorithm, secret, data)` — returns a Buffer
- `secureCompare(a, b)` — timing-safe Buffer comparison
- `hmacSha256Hex(secret, data)` — HMAC-SHA256 as hex string
- `hmacSha256Base64(secret, data)` — HMAC-SHA256 as base64 string

Always use `secureCompare` for signature comparison to prevent timing attacks.

### Step 3: Create the provider

Wire everything together in `index.ts`:

```ts
// src/providers/your-provider/index.ts
import type { WebhookEvent, WebhookProvider } from "../../core/types.js";
import { WebhookParseError } from "../../core/errors.js";
import { verifyYourProviderSignature } from "./verify.js";
import type { YourProviderEventMap } from "./types.js";

export type { YourProviderEventMap } from "./types.js";

export const yourProvider: WebhookProvider<YourProviderEventMap> = {
  name: "your-provider",

  verify(secret, headers, rawBody) {
    verifyYourProviderSignature(secret, headers, rawBody);
  },

  parse(_headers, rawBody): WebhookEvent<YourProviderEventMap> {
    try {
      const body = JSON.parse(rawBody);
      return {
        type: body.type ?? body.event_type,
        data: body.data ?? body,
        raw: body,
        id: body.id,
        timestamp: body.created_at ? new Date(body.created_at) : undefined,
      };
    } catch {
      throw new WebhookParseError("your-provider", "Invalid JSON payload");
    }
  },
};
```

### Step 4: Register the entry point

Add your provider to `tsup.config.ts`:

```ts
const providers = [
  // ... existing providers
  "your-provider",
];
```

### Step 5: Write tests

Create `tests/providers/your-provider.test.ts`:

```ts
import { describe, it, expect } from "vitest";
import { createHmac } from "node:crypto";
import { yourProvider } from "../../src/providers/your-provider/index.js";
import { WebhookVerificationError } from "../../src/core/errors.js";

const SECRET = "test_secret";

describe("your-provider", () => {
  it("verifies valid signature", () => {
    const body = '{"type":"event.created","data":{}}';
    const sig = createHmac("sha256", SECRET)
      .update(body, "utf8")
      .digest("hex");

    expect(() =>
      yourProvider.verify(SECRET, { "x-your-provider-signature": sig }, body),
    ).not.toThrow();
  });

  it("rejects invalid signature", () => {
    expect(() =>
      yourProvider.verify(SECRET, { "x-your-provider-signature": "bad" }, "{}"),
    ).toThrow(WebhookVerificationError);
  });

  it("parses event correctly", () => {
    const event = yourProvider.parse({}, '{"type":"event.created","data":{"id":"1"}}');
    expect(event.type).toBe("event.created");
    expect(event.data).toEqual({ id: "1" });
  });
});
```

### Step 6: Run checks

```bash
npm run typecheck   # Verify types
npm test            # Run all tests
npm run build       # Verify build
```

## Guidelines

- **Zero dependencies** — only use Node.js built-in modules (`node:crypto`)
- **Always use timing-safe comparison** for signature verification
- **Include `[key: string]: unknown`** on event maps and payload interfaces
- **Use `.js` extensions** in all imports (ESM requirement)
- **Prefix unused parameters** with `_` (e.g., `_headers`)
- **Document the verification scheme** in JSDoc comments on the provider export
- **Reference official docs** when implementing verification logic

## Development

```bash
git clone https://github.com/manyalawy/stay-hooked
cd stay-hooked
npm install
npm test            # Run tests
npm run typecheck   # Type check
npm run build       # Build ESM + CJS
```
