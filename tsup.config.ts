import { defineConfig } from "tsup";

const providers = [
  "stripe",
  "github",
  "shopify",
  "paypal",
  "square",
  "paddle",
  "lemonsqueezy",
  "gitlab",
  "bitbucket",
  "linear",
  "jira",
  "slack",
  "discord",
  "twilio",
  "sendgrid",
  "postmark",
  "resend",
  "clerk",
  "svix",
];

const adapters = ["express", "fastify", "nextjs", "hono", "nestjs"];

export default defineConfig({
  entry: [
    "src/index.ts",
    ...providers.map((p) => `src/providers/${p}/index.ts`),
    ...adapters.map((a) => `src/adapters/${a}.ts`),
    "src/adapters/nestjs/index.ts",
  ],
  format: ["esm", "cjs"],
  dts: true,
  splitting: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  outDir: "dist",
});
