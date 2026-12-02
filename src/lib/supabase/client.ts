/*
 * Fernando Lopez (Member 1) - Group 8
 * Dec 2, 2026
 *
 * This file creates the Supabase client used by components that run in the browser.
 * It has no inputs, it reads the project URL and publishable key from the environment variables in .env.local.
 * Any component marked with "use client" can use it to read data or sign users in and out.
 * The client keeps the user's login session in cookies so the server can also see who is logged in.
 * It gives back a Supabase client that is ready to use.
 */

import { createBrowserClient } from "@supabase/ssr";

// browser client
export const createClient = () => {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
};