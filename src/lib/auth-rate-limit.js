import { createHash } from "node:crypto";
import { isIP } from "node:net";
import { isVirtualDatabase } from "./database-mode";
import { prisma } from "./prisma";

const windowMs = 10 * 60 * 1000;
const memory = globalThis.__maryenbAuthLimits ??= { window: 0, counts: new Map() };
let lastCleanup = 0;

async function take(key, limit, expiresAt, virtual) {
  if (virtual) {
    if (memory.window !== expiresAt) {
      memory.window = expiresAt;
      memory.counts.clear();
    }
    const count = memory.counts.get(key) ?? 0;
    if (count >= limit) return false;
    memory.counts.set(key, count + 1);
    return true;
  }

  const rows = await prisma.$queryRaw`
    INSERT INTO "AuthRateLimit" ("key", "count", "expiresAt")
    VALUES (${key}, 1, to_timestamp(${expiresAt / 1000}::double precision) AT TIME ZONE 'UTC')
    ON CONFLICT ("key") DO UPDATE SET "count" = "AuthRateLimit"."count" + 1
    WHERE "AuthRateLimit"."count" < ${limit}
    RETURNING "count"
  `;
  return rows.length > 0;
}

export async function authRetryAfter(request, action, email) {
  const now = Date.now();
  const expiresAt = (Math.floor(now / windowMs) + 1) * windowMs;
  const retryAfter = Math.ceil((expiresAt - now) / 1000);
  const virtual = isVirtualDatabase();
  const header = virtual ? "" : process.env.AUTH_CLIENT_IP_HEADER?.trim();
  const address = header && /^[a-z0-9-]+$/i.test(header) ? request.headers.get(header)?.trim() : "";
  const hasAddress = isIP(address || "") > 0;
  const bucket = (scope, value) => createHash("sha256").update(`${expiresAt}:${action}:${scope}:${value}`).digest("hex");

  if (!virtual && lastCleanup !== expiresAt) {
    lastCleanup = expiresAt;
    try {
      await prisma.$transaction([
        prisma.authRateLimit.deleteMany({ where: { expiresAt: { lte: new Date(now) } } }),
        prisma.authSession.deleteMany({ where: { expiresAt: { lte: new Date(now) } } }),
      ]);
    } catch (error) {
      lastCleanup = 0;
      throw error;
    }
  }

  const sourceLimit = action === "signup" ? 20 : 100;
  if (!await take(bucket("source", hasAddress ? address : "shared"), sourceLimit, expiresAt, virtual)) return retryAfter;
  const accountLimit = action === "signup" ? 5 : 10;
  if (email && email.length <= 200 && !await take(bucket("account", email), accountLimit, expiresAt, virtual)) return retryAfter;
  return 0;
}
