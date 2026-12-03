"use client";
import { useState } from "react";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";
const supabase=createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
export default function ResetPassword(){
 const [password,setPassword]=useState(""),[confirm,setConfirm]=useState(""),[busy,setBusy]=useState(false),[done,setDone]=useState(false),[error,setError]=useState("");
 async function submit(e:React.FormEvent){e.preventDefault();setError("");if(password.length<8){setError("Use at least 8 characters.");return;}if(password!==confirm){setError("Passwords do not match.");return;}setBusy(true);const {error}=await supabase.auth.updateUser({password});setBusy(false);if(error)setError(error.message);else setDone(true);}
 return <main className="min-h-screen grid place-items-center px-5"><section className="panel w-full max-w-md p-8"><p className="eyebrow">SECURE ACCOUNT</p><h1 className="mt-3 text-3xl font-semibold">Choose a new password</h1>{done?<div className="mt-6"><p className="notice">Your password has been updated.</p><Link href="/login" className="primary-btn mt-5 w-full">Continue to sign in</Link></div>:<form onSubmit={submit} className="mt-7 space-y-5"><label className="field-label">New password<input className="field" type="password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/></label><label className="field-label">Confirm password<input className="field" type="password" minLength={8} required value={confirm} onChange={e=>setConfirm(e.target.value)}/></label>{error&&<p className="notice error">{error}</p>}<button className="primary-btn w-full" disabled={busy}>{busy?"Updating…":"Update password"}</button></form>}</section></main>;
}
