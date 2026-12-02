/*
 * Fernando Lopez (Member 1) - Group 8
 * Dec 2, 2026
 *
 * This file has the requireAdmin function that the admin-only API routes call before doing anything.
 * It has no inputs, it gets the logged in user from Supabase Auth using the cookies on the request.
 * If nobody is logged in it gives back a 401 error, and if the user's role in the profiles table is not admin it gives back a 403 error.
 * If the user is an admin it gives back the Supabase client and no error, so the route can keep going.
 * Keeping the check here means every admin route checks roles the same way.
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// admin check
export const requireAdmin = async () => {
  const supabase = await createClient();

  // checks that someone is logged in
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      supabase,
      errorResponse: NextResponse.json(
        { error: "You must be logged in." },
        { status: 401 },
      ),
    };
  }

  // gets the user's role from the profiles table
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return {
      supabase,
      errorResponse: NextResponse.json(
        { error: "Only admins can change animals." },
        { status: 403 },
      ),
    };
  }

  return { supabase, errorResponse: null };
};