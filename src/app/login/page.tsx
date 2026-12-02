"use client";

/*
 * Fernando Lopez (Member 1) - Group 8
 * Dec 2, 2026
 *
 * This page is the log-in form where users and admins sign in with their email and password.
 * It uses state for the email, the password, the error messages and whether the form is currently sending.
 * When the form is submitted it checks both inputs with the Zod log-in schema and shows an error under any input that is wrong.
 * If the inputs are valid it signs the user in with Supabase Auth, which saves the session in cookies.
 * After signing in it sends the user to the home page, and if the email or password is wrong it shows a message above the form.
 */

import { useState } from "react";
import { z } from "zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { loginSchema } from "@/lib/validation/auth";

const LoginPage = () => {
  const router = useRouter();
  const supabase = createClient();

  // input states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // error and sending states
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [formError, setFormError] = useState("");
  const [sending, setSending] = useState(false);

  // logging in
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setEmailError("");
    setPasswordError("");
    setFormError("");

    // checks the inputs with the zod schema
    const result = loginSchema.safeParse({
      email: email.trim(),
      password: password,
    });

    if (!result.success) {
      const errors = z.flattenError(result.error).fieldErrors;
      setEmailError(errors.email ? errors.email[0] : "");
      setPasswordError(errors.password ? errors.password[0] : "");
      return;
    }

    setSending(true);

    // signs in with supabase auth
    const { error } = await supabase.auth.signInWithPassword(result.data);

    if (error) {
      setFormError(
        error.code === "invalid_credentials"
          ? "Wrong email or password."
          : "Could not log in. Please try again.",
      );
      setSending(false);
      return;
    }

    router.push("/");
    router.refresh();
  };

  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <form
        onSubmit={handleSubmit}
        noValidate
            className="flex w-full max-w-sm flex-col gap-5 rounded-lg border border-gray-200 bg-white p-6 text-gray-900"
      >
        <h1 className="text-2xl font-bold">Log in</h1>

        {formError && (
          <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">
            {formError}
          </p>
        )}

        {/* email input */}
        <div className="flex flex-col gap-1">
          <label htmlFor="email" className="font-medium">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded border border-gray-300 p-2"
          />
          {emailError && <p className="text-sm text-red-600">{emailError}</p>}
        </div>

        {/* password input */}
        <div className="flex flex-col gap-1">
          <label htmlFor="password" className="font-medium">
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded border border-gray-300 p-2"
          />
          {passwordError && (
            <p className="text-sm text-red-600">{passwordError}</p>
          )}
        </div>

        {/* buttons */}
        <button
          type="submit"
          disabled={sending}
          className="rounded bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800 disabled:opacity-50"
        >
          {sending ? "Logging in..." : "Log in"}
        </button>

        <p className="text-sm">
          No account yet?{" "}
          <Link href="/signup" className="font-medium text-green-700 underline">
            Sign up
          </Link>
        </p>
      </form>
    </main>
  );
};

export default LoginPage;