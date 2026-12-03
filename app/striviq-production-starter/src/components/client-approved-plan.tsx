"use client";
import {useEffect,useState} from "react";
import {createBrowserClient} from "@supabase/ssr";
import {CheckCircle2,ClipboardList} from "lucide-react";
const db=createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
function Items({value}:{value:any}){if(value==null)return null;if(Array.isArray(value))return <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-white/70">{value.map((x:any,i)=><li key={i}>{typeof x==="string"?x:JSON.stringify(x)}</li>)}</ul>;if(typeof value==="object")return <div className="mt-2 space-y-2">{Object.entries(value).map(([k,v])=><div key={k}><b className="text-sm capitalize">{k.replaceAll("_"," ")}</b><Items value={v}/></div>)}</div>;return <p className="mt-1 text-sm leading-6 text-white/70">{String(value)}</p>}
export function ClientApprovedPlan({clientId}:{clientId:string}){
 const [plan,setPlan]=useState<any>(null);
 useEffect(()=>{let live=true;(async()=>{const {data}=await db.from("coach_plan_drafts").select("*").eq("client_id",clientId).in("status",["approved","sent"]).order("approved_at",{ascending:false}).limit(1).maybeSingle();if(live)setPlan(data)})();return()=>{live=false}},[clientId]);
 if(!clientId||!plan)return null;
 return <section className="mx-auto mt-8 max-w-6xl rounded-2xl border border-lime-400/20 bg-lime-400/[.04] p-5 sm:p-7"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl" style={{background:"var(--accent)",color:"#0b0d0f"}}><CheckCircle2/></span><div><p className="text-xs tracking-widest" style={{color:"var(--accent)"}}>YOUR COACHING PLAN</p><h2 className="text-xl font-semibold">Your coach-approved plan</h2></div></div><p className="mt-3 text-sm text-white/65">{plan.ai_summary?.client_summary}</p><div className="mt-5 grid gap-5 md:grid-cols-2"><div className="rounded-xl bg-black/20 p-4"><h3 className="flex items-center gap-2 font-semibold"><ClipboardList size={17}/> Training plan</h3><Items value={plan.training_plan}/></div><div className="rounded-xl bg-black/20 p-4"><h3 className="font-semibold">Nutrition guidance</h3><Items value={plan.nutrition_plan}/></div></div><p className="mt-4 text-xs text-white/40">Prepared and approved by your coach. Contact your coach before changing your plan or if your health status changes.</p></section>
}
