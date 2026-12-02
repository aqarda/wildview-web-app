/**
 * File:        src/lib/profile.ts
 * Author(s):   John Leandro Loyao
 * Created:     2026-12-01
 * Project:     WildView - CPRG 306 Project Phase 2, Team TreeBytes
 *
 * Description:
 * This file finds out who is using the app and what they are allowed to do. Inputs: a Supabase
 * client made on the server, which carries the visitor's login cookies. Processing: it asks
 * Supabase Auth for the signed-in user, then reads that user's row in the profiles table to get
 * their role. Outputs: the user's profile, their access level (guest, user or admin), and an
 * error response that admin-only API routes can send back to guests and regular users.
 */
import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";

// ---------- Types ----------

export type AccessLevel = "guest" | "user" | "admin";

export type Profile = {
  id: string;
  email: string | null;
  display_name: string | null;
  role: "user" | "admin";
};

// ---------- Helpers ----------

// Gets the signed-in user from Supabase Auth and their row from the profiles table
async function getUserAndProfile(supabase: SupabaseClient) {
  // getUser() checks the login with Supabase Auth, so a fake cookie will not pass
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, profile: null };
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, email, display_name, role")
    .eq("id", user.id)
    .single();

  if (error) {
    console.error("Could not load profile:", error.message);
  }

  return { user, profile: profile as Profile | null };
}

// Returns the signed-in user's profile, or null for guests
export async function getProfile(supabase: SupabaseClient): Promise<Profile | null> {
  const { profile } = await getUserAndProfile(supabase);
  return profile;
}

// Returns "guest", "user" or "admin" for whoever sent the request
export async function getAccessLevel(supabase: SupabaseClient): Promise<AccessLevel> {
  const { user, profile } = await getUserAndProfile(supabase);

  if (!user) {
    return "guest";
  }

  // A signed-in account without an admin profile is treated as a regular user
  return profile?.role === "admin" ? "admin" : "user";
}

// For admin-only API routes. Returns an error response to send back, or null for admins.
// Usage:
//   const notAllowed = await checkAdmin(supabase);
//   if (notAllowed) return notAllowed;
export async function checkAdmin(supabase: SupabaseClient): Promise<NextResponse | null> {
  const accessLevel = await getAccessLevel(supabase);

  if (accessLevel === "guest") {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  if (accessLevel === "user") {
    return NextResponse.json({ error: "Only admins can do this." }, { status: 403 });
  }

  return null;
}
