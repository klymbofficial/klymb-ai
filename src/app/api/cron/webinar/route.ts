import { isCronRequest } from "@/lib/cron-auth";
import { db } from "@/lib/db/client";
import { webinarEnd, webinarStart } from "@/lib/webinar";
import { deliver, enabled, funnelOn, tick } from "@/lib/webinar-flow";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET(req: Request) {
  if (!isCronRequest(req)) return Response.json({error:"Unauthorized"},{status:401});
  const now=Date.now();
  const hour=3600000;
  // The schedule runs every evening. Never poll the DB outside this event's emails:
  // from the warmup (2 days before) with the funnel on, else the prep (1 day before),
  // until the last follow-up (3 days after).
  if (now<webinarStart()-(funnelOn() ? 48 : 24)*hour || now>=webinarEnd()+72*hour)
    return Response.json({active:false});
  if (!enabled("ticket") && !enabled("whatsapp")) return Response.json({active:false},{status:503});
  const sql=db();
  if (!sql) return Response.json({active:false},{status:503});
  try {
    const result=await tick(sql,now,deliver);
    return Response.json(result,{status:result.failed || result.review ? 503 : 200});
  } catch {
    return Response.json({error:"Webinar dispatch failed"},{status:503});
  }
}
