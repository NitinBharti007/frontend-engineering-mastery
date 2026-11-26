"use server";

import { redirect } from "next/navigation";
import {
  parseEmail,
  parsePassword,
  recoveryCallbackPath,
  type AuthMode,
  type AuthState,
} from "@/lib/auth-model";
import { serverAuth } from "@/lib/supabase/server";
import { authSiteOrigin } from "@/lib/supabase/config";
import {
  clearRecoveryGrant,
  clearRecoveryRequest,
  recoveryAuth,
  setRecoveryRequest,
} from "@/lib/supabase/recovery";

const unavailable =
  "Authentication is not configured or temporarily unavailable. You can continue learning as a guest.";

export async function authenticate(_previous: AuthState, form: FormData): Promise<AuthState> {
  const input = form.get("mode");
  if (input !== "login" && input !== "register" && input !== "resend" && input !== "forgot") {
    return { error: "Invalid authentication request." };
  }
  const mode: AuthMode = input;
  const email = parseEmail(form.get("email"));
  if (!email) return { mode, error: "Enter a valid email address." };
  const failure = (error: string): AuthState => ({ mode, email, error });
  const site = authSiteOrigin();
  const client = await serverAuth();
  if (!client || !site) return failure(unavailable);
  const emailRedirectTo = new URL("/auth/callback", site).toString();
  await clearRecoveryRequest();
  await clearRecoveryGrant();

  if (mode === "login" || mode === "register") {
    const password = parsePassword(form.get("password"), mode === "register");
    if (!password)
      return failure(
        mode === "register" ? "Choose a password of 12–128 characters." : "Enter your password.",
      );
    if (mode === "register" && password !== form.get("confirmation"))
      return failure("Passwords do not match.");
    if (mode === "login") {
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error)
        return failure("Unable to sign in. Check your credentials and email confirmation.");
      await clearRecoveryGrant();
      redirect("/account");
    }
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: { emailRedirectTo },
    });
    if (error) return failure("Unable to register right now. Try again later or sign in.");
    if (data.session) {
      await clearRecoveryGrant();
      redirect("/account");
    }
    return {
      mode: "resend",
      email,
      notice:
        "If eligible, a confirmation link has been sent. Open it in the same browser where you registered.",
    };
  }
  if (mode === "resend") {
    const { error } = await client.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo },
    });
    if (error)
      return failure(
        "Unable to resend right now. Wait before trying again, or sign in if already confirmed.",
      );
    return {
      mode,
      email,
      notice:
        "If the account needs confirmation, a new link has been sent. Use the newest email in this same browser.",
    };
  }
  const { error } = await client.auth.resetPasswordForEmail(email, {
    redirectTo: new URL(recoveryCallbackPath, site).toString(),
  });
  if (error) return failure("Unable to request a reset link right now. Try again later.");
  await setRecoveryRequest(email);
  return {
    mode,
    email,
    notice:
      "If the account exists, a password reset link has been sent. Open the newest link in this same browser.",
  };
}

export async function resetPassword(_previous: AuthState, form: FormData): Promise<AuthState> {
  const client = await recoveryAuth();
  if (!client)
    return {
      error: "Your recovery session is missing or expired. Request a new password reset link.",
    };
  const password = parsePassword(form.get("password"), true);
  if (!password || password !== form.get("confirmation"))
    return { error: "Use matching passwords of 12–128 characters." };
  const { error } = await client.auth.updateUser({ password });
  if (error)
    return {
      error:
        "Unable to update your password. Choose a different password or request a new recovery link.",
    };
  await clearRecoveryGrant();
  const { error: signOutError } = await client.auth.signOut({ scope: "global" });
  if (signOutError) redirect("/auth/password-updated?session=active");
  redirect("/auth/password-updated");
}

export async function signOut() {
  const client = await serverAuth();
  if (client) {
    const { error } = await client.auth.signOut({ scope: "local" });
    if (error) redirect("/auth/signout-error");
  }
  await clearRecoveryGrant();
  await clearRecoveryRequest();
  redirect("/auth");
}
