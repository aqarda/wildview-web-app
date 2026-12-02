"use client";

/*
 * Fernando Lopez (Member 1) - Group 8
 * Dec 2, 2026
 *
 * This page is the sign-up form where visitors create a new account with an email and a password.
 * It uses state for the email, the password, the confirm password box, the error messages and whether the form is currently sending.
 * When the form is submitted it checks the inputs with the Zod sign-up schema and shows an error under any input that is wrong.
 * If the inputs are valid it creates the account with Supabase Auth, and it never sends a role, so every new account starts as a regular user.
 * After signing up it sends the user to the home page, and if the email is already used it shows a message above the form.
 */

import { useState } from "react";
import { z } from "zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { signupSchema } from "@/lib/validation/auth";

const SignupPage = () => {
  const router = useRouter();
  const supabase = createClient();

  // input states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // error, message and sending states
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const [formError, setFormError] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [sending, setSending] = useState(false);

  // signing up
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setEmailError("");
    setPasswordError("");
    setConfirmError("");
    setFormError("");
    setFormMessage("");

    // checks the inputs with the zod schema
    const result = signupSchema.safeParse({
      email: email.trim(),
      password: password,
      confirmPassword: confirmPassword,
    });

    if (!result.success) {
      const errors = z.flattenError(result.error).fieldErrors;
      setEmailError(errors.email ? errors.email[0] : "");
      setPasswordError(errors.password ? errors.password[0] : "");
      setConfirmError(errors.confirmPassword ? errors.confirmPassword[0] : "");
      return;
    }

    setSending(true);

    // creates the account with supabase auth
    const { data, error } = await supabase.auth.signUp({
      email: result.data.email,
      password: result.data.password,
    });

    if (error) {
      setFormError(
        error.code === "user_already_exists"
          ? "An account with this email already exists."
          : "Could not create the account. Please try again.",
      );
      setSending(false);
      return;
    }

    // no session means supabase wants the email confirmed first
    if (!data.session) {
      setFormMessage("Check your email to confirm your account, then log in.");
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
        <h1 className="text-2xl font-bold">Sign up</h1>

        {formError && (
          <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">
            {formError}
          </p>
        )}

        {formMessage && (
          <p className="rounded bg-green-50 p-3 text-sm text-green-800">
            {formMessage}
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
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded border border-gray-300 p-2"
          />
          {passwordError && (
            <p className="text-sm text-red-600">{passwordError}</p>
          )}
        </div>

        {/* confirm password input */}
        <div className="flex flex-col gap-1">
          <label htmlFor="confirmPassword" className="font-medium">
            Confirm password
          </label>
          <input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full rounded border border-gray-300 p-2"
          />
          {confirmError && (
            <p className="text-sm text-red-600">{confirmError}</p>
          )}
        </div>

        {/* buttons */}
        <button
          type="submit"
          disabled={sending}
          className="rounded bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800 disabled:opacity-50"
        >
          {sending ? "Creating account..." : "Sign up"}
        </button>

        <p className="text-sm">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-green-700 underline">
            Log in
          </Link>
        </p>
      </form>
    </main>
  );
};

export default SignupPage;