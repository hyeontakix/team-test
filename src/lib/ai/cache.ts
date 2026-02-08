import {
  getCachedResponse,
  setCachedResponse,
} from "@/lib/db/queries/cache";

export function getAICache(
  type: string,
  params: Record<string, unknown>
): string | null {
  return getCachedResponse(type, params);
}

export function setAICache(
  type: string,
  params: Record<string, unknown>,
  response: string,
  ttlHours: number = 24
): void {
  setCachedResponse(type, params, response, ttlHours);
}
