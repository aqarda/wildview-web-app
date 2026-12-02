/*
 * Fernando Lopez (Member 1) - Group 8
 * Dec 2, 2026
 *
 * This file creates the Supabase client used by server pages and API routes.
 * It reads the project URL and publishable key from .env.local, and the cookies from the current request.
 * The cookies tell Supabase which user is logged in, and when Supabase refreshes a session it tries to save the new cookies.
 * Server pages are not allowed to change cookies, so that step is skipped there and the proxy refreshes the session instead.
 * A new client is made for every request so users never share a session, and it gives back a Supabase client ready to use.
 */

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// server client
export const createClient = async () => {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      // reading and saving the login cookies
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {}
        },
      },
    },
  );
};