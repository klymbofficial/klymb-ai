import { db } from "@/lib/db/client";
import { meetRoom } from "@/lib/webinar-flow";
import { WEBINAR, webinarEnd, webinarStart } from "@/lib/webinar";

const headers = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'none'" };
// Klymb brand: paper #f3f2f2, ink #201e1d, red #83050b (press #690409), Archivo headings, Inter body.
const style = `@font-face{font-family:Archivo;font-weight:400 900;font-display:swap;src:url(/fonts/archivo-v25-latin.woff2) format("woff2")}
@font-face{font-family:Inter;font-weight:100 900;font-display:swap;src:url(/fonts/inter-v20-latin.woff2) format("woff2")}
*{box-sizing:border-box}body{margin:0;font:17px/1.55 Inter,system-ui,sans-serif;background:#f3f2f2;color:#201e1d}
header{background:#83050b;padding:18px 20px}header img{display:block;height:22px;width:auto;margin:0 auto;max-width:540px}
main{max-width:540px;margin:-1px auto 0;padding:28px 20px 40px}
.card{background:#fff;border-radius:1.25rem;padding:26px 24px;box-shadow:0 1px 2px rgba(32,30,29,.04),0 14px 34px -14px rgba(32,30,29,.16)}
.tag{display:inline-block;font-size:13px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#83050b;background:#fff2ef;border-radius:999px;padding:4px 11px}
h1{font-family:Archivo,system-ui,sans-serif;font-weight:800;font-size:30px;line-height:1.08;margin:14px 0 4px}h1 span{color:#83050b}
.when{color:#5a5757;margin:0 0 18px}.info{background:#f3f2f2;border-radius:12px;padding:12px 14px;margin:0 0 6px}
a{color:#83050b}form{margin:0}button{background:#83050b;padding:13px 18px;border:0;color:#fff;border-radius:10px;font:600 16px Inter,system-ui,sans-serif;cursor:pointer;margin:10px 8px 0 0}
button:hover{background:#690409}button.minor{background:#eae9e9;color:#201e1d;font-weight:500;font-size:14px}button.minor:hover{background:#dcdada}
hr{border:0;border-top:1px solid #eae9e9;margin:20px 0 4px}footer{text-align:center;color:#5a5757;font-size:13px;margin-top:18px}`;
function page(body: string, status = 200, refresh = "", past = false) {
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${refresh}<title>Klymb.ai | Personal ticket</title>
    <style>${style}</style><header><img src="/brand/klymb-logo-white.svg" alt="Klymb.ai"></header>
    <main><div class="card"><span class="tag">Personal ticket</span>${past ? "<h1>Your earlier Klymb.ai webinar</h1>" : `<h1>${WEBINAR.title} <span>${WEBINAR.tagline}</span></h1>
    <p class="when">${WEBINAR.dateLabel}<br>${WEBINAR.timeLabel}</p>`}${body}</div>
    <footer>Keep this link private · klymb.ai</footer></main></html>`,
    { status, headers: { ...headers, "Content-Type": "text/html; charset=utf-8" } });
}
/** Reload the ticket (as a GET) just after the next change: the room opens, the session ends. */
function refreshTag(token: string, now: number) {
  const next = [webinarStart(), webinarEnd()].find(t => t > now);
  if (next === undefined || next - now > 12 * 3600000) return "";
  const seconds = Math.ceil((next - now) / 1000) + 2;
  return `<meta http-equiv="refresh" content="${seconds};url=/api/webinar/ticket?t=${token}">`;
}
function go(url: string) { return new Response(null,{status:303,headers:{ ...headers, Location: url }}); }
const button = (action:string, label:string, minor=false) =>
  `<button class="${minor ? "minor" : ""}" name="action" value="${action}">${label}</button>`;

async function ticket(req: Request, action="") {
  const url = new URL(req.url);
  const token = url.searchParams.get("t");
  const sql = db();
  if (!sql) return page("Please try again shortly.",503);
  if (!token || !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(token)) return page("Invalid ticket.",404);
  const result = await sql.row<{state:string; stopped:boolean; webinar:string}>`
    select state,stopped_at is not null as stopped,r.webinar
    from course.webinar_seats s join course.webinar_registrations r on r.id=s.registration_id
    where token=${token}`;
  if (result.error) return page("Please retry.",503);
  const row=result.data;
  if (!row || row.state==="cancelled") return page("This ticket is inactive.",410);
  // A ticket from an earlier webinar: that one is over, but its stop and offer links must keep working.
  const past=row.webinar!==WEBINAR.slug;
  const now=past ? Infinity : Date.now(), confirmed=row.state==="confirmed";
  const live = now>=webinarStart() && now<webinarEnd();
  if(action==="stop"){
    const update=await sql.run`update course.webinar_seats set stopped_at=coalesce(stopped_at,now()) where token=${token}`;
    return update.error ? page("Please retry.",503) : page(past ? "Optional messages stopped." : "Optional messages stopped. You can still use your ticket.",200,"",past);
  }
  if(action==="cancel" && now<webinarStart()){
    const update=await sql.scalar<boolean>`select course.cancel_webinar(${WEBINAR.slug},${token},${WEBINAR.capacity})`;
    return update.data ? page("Your registration is cancelled.") : page("Please reopen the ticket to check its status.",409);
  }
  if(action==="join" && confirmed && live && meetRoom()) return go(meetRoom());
  // Follow-up offers go to everyone who registered and has not stopped them, waitlist included.
  if(action==="offer" && !row.stopped && now>=webinarEnd()){
    const update=await sql.run`update course.webinar_seats set offer_clicked_at=coalesce(offer_clicked_at,now()) where token=${token}`;
    if(!update.error) return go("https://www.klymb.ai/subscription?utm_source=webinar&utm_campaign="+row.webinar);
  }
  let info=confirmed ? `Seat confirmed. Keep this page open: it updates itself at ${WEBINAR.startLabel} to show your Join button. If it doesn't, refresh it.` : "Waitlist only. We’ll email you if a seat opens up.";
  if(now>=webinarEnd()) info="This session has ended. Thank you for joining.";
  if(live && confirmed) info=meetRoom() ? "Your session is live." : "Room unavailable. This page retries every minute, or reply to your ticket email.";
  const offer=url.searchParams.get("view")==="offer" && !row.stopped && now>=webinarEnd();
  if(url.searchParams.get("view")==="stop" && !row.stopped) info+=" To stop offers and follow-up emails, tap Stop optional messages below.";
  const refresh=!confirmed ? "" : live && !meetRoom()
    ? `<meta http-equiv="refresh" content="60;url=/api/webinar/ticket?t=${token}">` : refreshTag(token, now);
  return page(`<p class="info">${info}</p><form method="post">
    ${live && confirmed && meetRoom() ? button("join","Join Google Meet") : ""}
    ${offer ? button("offer","View All-Access pricing and terms") : ""}
    <hr>${row.stopped ? "Optional messages off" : button("stop","Stop optional messages",true)}
    ${now<webinarStart() ? button(action==="confirm" ? "cancel" : "confirm",action==="confirm" ? "Yes, release my place" : "Cancel registration",true) : ""}
    </form>`, 200, refresh, past);
}
export function GET(req: Request) { return ticket(req); }
export async function POST(req: Request) {
  const origin=req.headers.get("origin");
  if(origin && origin!==new URL(req.url).origin) return page("Please reopen the ticket.",403);
  const form=await req.formData().catch(()=>null);
  // One-click unsubscribe from a mail app (RFC 8058) posts List-Unsubscribe=One-Click.
  if(form?.get("List-Unsubscribe")==="One-Click") return ticket(req,"stop");
  return ticket(req,String(form?.get("action") ?? ""));
}
