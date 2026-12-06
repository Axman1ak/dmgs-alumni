import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Handles the redirect from Supabase auth emails (signup confirmation and
 * password reset). Exchanges the one-time code for a session, then forwards
 * the user on. The middleware decides whether they land in the app or on
 * /pending based on approval status.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/home";

  if (code) {
    const supabase = createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // The link was opened in a different browser or device from the one used to
  // sign up (common when people read email on their phone). Supabase has
  // already confirmed the email, so ask them to sign in normally.
  return NextResponse.redirect(`${origin}/login?confirmed=1`);
}
