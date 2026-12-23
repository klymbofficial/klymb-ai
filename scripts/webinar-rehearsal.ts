import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHmac } from "node:crypto";
import { Pool } from "pg";
import { db } from "@/lib/db/client";
import { WEBINAR, webinarEnd, webinarStart, webinarRegistrationOf } from "@/lib/webinar";
import { enabled, tick, message, deliver, reserve, type Seat, type Deliver, type Step } from "@/lib/webinar-flow";
import { GET, POST } from "@/app/api/webinar/ticket/route";
import { POST as stop } from "@/app/api/webinar/stop/route";
import { GET as scheduled } from "@/app/api/cron/webinar/route";
import { POST as register } from "@/app/api/webinar/register/route";

process.env.WEBINAR_INCLUDED_REMAINING="582";
const socket=process.env.TEST_WEBINAR_SOCKET;
assert.ok(socket?.startsWith("/private/tmp/") && !socket.includes(".."));
const admin=new Pool({host:socket,port:57668,database:"postgres",ssl:false});
const name="webinar_test_"+process.pid;
const pool=new Pool({host:socket,port:57668,database:name,ssl:false,max:10});
Object.assign(globalThis,{klymbPool:pool});
process.env.DATABASE_URL="postgres://localhost/"+name;
const sql=db()!;
const start=webinarStart(),end=webinarEnd(),min=60000;
const actualNow=Date.now;
let now=start-48*60*min;
Date.now=()=>now;
const req=(path:string,body:unknown)=>new Request("https://www.klymb.ai/api/webinar/"+path,{method:"POST",body:JSON.stringify(body)});
const calls: {s:Seat;step:Step}[]=[];
const send:Deliver=async(s,step)=>{calls.push({s,step});return "accepted";};
const run=()=>tick(sql,now,send,()=>true);
const sent=(step:Step)=>calls.filter(c=>c.step===step);
const row={name:"Asha Rao",email:"asha@example.invalid",phone:"+919000000001",role:"student",org:null,question:null};
const opted={offer:true,wa:true,source:"IG",campaign:"jobs"};
const id="a".repeat(36);
const env=process.env;
const realFetch=globalThis.fetch;
const requests:string[]=[];
let credits=2, planType="free", lostReply=false;
globalThis.fetch=async(url,init)=>{
  const path=new URL(String(url)).pathname;
  requests.push(path);
  if(path==="/v3/account") return Response.json({plan:[{type:planType,creditsType:"sendLimit",credits}]});
  if(path==="/v3/smtp/email"){
    const body=JSON.parse(String(init?.body));
    assert.ok(body.to[0].email.endsWith("@example.invalid"));
    assert.ok(body.textContent.includes("/api/webinar/ticket?t="));
    if(lostReply) throw Error("lost response");
    return Response.json({messageId:"simulation"},{status:201});
  }
  if(path==="/api/v1/contacts/"+id) return Response.json({data:{phone:"919000000002"}});
  if(path==="/api/v1/messages"){
    assert.equal(JSON.parse(String(init?.body)).template.name,"claude_jobs_reminder");
    return Response.json({data:{message_id:"test-only"}},{status:201});
  }
  if(path==="/api/emails/transactional"){
    assert.ok(JSON.parse(String(init?.body)).eventId.includes(WEBINAR.slug));
    return Response.json({status:"enqueued"});
  }
  throw Error("No network allowed");
};
async function test(){
  assert.equal((await pool.query("select current_database() as n")).rows[0].n,name);
  await pool.query("create schema course; create table course.payments(email text,status text,track text,updated_at timestamptz default now()); create table course.enrollments(email text,course text,status text)");
  const migrate=(f:string)=>pool.query(readFileSync("db/migrations/"+f+".sql","utf8"));
  await migrate("0042_webinar_registrations");
  await migrate("0049_webinar_payments");
  await pool.query("insert into course.webinar_registrations(webinar,email,name,phone,role,confirmation_sent_at) values($1,'old@example.invalid','Old user','+919000000000','student',now())",[WEBINAR.slug]);
  await pool.query("begin");
  await migrate("0136_live_webinar"); await migrate("0136_live_webinar");
  await pool.query("commit");
  assert.equal((await pool.query("select count(*) from course.webinar_backup_20261226")).rows[0].count,1);
  assert.equal(enabled("ticket"),false);
  assert.equal((await register(req("register",{...row,phone:"90A00000001"}))).status,400);
  assert.equal((await register(req("register",{website:"bot"}))).status,200);
  const form={...row,phone:"9000000001",dial:"91",...opted};
  assert.equal(webinarRegistrationOf(form).ok,true);
  assert.equal((await (await register(req("register",form))).json()).state,"confirmed");
  const insert=async(i:number)=>{const r=await reserve(sql,{...row,email:"p"+i+"@example.invalid",phone:"+91"+(9000000000+i)},i===2||i===3 ? opted : {offer:i!==10}); // p10 never agrees to course emails
    assert.ifError(r.error);return r.data;};
  for(let i=2;i<=8;i++) await insert(i);
  const group=await Promise.all(Array.from({length:88},(_,i)=>insert(i+9)));
  assert.equal(group.filter(v=>v==="confirmed").length,86);
  assert.equal(group.filter(v=>v==="waiting").length,2);
  assert.equal(await insert(97),"closed");
  assert.equal((await register(req("register",{...form,email:"blocked@example.invalid"}))).status,409);
  assert.equal((await reserve(sql,{...row,email:"OLD@example.invalid"},opted)).data,"confirmed");
  assert.equal((await pool.query("select count(*) from course.webinar_seats where whatsapp_at is not null")).rows[0].count,3);
  console.log("PASS schema twice, legacy, registration API, bad phone, honeypot, 97 signups / 95 confirmed / 2 waiting");
  assert.equal((await tick(sql,now)).blocked,96);
  assert.equal(requests.length,0);
  await Promise.all([run(),run()]);
  assert.equal(sent("ticket").length,94);
  assert.equal(sent("waiting").length,2);
  assert.equal((await run()).accepted,0);
  const asha=sent("ticket").find(x=>x.s.email===row.email)!.s;
  const waiting=sent("waiting")[0].s;
  const ticket=(s:Seat,act?:string)=>new Request("https://www.klymb.ai/api/webinar/ticket?t="+s.token,act ? {method:"POST",body:new URLSearchParams({action:act})} : {});
  assert.doesNotMatch(message(waiting,"waiting").text,/calendar.google|meet.google/);
  assert.match(message(asha,"ticket").text,/Find jobs that fit your CV with Claude Free/);
  assert.match(message(asha,"prep").text,/Indeed sign-in is optional/);
  assert.match(message(asha,"recap").text,/challenges\/claude/);
  assert.match(message(asha,"ticket").text,/20261226T150000Z/);
  assert.equal((await GET(ticket({...asha,token:"bad"}))).status,404);
  const cancel=sent("ticket").find(c=>c.s.email==="p4@example.invalid")!.s;
  assert.equal((await POST(ticket(cancel,"cancel"))).status,200);
  assert.equal((await POST(ticket(cancel,"cancel"))).status,410);
  assert.equal((await run()).accepted,1);
  console.log("PASS dry run, concurrent dispatch, one waitlist promotion, no duplicate invitation");
  now=start-24*60*min;
  assert.equal((await run()).accepted,95);
  now=start-60*min;
  assert.equal((await run()).accepted,95);
  assert.equal(sent("join").length,95);
  assert.equal(sent("join").some(c=>c.s.email==="old@example.invalid"),true);
  Object.assign(env,{WEBINAR_MEET_URL:"https://meet.google.com/abc-defg-hij",WEBINAR_CRM_URL:"https://crm.invalid",WEBINAR_CRM_KEY:"test",WEBINAR_WA_TEMPLATE:"claude_jobs_reminder",WEBINAR_WA_ACCOUNT:"test",WEBINAR_STOP_SECRET:"test",ABT_MAILER_URL:"https://mail.invalid",ABT_MAILER_HMAC_SECRET:"test",MAIL_FROM:"team@example.invalid"});
  env.CRON_SECRET="test-webinar-cron";
  const guard=new Request("https://example.invalid/api/cron/webinar",{headers:{authorization:"Bearer test-webinar-cron"}});
  assert.equal((await scheduled(new Request(guard.url))).status,401);
  assert.equal((await scheduled(guard)).status,503);
  const raw=JSON.stringify({event:"message.received",account_id:"test",data:{text:"STOP",contact_id:id}});
  const ts=Math.floor(now/1000);
  const sig=createHmac("sha256","test").update(ts+"."+raw).digest("hex");
  const hook=(signature:string)=>stop(new Request("https://example.invalid",{method:"POST",body:raw,headers:{"X-Wacrm-Signature":"t="+ts+",v1="+signature}}));
  assert.equal((await hook("bad")).status,401);
  assert.equal((await hook(sig)).status,204);
  now=start-10*min;
  assert.equal(enabled("whatsapp"),false);
  const third=sent("ticket").find(c=>c.s.email==="p3@example.invalid")!.s;
  await POST(ticket(third,"stop"));
  await run(); await run();
  assert.deepEqual(sent("whatsapp").map(c=>c.s.email),[asha.email]);
  assert.equal(await deliver(asha,"whatsapp"),"accepted");
  env.WEBINAR_MAIL_MODE="included-abt";
  assert.equal(await deliver(asha,"prep"),"accepted");
  assert.equal(requests.length,3);
  env.WEBINAR_MAIL_MODE="brevo-free";env.BREVO_API_KEY="test";
  credits=0;
  assert.equal(await deliver(asha,"ticket"),"failed");
  credits=1; planType="paid";
  assert.equal(await deliver(asha,"ticket"),"failed");
  assert.equal(requests.filter(v=>v==="/v3/smtp/email").length,0);
  planType="free";
  assert.equal(await deliver(asha,"ticket"),"accepted");
  lostReply=true;
  assert.equal(await deliver(asha,"ticket"),"review");
  lostReply=false;
  console.log("PASS backup, roster ceiling, paid-plan rejection, exhausted quota and uncertain response");
  console.log("PASS 24h and 1h email, 10m WhatsApp, CRM signature, STOP and opt-out, stubbed API contracts");
  now=start-5*min;
  assert.equal((await POST(ticket(asha,"join"))).headers.get("Location"),null);
  await GET(ticket(asha));
  now=start;
  assert.equal((await POST(ticket(asha,"join"))).headers.get("Location"),env.WEBINAR_MEET_URL);
  const stillWaiting=(await pool.query("select token from course.webinar_seats where state='waiting'")).rows[0];
  assert.equal((await POST(ticket(stillWaiting,"join"))).headers.get("Location"),null);
  now=end+15*min;
  assert.equal((await POST(ticket(asha,"join"))).headers.get("Location"),null);
  assert.equal((await register(req("register",form))).status,410);
  assert.equal((await run()).accepted,96);
  console.log("PASS ticket privacy, room time window, registration closure, 96 recaps");
  // The follow-up funnel: on only when named for this event.
  env.WEBINAR_FUNNEL=WEBINAR.slug;
  const emails=async(step:Step)=>(await pool.query("select r.email from course.webinar_dispatch d join course.webinar_registrations r on r.id=d.registration_id where d.step=$1 and d.status='accepted' order by r.email",[step])).rows.map(x=>x.email);
  const seatOf=async(email:string)=>(await pool.query("select s.token from course.webinar_seats s join course.webinar_registrations r on r.id=s.registration_id where r.email=$1",[email])).rows[0];
  const agreed=Number((await pool.query("select count(*) from course.webinar_seats where state<>'cancelled' and stopped_at is null and offer_at is not null")).rows[0].count);
  // One-click unsubscribe from a mail app stops every follow-up for that person.
  const p9=await seatOf("p9@example.invalid");
  await POST(new Request("https://www.klymb.ai/api/webinar/ticket?t="+p9.token,{method:"POST",body:new URLSearchParams({"List-Unsubscribe":"One-Click"})}));
  assert.equal((await pool.query("select count(*) from course.webinar_seats where token=$1 and stopped_at is not null",[p9.token])).rows[0].count,1);
  now=end+20*60*min+5*min;
  await pool.query("insert into course.payments(email,status) values('asha@example.invalid','paid'),('p2@example.invalid','failed')");
  await run();await run();
  assert.deepEqual(await emails("next"),["asha@example.invalid"]);
  const offered=await emails("offer");
  assert.equal(offered.length,agreed-2,"everyone who agreed but the buyer and the one-click stop");
  assert.ok(!offered.includes("old@example.invalid") && !offered.includes("p10@example.invalid"),"never agreed to course emails");
  assert.ok(offered.includes("p2@example.invalid") && !offered.includes("asha@example.invalid") && !offered.includes("p9@example.invalid"));
  assert.ok(!offered.includes("p3@example.invalid") && !offered.includes("p4@example.invalid"),"stopped and cancelled get nothing");
  assert.match(message(asha,"next").subject,/next course|next step/i);
  assert.match(message(sent("offer")[0].s,"offer").text,/₹2,000, paid once/);
  assert.match((await POST(ticket(sent("offer")[0].s,"offer"))).headers.get("Location")! ,/subscription/);
  console.log("PASS funnel day 1: offer to non-buyers, next course to the buyer, one-click unsubscribe, click tracking.");
  // A captured payment arrives between loading the roster and sending the next offer.
  now=end+44*60*min+5*min;
  const dispatched:string[]=[];
  await tick(sql,now,async (seat)=>{
    if(!dispatched.length) await pool.query("insert into course.payments(email,status) values('p96@example.invalid','paid')");
    dispatched.push(seat.email);
    return "accepted";
  },()=>true);
  assert.ok(dispatched.includes("p5@example.invalid") && !dispatched.includes("p96@example.invalid"));
  console.log("PASS funnel day 2: a purchase mid-run stops that person's offer.");
  // Simulate a provider accepting a message then losing its response. A duplicate key
  // is acknowledged by the mailer. The first worker must not overwrite the second.
  now=end+68*60*min+5*min;
  await pool.query("update course.webinar_seats set stopped_at=now() where registration_id not in (select id from course.webinar_registrations where email='p7@example.invalid')");
  const providerKeys=new Set<string>();
  let attempts=0;
  const slow:Deliver=async (seat,step)=>{
    attempts++;
    providerKeys.add(seat.id+":"+step);
    if(attempts===1){
      await pool.query("update course.webinar_dispatch set touched_at=now()-interval '6 minutes' where registration_id=$1 and step='offer3'",[seat.id]);
      await tick(sql,now,slow,()=>true);
      return "failed";
    }
    return "accepted";
  };
  await tick(sql,now,slow,()=>true);
  assert.equal(attempts,2);assert.equal(providerKeys.size,1);
  const delivered=await pool.query("select status from course.webinar_dispatch where attempts=2 and step='offer3'");
  assert.equal(delivered.rows[0].status,"accepted");
  await pool.query("update course.webinar_seats set stopped_at=null where registration_id in (select id from course.webinar_registrations where email='p8@example.invalid')");
  await pool.query("insert into course.enrollments values('p8@example.invalid','subscription','active')");
  assert.equal((await run()).accepted,0);
  now=end+72*60*min;
  assert.equal((await run()).accepted,0,"the funnel ends 72 hours after the class");
  delete env.WEBINAR_FUNNEL;
  // Still inside the event's 72 hours, so the cron reaches the database and finds nothing left to send.
  const former=end+71*60*min;
  now=start-50*60*min;
  assert.equal((await scheduled(guard)).status,200);
  now=former;
  Object.assign(env,{WEBINAR_RUN:WEBINAR.slug,WEBINAR_INCLUDED_MAIL:WEBINAR.slug,WEBINAR_INCLUDED_REMAINING:"594"});
  assert.equal(enabled("ticket"),true);
  assert.equal(enabled("whatsapp"),false);
  assert.equal(enabled("offer"),false);
  assert.equal((await scheduled(guard)).status,200);
  assert.equal((await (await scheduled(guard)).json()).accepted,0);
  now=start-3*24*60*min;
  const before=requests.filter(x=>x==="/v3/smtp/email").length;
  const late={...form,email:"newtester@example.invalid"};
  assert.equal((await (await register(req("register",late))).json()).delayed,false);
  assert.equal((await register(req("register",late))).status,200);
  assert.equal(requests.filter(x=>x==="/v3/smtp/email").length,before+1);
  console.log("PASS authenticated scheduling, disabled delivery channels, one immediate email on repeat registration");
  console.log("PASS delayed payment, active subscription, stale claim, provider deduplication simulation. External network calls: zero.");
}
async function main(){
  await admin.query("create database "+name);
  try{await test();}finally{
    Date.now=actualNow;globalThis.fetch=realFetch;
    await pool.end();await admin.query("drop database "+name);await admin.end();
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
