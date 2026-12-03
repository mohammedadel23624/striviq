"use client";
import { useState } from "react";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";
const supabase=createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
export default function ForgotPassword(){
 const [email,setEmail]=useState("moadel2003624@gmail.com"),[busy,setBusy]=useState(false),[sent,setSent]=useState(false),[error,setError]=useState("");
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:"https://striviq.vercel.app"});setBusy(false);if(error)setError(error.message);else setSent(true);}
 return <main className="min-h-screen grid place-items-center px-5"><section className="panel w-full max-w-md p-8"><Link href="/login" className="text-sm" style={{color:"var(--accent)"}}>← Back to sign in</Link><p className="eyebrow mt-8">ACCOUNT RECOVERY</p><h1 className="mt-3 text-3xl font-semibold">Reset your password</h1><p className="mt-2 text-sm" style={{color:"var(--muted)"}}>We’ll email you a secure link to choose a new password.</p>{sent?<div className="notice mt-6">If an account exists for this email, a recovery link has been requested. Check your inbox and spam folder.</div>:<form onSubmit={submit} className="mt-7 space-y-5"><label className="field-label">Email address<input className="field" type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>{error&&<p className="notice error">{error}</p>}<button className="primary-btn w-full" disabled={busy}>{busy?"Sending…":"Send recovery link"}</button></form>}</section></main>;
}
