/*
 * Fernando Lopez (Member 1) - Group 8
 * Dec 2, 2026
 *
 * This file holds the Zod schemas that check the log-in and sign-up forms before they are sent to Supabase Auth.
 * The log-in input is an email and a password, and the sign-up input is an email, a password and the password typed a second time.
 * It checks that the email looks like a real email address and that the password is not empty.
 * For sign-up it also checks that the password is at least 6 characters, which is the Supabase minimum, and that both passwords match.
 * The log-in and sign-up pages use these with safeParse, which gives back either the clean values or an error message for each input that is wrong.
 */

import { z } from "zod";

// log in rules
export const loginSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

// sign up rules
export const signupSchema = z
  .object({
    email: z.email("Enter a valid email address."),
    password: z.string().min(6, "Password must be at least 6 characters."),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });