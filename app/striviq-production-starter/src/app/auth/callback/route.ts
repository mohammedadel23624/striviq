import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const rawNext = url.searchParams.get("next") || "/client";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/client";
  const store = await cookies();
  if (code) {
    const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      cookies: { getAll: () => store.getAll(), setAll: (items: Array<{name:string;value:string;options?:any}>) => items.forEach(({name,value,options}) => store.set(name,value,options)) }
    });
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) { await supabase.rpc("claim_client_account"); return NextResponse.redirect(new URL(next, url.origin)); }
  }
  return NextResponse.redirect(new URL("/login?error=confirmation", url.origin));
}
