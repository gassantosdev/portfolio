import { countCommentsSince } from "@/lib/comments/repository";
import { isDatabaseConfigured } from "@/lib/db/client";
import { tryQuery } from "@/lib/db/try-query";

const DEFAULT_HOURLY_LIMIT = 3;

function getHourlyLimit(): number {
  const raw = process.env.COMMENT_HOURLY_LIMIT;
  if (!raw) return DEFAULT_HOURLY_LIMIT;

  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_HOURLY_LIMIT;
}

/** `unavailable` é a consulta que falhou: sem a contagem, quem chama não libera o envio. */
export type RateLimitStatus = "allowed" | "limited" | "unavailable";

export async function checkRateLimit(ipHash: string | null): Promise<RateLimitStatus> {
  if (!ipHash || !isDatabaseConfigured) return "allowed";

  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const total = await tryQuery("rate-limit check", () => countCommentsSince(ipHash, since));

  if (total === undefined) return "unavailable";
  return total >= getHourlyLimit() ? "limited" : "allowed";
}
