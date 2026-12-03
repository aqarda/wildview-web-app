"use client";

/*
 * Fernando Lopez (Member 1) - Group 8
 * Dec 2, 2026
 *
 * This component is the log out button that will sit in the navbar for logged in users and admins.
 * It has no props, it uses state to know whether the log out is still happening so the button can't be clicked twice.
 * When it is clicked it signs the user out with Supabase Auth, which removes the session cookies.
 * After signing out it sends the user back to the home page and refreshes it, so the page shows the guest view.
 * If something goes wrong the button is enabled again so the user can try once more.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const LogoutButton = () => {
  const router = useRouter();
  const supabase = createClient();

  // sending state
  const [sending, setSending] = useState(false);

  // logging out
  const handleLogout = async () => {
    setSending(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      setSending(false);
      return;
    }

    router.push("/");
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={sending}
      className="rounded border border-white/60 px-3 py-2 text-sm hover:bg-green-700 disabled:opacity-50"
    >
      {sending ? "Logging out..." : "Log out"}
    </button>
  );
};

export default LogoutButton;