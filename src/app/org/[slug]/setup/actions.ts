"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { hashPassword, passwordProblem } from "@/lib/company/password-rules";
import { passwordStore } from "@/lib/company/password-store";
import { claimSetupLink, findSetupLink, releaseSetupLink } from "@/lib/company/setup-link";
import { db } from "@/lib/db/client";

export interface SetupState { error?: string; field?: "password" | "confirm"; expired?: boolean }

const UNAVAILABLE = "Your account can't be set up right now. Please try again in a few minutes.";

/**
 * The welcome email's setup link (0112): the person chooses a password and is
 * signed in with it. The link is claimed in the same statement that checks it,
 * so it works once; if the password then can't be saved it is released again.
 */
export async function setUpAccount(_prev: SetupState, formData: FormData): Promise<SetupState> {
  const token = formData.get("t");
  const password = formData.get("password");
  const sql = db();
  if (!sql) return { error: UNAVAILABLE };

  // Whose link this is comes from the database, never the form.
  const found = await findSetupLink(sql, token);
  if (found === undefined) return { error: UNAVAILABLE };
  if (!found) return { expired: true, error: "This link has expired or was already used." };
  const problem = passwordProblem(password, found.email);
  if (problem) return { field: "password", error: problem };
  if (formData.get("confirm") !== password) return { field: "confirm", error: "The two passwords don't match." };

  const link = await claimSetupLink(sql, token);
  if (link === undefined) return { error: UNAVAILABLE };
  if (!link) return { expired: true, error: "This link has expired or was already used." };

  if (!(await passwordStore(sql).save(link.email, await hashPassword(password as string)))) {
    await releaseSetupLink(sql, token as string);
    return { error: UNAVAILABLE };
  }
  try {
    await signIn("password", { email: link.email, password, redirect: false });
  } catch (error) {
    // The password is saved; signing in is all that's left, from the sign-in page.
    if (error instanceof AuthError) redirect(`/org/${link.slug}/sign-in`);
    throw error;
  }
  redirect(`/org/${link.slug}`);
}
