import "server-only";
import { getKlymbAdmin } from "@/lib/admin/auth";
import { type AdsData, readAdsData } from "@/lib/admin/chatgpt-ads-queries";
import { db } from "@/lib/db/client";

/** Every row behind the ChatGPT Ads page, for the Klymb account only. */
export async function getAdsData(from: string, to: string): Promise<AdsData | null> {
  const sql = (await getKlymbAdmin()) ? db() : null;
  return sql ? readAdsData(sql, from, to) : null;
}
