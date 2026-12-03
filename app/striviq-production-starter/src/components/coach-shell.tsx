"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import { Activity, Users, Dumbbell, Ruler, Utensils, CalendarDays, ChartNoAxesCombined, LogOut, BookOpen, ClipboardList } from "lucide-react";
import { ReactNode, useEffect, useState } from "react";
const supabase=createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
const nav=[["Overview","/coach",Activity],["Clients","/coach/clients",Users],["Assessments","/coach/intakes",ClipboardList],["Measurements","/coach/measurements",Ruler],["Programs","/coach/programs",Dumbbell],["Exercises","/coach/exercises",BookOpen],["Nutrition","/coach/nutrition",Utensils],["Calendar","/coach/calendar",CalendarDays],["Analytics","/coach/analytics",ChartNoAxesCombined]] as const;
export function CoachShell({children,title,description}:{children:ReactNode;title:string;description:string}){
 const path=usePathname(),router=useRouter();const [name,setName]=useState("Coach");
 useEffect(()=>{supabase.auth.getUser().then(async({data})=>{if(!data.user){router.replace("/login");return;}const {data:p}=await supabase.from("profiles").select("full_name,role").eq("id",data.user.id).maybeSingle();if(p?.role!=="coach"){router.replace("/client");return;}setName(p?.full_name||data.user.email||"Coach");});},[router]);
 async function logout(){await supabase.auth.signOut();router.replace("/login");}
 return <div className="min-h-screen md:flex">
  <aside className="hidden md:flex md:w-64 md:flex-col md:border-r md:border-white/10 md:p-5">
   <Link href="/coach" className="mb-10 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl" style={{background:"var(--accent)",color:"#0B0D0F"}}><Activity/></span><span><b className="tracking-[.18em]">STRIVIQ</b><small className="block text-[9px] tracking-[.2em]" style={{color:"var(--muted)"}}>BY MOHAMED ADEL</small></span></Link>
   <nav className="space-y-1">{nav.map(([label,href,Icon])=><Link key={href} href={href} className={"flex items-center gap-3 rounded-xl px-3 py-3 text-sm "+(path===href?"font-semibold":"")} style={{background:path===href?"rgba(198,243,106,.10)":"transparent",color:path===href?"var(--accent)":"var(--muted)"}}><Icon size={18}/>{label}</Link>)}</nav>
   <div className="mt-auto border-t border-white/10 pt-5"><p className="truncate text-sm font-medium">{name}</p><button onClick={logout} className="mt-3 flex items-center gap-2 text-sm" style={{color:"var(--muted)"}}><LogOut size={16}/> Sign out</button></div>
  </aside>
  <main className="min-w-0 flex-1 px-4 py-5 md:px-9 md:py-8">
   <header className="mb-8 flex items-start justify-between gap-4 border-b border-white/10 pb-6"><div><p className="eyebrow">COACH WORKSPACE</p><h1 className="mt-2 text-2xl font-semibold md:text-3xl">{title}</h1><p className="mt-1 text-sm" style={{color:"var(--muted)"}}>{description}</p></div><button onClick={logout} className="md:hidden rounded-lg border border-white/10 p-2" aria-label="Sign out"><LogOut size={18}/></button></header>
   <nav className="mb-6 flex gap-2 overflow-x-auto pb-2 md:hidden">{nav.map(([label,href,Icon])=><Link key={href} href={href} className="flex shrink-0 items-center gap-2 rounded-full border border-white/10 px-3 py-2 text-xs" style={{color:path===href?"var(--accent)":"var(--muted)",borderColor:path===href?"var(--accent)":"rgba(255,255,255,.1)"}}><Icon size={14}/>{label}</Link>)}</nav>
   {children}
  </main>
 </div>;
}
