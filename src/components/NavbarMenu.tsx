"use client";

/*
 * Fernando Lopez (Member 1) - Group 8
 * Dec 2, 2026
 *
 * This component draws the navbar links that Navbar works out on the server.
 * It receives the list of links, whether someone is logged in and their email through props.
 * On big screens the links sit in one row, and on phones they are hidden behind a menu button that opens and closes using state.
 * The link for the page you are on is highlighted, and the phone menu closes when a link is clicked.
 * Guests get log in and sign up links, and logged in users get their email and the log out button instead.
 */

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutButton from "@/components/LogoutButton";

// props
interface NavbarMenuProps {
  links: { href: string; label: string }[];
  isLoggedIn: boolean;
  email: string;
}

const NavbarMenu = ({ links, isLoggedIn, email }: NavbarMenuProps) => {
  const pathname = usePathname();

  // phone menu state
  const [menuOpen, setMenuOpen] = useState(false);

  // highlights the link for the current page, /admin only matches itself so it doesn't light up on /admin/zones
  const linkClass = (href: string) =>
    pathname === href || (href !== "/admin" && pathname.startsWith(href + "/"))
      ? "rounded px-3 py-2 font-medium bg-green-900"
      : "rounded px-3 py-2 hover:bg-green-700";

  // log in and sign up links, or the email and log out button
  const accountLinks = isLoggedIn ? (
    <>
      <span className="px-3 py-2 text-sm text-green-100">{email}</span>
      <LogoutButton />
    </>
  ) : (
    <>
      <Link
        href="/login"
        onClick={() => setMenuOpen(false)}
        className={linkClass("/login")}
      >
        Log in
      </Link>
      <Link
        href="/signup"
        onClick={() => setMenuOpen(false)}
        className="rounded bg-white px-3 py-2 font-medium text-green-800 hover:bg-green-50"
      >
        Sign up
      </Link>
    </>
  );

  return (
    <nav className="bg-green-800 text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        {/* logo */}
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="text-xl font-bold"
        >
          WildView
        </Link>

        {/* links on big screens */}
        <div className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className={linkClass(link.href)}>
              {link.label}
            </Link>
          ))}
          <div className="ml-4 flex items-center gap-2">{accountLinks}</div>
        </div>

        {/* menu button on phones */}
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Open menu"
          aria-expanded={menuOpen}
          className="rounded px-3 py-2 hover:bg-green-700 md:hidden"
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </div>

      {/* links on phones */}
      {menuOpen && (
        <div className="flex flex-col gap-1 border-t border-green-700 px-4 py-3 md:hidden">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className={linkClass(link.href)}
            >
              {link.label}
            </Link>
          ))}
          <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-green-700 pt-3">
            {accountLinks}
          </div>
        </div>
      )}
    </nav>
  );
};

export default NavbarMenu;