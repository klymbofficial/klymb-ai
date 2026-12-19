// Run locally with Node, --conditions=react-server --import tsx.
// No delivery unless both --send and the event-specific release gates are set.
import { db } from "@/lib/db/client";
import { deliver, tick } from "@/lib/webinar-flow";
import { webinarEnd } from "@/lib/webinar";
import { setTimeout as wait } from "node:timers/promises";

async function main(){
  const sql=db();
  if(!sql) throw new Error("No database configured");
  const active=process.argv.includes("--send");
  if (active && (!process.env.WEBINAR_DB_HOST || new URL(process.env.DATABASE_URL!).hostname!==process.env.WEBINAR_DB_HOST))
    throw new Error("Check webinar database host");
  const loop=active && process.argv.includes("--loop");
  do {
    if (Date.now() >= webinarEnd()+72*3600000) break;
    try{
      const counts=await tick(sql, Date.now(), active ? deliver : undefined);
      console.log(new Date().toISOString(), active ? "gated" : "preview", counts);
    }catch(error){
      if(!loop) throw error;
      console.error("Worker unavailable. Review the registration dashboard before retry.");
    }
    if(loop) {
      const minutes=(Date.now()-webinarEnd())/60000;
      const urgent=(minutes>=-125 && minutes<=20) || Math.abs(minutes+1500)<10 || Math.abs(minutes-2880)<10;
      await wait((urgent?1:15)*60000);
    }
  } while(loop);
}
main().catch(()=>{ console.error("Check webinar database and seat capacity"); process.exitCode=1; });
