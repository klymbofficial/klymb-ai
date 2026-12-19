import { db } from "@/lib/db/client";
import { meetRoom } from "@/lib/webinar-flow";
import { WEBINAR, webinarEnd, webinarStart } from "@/lib/webinar";

const headers = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'" };
function page(body: string, status = 200) {
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Klymb.ai | Personal ticket</title>
    <style>body{font:18px/1.55 system-ui;margin:10vh auto;padding:20px;max-width:540px;background:#fffaf3;color:#302423}h1{line-height:1.08}b{color:#ae2520}button{background:#922220;padding:13px 17px;border:0;color:white;border-radius:10px;font:inherit;cursor:pointer;margin:5px}button.minor{background:#ede2d6;color:#302423;font-size:15px}</style>
    <b>Klymb.ai · Personal ticket</b><h1>${WEBINAR.title}</h1><p>${WEBINAR.dateLabel}<br>${WEBINAR.timeLabel}</p>${body}</html>`,
    { status, headers: { ...headers, "Content-Type": "text/html; charset=utf-8" } });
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
  const result = await sql.row<{state:string; stopped:boolean; offers:boolean; checked:boolean}>`
    select state,stopped_at is not null as stopped,offer_at is not null as offers,checked_at is not null as checked
    from course.webinar_seats s join course.webinar_registrations r on r.id=s.registration_id
    where token=${token} and r.webinar=${WEBINAR.slug}`;
  if (result.error) return page("Please retry.",503);
  const row=result.data;
  if (!row || row.state==="cancelled") return page("This ticket is inactive.",410);
  const now=Date.now(), confirmed=row.state==="confirmed";
  const live = now>=webinarStart() && now<webinarEnd();
  const open = now>=webinarStart()-300000 && now<webinarEnd();
  if(action==="stop"){
    const update=await sql.run`update course.webinar_seats set stopped_at=coalesce(stopped_at,now()) where token=${token}`;
    return update.error ? page("Please retry.",503) : page("Optional messages stopped. You can still use your ticket.");
  }
  if(action==="cancel" && now<webinarStart()){
    const update=await sql.scalar<boolean>`select course.cancel_webinar(${WEBINAR.slug},${token},${WEBINAR.capacity})`;
    return update.data ? page("Your registration is cancelled.") : page("Please reopen the ticket to check its status.",409);
  }
  if(action==="check" && confirmed && open){
    const update=await sql.run`update course.webinar_seats set checked_at=coalesce(checked_at,now()) where token=${token} and state='confirmed'`;
    if (!update.data) return page("Could not check in.",409);
    row.checked=true;
  }
  if(action==="join" && confirmed && live && meetRoom()) return go(meetRoom());
  if(action==="offer" && confirmed && row.offers && !row.stopped && now>=webinarEnd()){
    const update=await sql.run`update course.webinar_seats set offer_clicked_at=coalesce(offer_clicked_at,now()) where token=${token}`;
    if(!update.error) return go("https://www.klymb.ai/subscription?utm_source=webinar&utm_campaign="+WEBINAR.slug);
  }
  let info=confirmed ? "Seat confirmed. Check-in is optional from 8:25 PM IST. Refresh this page at 8:30 PM IST to join." : "Waitlist only. We’ll email you if a seat opens up.";
  if(now>=webinarEnd()) info="This session has ended. <a href='/webinar-kit/interview.html'>Practise at your own pace</a>.";
  if(live && confirmed) info=meetRoom() ? "Your session is live." : "Room unavailable. Refresh shortly or reply to your ticket email.";
  if(row.checked) info+=" Check-in recorded.";
  const offer=url.searchParams.get("view")==="offer" && row.offers && !row.stopped && confirmed && now>=webinarEnd();
  return page(`<p>${info}</p><form method="post">
    ${open && confirmed && !row.checked ? button("check","Check in voluntarily") : ""}
    ${live && confirmed && meetRoom() ? button("join","Join Google Meet") : ""}
    ${offer ? button("offer","View All-Access pricing and terms") : ""}
    <hr>${row.stopped ? "Optional messages off" : button("stop","Stop optional messages",true)}
    ${now<webinarStart() ? button(action==="confirm" ? "cancel" : "confirm",action==="confirm" ? "Yes, release my place" : "Cancel registration",true) : ""}
    </form>`);
}
export function GET(req: Request) { return ticket(req); }
export async function POST(req: Request) {
  const origin=req.headers.get("origin");
  if(origin && origin!==new URL(req.url).origin) return page("Please reopen the ticket.",403);
  const form=await req.formData().catch(()=>null);
  return ticket(req,String(form?.get("action") ?? ""));
}
