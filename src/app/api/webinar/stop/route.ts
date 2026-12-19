import { db } from "@/lib/db/client";
import { abtMailerCallbackValid } from "@/lib/abt-mailer";

// The CRM signs timestamp.rawBody with the same SHA-256 convention as the mailer.
export async function POST(req: Request) {
  const env = process.env;
  const sig = /^t=(\d+),v1=([0-9a-f]{64})$/.exec(req.headers.get("X-Wacrm-Signature") || "");
  const raw = await req.text();
  if (!sig || !abtMailerCallbackValid(raw,sig[1],"v1="+sig[2],env.WEBINAR_STOP_SECRET || "")) return new Response(null,{status:401});
  let msg;
  try { msg=JSON.parse(raw); } catch { return new Response(null,{status:400}); }
  if (!msg || typeof msg!=="object") return new Response(null,{status:400});
  if (!env.WEBINAR_WA_ACCOUNT || msg.account_id !== env.WEBINAR_WA_ACCOUNT) return new Response(null,{status:403});
  if (msg.event !== "message.received" || !/^\s*(stop|unsubscribe|opt[ -]?out|cancel)\b/i.test(msg.data?.text)) return new Response(null,{status:204});
  const sql=db();
  const id=msg.data.contact_id;
  if (!sql || !/^[0-9a-f-]{36}$/i.test(id) || !env.WEBINAR_CRM_URL?.startsWith("https://") || !env.WEBINAR_CRM_KEY) return new Response(null,{status:503});
  const res=await fetch(new URL("/api/v1/contacts/"+id,env.WEBINAR_CRM_URL),{
    headers:{Authorization:"Bearer "+env.WEBINAR_CRM_KEY},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(3000)
  });
  const phone=res.ok && (await res.json()).data?.phone;
  if (!/^\+?\d{7,15}$/.test(phone)) return new Response(null,{status:503});
  const update=await sql.run`insert into course.webinar_wa_stops(phone) values(${"+"+phone.replace(/^\+/,"")}) on conflict do nothing`;
  return new Response(null,{status:update.error ? 503 : 204});
}
