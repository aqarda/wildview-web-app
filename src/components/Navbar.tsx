/*
 * Fernando Lopez (Member 1) - Group 8
 * Dec 2, 2026
 *
 * This component is the navbar shown at the top of every page.
 * It has no props, it runs on the server and gets the logged in user's profile and role with getProfile from profile.ts.
 * It builds the list of links for that role, so guests see log in and sign up, users also see My Zoo, and admins also see the dashboard and zone management.
 * It passes the links to NavbarMenu, which shows them as a row on big screens and a menu button on phones.
 * Because it runs on the server, a guest never receives the admin links at all.
 */

import NavbarMenu from "@/components/NavbarMenu";
import { getProfile } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";

// links everyone can see
const publicLinks = [
  { href: "/animals", label: "Animals" },
  { href: "/zones", label: "Zones" },
  { href: "/feeding", label: "Feeding times" },
];

// links for users and admins
const userLinks = [{ href: "/my-zoo", label: "My Zoo" }];

// links only admins can see
const adminLinks = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/zones", label: "Manage zones" },
];

const Navbar = async () => {
  const supabase = await createClient();
  const profile = await getProfile(supabase);

  // picks the links for the role
  const links =
    profile?.role === "admin"
      ? [...publicLinks, ...userLinks, ...adminLinks]
      : profile
        ? [...publicLinks, ...userLinks]
        : publicLinks;

  return (
    <NavbarMenu
      links={links}
      isLoggedIn={profile !== null}
      email={profile?.email ?? ""}
    />
  );
};

export default Navbar;